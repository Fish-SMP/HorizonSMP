"""Регистрация, подтверждение email и пользовательские сессии HORIZON SMP."""
import asyncio
import hashlib
import os
import secrets
import smtplib
from datetime import datetime, timezone, timedelta
from email.message import EmailMessage

import bcrypt
import jwt
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, EmailStr, Field

router = APIRouter(prefix="/api/auth")
_db = None
JWT_ALG = "HS256"
CODE_TTL_MINUTES = 10


def init(db):
    global _db
    _db = db


async def ensure_indexes():
    await _db.users.create_index("email", unique=True)


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    nickname: str = Field(pattern=r"^[A-Za-z0-9_]{3,16}$")


class VerifyIn(BaseModel):
    email: EmailStr
    code: str = Field(pattern=r"^\d{6}$")


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ResendIn(BaseModel):
    email: EmailStr


def _hash_code(code: str) -> str:
    return hashlib.sha256(code.encode()).hexdigest()


def _send_code_sync(email: str, code: str):
    host = os.environ.get("SMTP_HOST")
    user = os.environ.get("SMTP_USER")
    password = os.environ.get("SMTP_PASSWORD")
    sender = os.environ.get("SMTP_FROM", user or "")
    if not all((host, user, password, sender)):
        raise RuntimeError("SMTP не настроен: задайте SMTP_HOST, SMTP_USER, SMTP_PASSWORD и SMTP_FROM")
    port = int(os.environ.get("SMTP_PORT", "587"))
    message = EmailMessage()
    message["Subject"] = "Код подтверждения HORIZON SMP"
    message["From"] = sender
    message["To"] = email
    message.set_content(
        f"Ваш код подтверждения HORIZON SMP: {code}\n\n"
        f"Код действует {CODE_TTL_MINUTES} минут. Если вы не регистрировались, проигнорируйте письмо."
    )
    with smtplib.SMTP(host, port, timeout=15) as smtp:
        smtp.starttls()
        smtp.login(user, password)
        smtp.send_message(message)


async def _issue_code(email: str):
    if not all(os.environ.get(key) for key in ("SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD")):
        raise HTTPException(503, "Отправка почты не настроена: задайте SMTP_HOST, SMTP_USER и SMTP_PASSWORD в backend.")
    code = f"{secrets.randbelow(1_000_000):06d}"
    now = datetime.now(timezone.utc)
    await _db.users.update_one(
        {"email": email},
        {"$set": {
            "verification_code_hash": _hash_code(code),
            "verification_expires": (now + timedelta(minutes=CODE_TTL_MINUTES)).isoformat(),
            "verification_sent_at": now.isoformat(),
            "verification_attempts": 0,
        }},
    )
    try:
        await asyncio.to_thread(_send_code_sync, email, code)
    except Exception as exc:
        # Не оставляем рабочий код, если письмо не отправилось.
        await _db.users.update_one(
            {"email": email},
            {"$unset": {"verification_code_hash": "", "verification_expires": ""}},
        )
        raise HTTPException(503, "Не удалось отправить письмо. Попробуйте позже.") from exc


def _jwt_secret() -> str:
    secret = os.environ.get("JWT_SECRET")
    if not secret:
        raise HTTPException(503, "Авторизация не настроена: добавьте JWT_SECRET в переменные окружения backend.")
    return secret


def _token(user: dict) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {"sub": str(user["id"]), "type": "user", "exp": now + timedelta(days=14)},
        _jwt_secret(), algorithm=JWT_ALG,
    )


