# ============================================================
# МАГАЗИН: каталог, заказы, ручная оплата переводом, открытие кейсов.
# Статусы заказа: pending (ждёт оплаты) -> paid (оплата подтверждена админом)
#                -> delivered (товар выдан в игре) | cancelled (отменён)
# Кейсы можно открыть на сайте только в оплаченном заказе. Награду выбирает
# сервер (secrets.SystemRandom), игрок не может повлиять на результат.
# ============================================================

import secrets
import uuid
from datetime import datetime, timezone
from typing import List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field

from catalog import CATALOG, CATALOG_BY_ID
from admin_auth import require_admin

router = APIRouter(prefix="/api")
_db = None
_rng = secrets.SystemRandom()


def init(db):
    global _db
    _db = db


class CartItem(BaseModel):
    product_id: str
    quantity: int = Field(ge=1, le=99)


class OrderIn(BaseModel):
    nickname: str = Field(pattern=r"^[A-Za-z0-9_]{3,16}$")
    email: Optional[EmailStr] = None
    items: List[CartItem] = Field(min_length=1, max_length=50)


class OpenCaseIn(BaseModel):
    product_id: str


class StatusIn(BaseModel):
    status: Literal["pending", "paid", "delivered", "cancelled"]


def _clean(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


def _cases_left(order: dict) -> dict:
    """Сколько кейсов каждого вида ещё можно открыть в заказе."""
    if order["status"] not in ("paid", "delivered"):
        return {}
    left = {i["product_id"]: i["quantity"] for i in order["items"] if i["category"] == "cases"}
    for o in order.get("case_openings", []):
        left[o["product_id"]] = left.get(o["product_id"], 0) - 1
    return {k: v for k, v in left.items() if v > 0}


def _public(order: dict) -> dict:
    return {**_clean(order), "cases_left": _cases_left(order)}


@router.get("/shop/catalog")
async def get_catalog():
    return {"products": CATALOG}


@router.post("/orders")
async def create_order(payload: OrderIn):
    items = []
    for ci in payload.items:
        p = CATALOG_BY_ID.get(ci.product_id)
        if not p:
            raise HTTPException(400, f"Товар не найден: {ci.product_id}")
        items.append({"product_id": p["id"], "name": p["name"], "description": p["description"],
                      "category": p["category"], "price": p["price"], "quantity": ci.quantity})
    order = {
        "id": str(uuid.uuid4()),
        "code": "HZ-" + secrets.token_hex(3).upper(),  # указывается в комментарии к переводу
        "nickname": payload.nickname,
        "email": payload.email,
        "items": items,
        "total": sum(i["price"] * i["quantity"] for i in items),
        "status": "pending",
        "case_openings": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await _db.orders.insert_one(dict(order))
    return _public(order)


@router.get("/orders/{order_id}")
async def get_order(order_id: str):
    order = await _db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(404, "Заказ не найден")
    return _public(order)


@router.post("/orders/{order_id}/open-case")
async def open_case(order_id: str, payload: OpenCaseIn):
    order = await _db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(404, "Заказ не найден")
    if _cases_left(order).get(payload.product_id, 0) < 1:
        raise HTTPException(400, "Нет доступных кейсов для открытия")
    drops = CATALOG_BY_ID[payload.product_id]["drops"]
    drop = _rng.choices(drops, weights=[d["chance"] for d in drops], k=1)[0]
    opening = {"product_id": payload.product_id, "rarity": drop["rarity"], "label": drop["label"],
               "amount": drop["amount"], "currency": drop["currency"],
               "opened_at": datetime.now(timezone.utc).isoformat()}
    # атомарно: добавляем только если число открытий не изменилось (защита от двойного клика)
    res = await _db.orders.update_one(
        {"id": order_id, "case_openings": order.get("case_openings", [])},
        {"$push": {"case_openings": opening}},
    )
    if res.modified_count == 0:
        raise HTTPException(409, "Повторите попытку")
    return {"reward": opening}


@router.get("/admin/orders", dependencies=[Depends(require_admin)])
async def admin_orders(status: Optional[str] = None):
    query = {"status": status} if status else {}
    docs = await _db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"orders": [_public(d) for d in docs]}


@router.post("/admin/orders/{order_id}/status", dependencies=[Depends(require_admin)])
async def admin_set_status(order_id: str, payload: StatusIn):
    res = await _db.orders.update_one({"id": order_id}, {"$set": {"status": payload.status}})
    if res.matched_count == 0:
        raise HTTPException(404, "Заказ не найден")
    return {"ok": True, "status": payload.status}
