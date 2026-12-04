# ВХОД АДМИНИСТРАТОРА (один админ, пароль из backend/.env -> ADMIN_PASSWORD)
# Токен JWT (12 ч) передаётся в заголовке Authorization: Bearer <token>.
# Защита от перебора: 5 неудачных попыток с одного IP = блокировка на 15 минут.

import os
from datetime import datetime, timezone, timedelta

import bcrypt
import jwt
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

JWT_ALG = "HS256"
router = APIRouter(prefix="/api/admin")
_db = None
_admin_hash = None


def init(db):
    global _db, _admin_hash
    _db = db
    _admin_hash = bcrypt.hashpw(os.environ["ADMIN_PASSWORD"].encode(), bcrypt.gensalt())


class LoginIn(BaseModel):
    password: str


@router.post("/login")
async def admin_login(payload: LoginIn, request: Request):
    ip = request.headers.get("x-forwarded-for", request.client.host).split(",")[0].strip()
    now = datetime.now(timezone.utc)
    rec = await _db.login_attempts.find_one({"identifier": ip}) or {}
    locked = rec.get("locked_until")
    if locked and datetime.fromisoformat(locked) > now:
        raise HTTPException(429, "Слишком много попыток. Попробуйте через 15 минут.")
    if not bcrypt.checkpw(payload.password.encode(), _admin_hash):
        count = rec.get("count", 0) + 1
        update = {"count": count}
        if count >= 5:
            update = {"count": 0, "locked_until": (now + timedelta(minutes=15)).isoformat()}
        await _db.login_attempts.update_one({"identifier": ip}, {"$set": update}, upsert=True)
        raise HTTPException(401, "Неверный пароль")
    await _db.login_attempts.update_one(
        {"identifier": ip}, {"$set": {"count": 0, "locked_until": None}}
    )
    token = jwt.encode(
        {"sub": "admin", "type": "access", "exp": now + timedelta(hours=12)},
        os.environ["JWT_SECRET"], algorithm=JWT_ALG
    )
    return {"token": token}


def require_admin(request: Request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(401, "Требуется вход")
    try:
        data = jwt.decode(auth[7:], os.environ["JWT_SECRET"], algorithms=[JWT_ALG])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Сессия истекла, войдите снова")
    if data.get("sub") != "admin":
        raise HTTPException(403, "Нет доступа")