async def require_user(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(401, "Войдите в аккаунт")
    try:
        payload = jwt.decode(auth[7:], _jwt_secret(), algorithms=[JWT_ALG])
    except jwt.InvalidTokenError as exc:
        raise HTTPException(401, "Сессия истекла, войдите снова") from exc
    if payload.get("type") != "user":
        raise HTTPException(403, "Недействительная сессия")
    user = await _db.users.find_one({"id": payload.get("sub"), "verified": True}, {"_id": 0, "password_hash": 0, "verification_code_hash": 0})
    if not user:
        raise HTTPException(401, "Аккаунт не найден")
    return user


@router.post("/register")
async def register(payload: RegisterIn):
    if len(payload.password.encode()) > 72:
        raise HTTPException(400, "Пароль слишком длинный (максимум 72 байта)")
    email = payload.email.lower()
    existing = await _db.users.find_one({"email": email})
    if existing and existing.get("verified"):
        raise HTTPException(409, "Аккаунт с этой почтой уже существует")
    if existing:
        sent = existing.get("verification_sent_at")
        if sent and datetime.fromisoformat(sent) > datetime.now(timezone.utc) - timedelta(seconds=60):
            raise HTTPException(429, "Новый код можно запросить через минуту")
        await _db.users.update_one(
            {"email": email},
            {"$set": {"password_hash": bcrypt.hashpw(payload.password.encode(), bcrypt.gensalt()).decode(),
                      "nickname": payload.nickname}},
        )
    else:
        await _db.users.insert_one({
            "id": secrets.token_urlsafe(18), "email": email,
            "password_hash": bcrypt.hashpw(payload.password.encode(), bcrypt.gensalt()).decode(),
            "nickname": payload.nickname, "verified": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "theme": "dark", "new_items": 0,
        })
    await _issue_code(email)
    return {"ok": True, "verification_required": True, "email": email}


@router.post("/verify")
async def verify(payload: VerifyIn):
    email = payload.email.lower()
    user = await _db.users.find_one({"email": email})
    if not user:
        raise HTTPException(404, "Аккаунт не найден")
    if user.get("verified"):
        return {"ok": True, "token": _token(user)}
    expires = user.get("verification_expires")
    if not expires or datetime.fromisoformat(expires) <= datetime.now(timezone.utc):
        raise HTTPException(400, "Код истёк. Запросите новый.")
    if user.get("verification_attempts", 0) >= 5:
        raise HTTPException(429, "Слишком много попыток. Запросите новый код.")
    if not secrets.compare_digest(user.get("verification_code_hash", ""), _hash_code(payload.code)):
        await _db.users.update_one({"email": email}, {"$inc": {"verification_attempts": 1}})
        raise HTTPException(400, "Неверный код")
    await _db.users.update_one(
        {"email": email},
        {"$set": {"verified": True, "verified_at": datetime.now(timezone.utc).isoformat()},
         "$unset": {"verification_code_hash": "", "verification_expires": "", "verification_attempts": ""}},
    )
    user["verified"] = True
    return {"ok": True, "token": _token(user)}


@router.post("/resend-code")
async def resend_code(payload: ResendIn):
    email = payload.email.lower()
    user = await _db.users.find_one({"email": email})
    if not user:
        # Не раскрываем наличие адреса в базе.
        return {"ok": True}
    if user.get("verified"):
        raise HTTPException(409, "Почта уже подтверждена")
    sent = user.get("verification_sent_at")
    if sent and datetime.fromisoformat(sent) > datetime.now(timezone.utc) - timedelta(seconds=60):
        raise HTTPException(429, "Новый код можно запросить через минуту")
    await _issue_code(email)
    return {"ok": True}


@router.post("/login")
async def login(payload: LoginIn):
    if len(payload.password.encode()) > 72:
        raise HTTPException(401, "Неверная почта или пароль")
    email = payload.email.lower()
    user = await _db.users.find_one({"email": email})
    if not user or not bcrypt.checkpw(payload.password.encode(), user["password_hash"].encode()):
        raise HTTPException(401, "Неверная почта или пароль")
    if not user.get("verified"):
        raise HTTPException(403, "Сначала подтвердите почту")
    return {"token": _token(user)}


@router.get("/me")
async def me(user: dict = Depends(require_user)):
    return {key: user.get(key) for key in ("id", "email", "nickname", "theme", "new_items", "created_at")}


@router.patch("/theme")
async def set_theme(payload: dict, user: dict = Depends(require_user)):
    theme = payload.get("theme")
    if theme not in ("dark", "light", "system"):
        raise HTTPException(400, "Неизвестная тема")
    await _db.users.update_one({"id": user["id"]}, {"$set": {"theme": theme}})
    return {"ok": True, "theme": theme}
