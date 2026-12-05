# ============================================================
# МАГАЗИН: каталог, заказы, ручная оплата и инвентарь кейсов.
# ============================================================
import secrets
import uuid
from datetime import datetime, timezone
from typing import List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field

from catalog import CATALOG, CATALOG_BY_ID
from admin_auth import require_admin
from account_auth import require_user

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
    items: List[CartItem] = Field(min_length=1, max_length=50)


class OpenCaseIn(BaseModel):
    product_id: str


class StatusIn(BaseModel):
    status: Literal["pending", "paid", "delivered", "cancelled"]


def _clean(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


def _cases_left(order: dict) -> dict:
    # Кейсы новых заказов зачисляются в профиль; из заказа их повторно открыть нельзя.
    if order.get("account_id") or order["status"] not in ("paid", "delivered"):
        return {}
    left = {i["product_id"]: i["quantity"] for i in order["items"] if i["category"] == "cases"}
    for opening in order.get("case_openings", []):
        left[opening["product_id"]] = left.get(opening["product_id"], 0) - 1
    return {key: value for key, value in left.items() if value > 0}


def _public(order: dict) -> dict:
    return {**_clean(order), "cases_left": _cases_left(order)}


@router.get("/shop/catalog")
async def get_catalog():
    return {"products": CATALOG}


@router.post("/orders")
async def create_order(payload: OrderIn, user: dict = Depends(require_user)):
    items = []
    for ci in payload.items:
        product = CATALOG_BY_ID.get(ci.product_id)
        if not product:
            raise HTTPException(400, f"Товар не найден: {ci.product_id}")
        items.append({
            "product_id": product["id"], "name": product["name"],
            "description": product["description"], "category": product["category"],
            "price": product["price"], "quantity": ci.quantity,
        })
    order = {
        "id": str(uuid.uuid4()),
        "code": "HZ-" + secrets.token_hex(3).upper(),
        "account_id": user["id"],
        "nickname": payload.nickname,
        "email": user["email"],
        "items": items,
        "total": sum(item["price"] * item["quantity"] for item in items),
        "status": "pending",
        "case_openings": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await _db.orders.insert_one(dict(order))
    return _public(order)


@router.get("/orders/{order_id}")
async def get_order(order_id: str, user: dict = Depends(require_user)):
    order = await _db.orders.find_one({"id": order_id, "account_id": user["id"]})
    if not order:
        raise HTTPException(404, "Заказ не найден")
    return _public(order)


@router.post("/orders/{order_id}/open-case")
async def open_case(order_id: str, payload: OpenCaseIn, user: dict = Depends(require_user)):
    order = await _db.orders.find_one({"id": order_id, "account_id": user["id"]})
    if not order:
        raise HTTPException(404, "Заказ не найден")
    if _cases_left(order).get(payload.product_id, 0) < 1:
        raise HTTPException(400, "Нет доступных кейсов для открытия")
    drops = CATALOG_BY_ID[payload.product_id]["drops"]
    drop = _rng.choices(drops, weights=[item["chance"] for item in drops], k=1)[0]
    opening = {
        "product_id": payload.product_id, "rarity": drop["rarity"],
        "label": drop["label"], "amount": drop["amount"],
        "currency": drop["currency"], "opened_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await _db.orders.update_one(
        {"id": order_id, "account_id": user["id"], "case_openings": order.get("case_openings", [])},
        {"$push": {"case_openings": opening}},
    )
    if result.modified_count == 0:
        raise HTTPException(409, "Повторите попытку")
    await _db.users.update_one({"id": user["id"]}, {"$push": {"case_history": opening}})
    return {"reward": opening}


@router.get("/profile")
async def profile(user: dict = Depends(require_user)):
    orders = await _db.orders.find({"account_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    inventory = user.get("case_inventory", {})
    history = user.get("case_history", [])
    await _db.users.update_one({"id": user["id"]}, {"$set": {"new_items": 0}})
    return {
        "orders": [_public(order) for order in orders],
        "case_inventory": inventory,
        "case_history": history[-100:],
        "new_items": user.get("new_items", 0),
    }


@router.post("/profile/cases/open")
async def open_inventory_case(payload: OpenCaseIn, user: dict = Depends(require_user)):
    product = CATALOG_BY_ID.get(payload.product_id)
    if not product or product["category"] != "cases":
        raise HTTPException(400, "Неизвестный кейс")
    result = await _db.users.update_one(
        {"id": user["id"], f"case_inventory.{payload.product_id}": {"$gt": 0}},
        {"$inc": {f"case_inventory.{payload.product_id}": -1}},
    )
    if result.modified_count == 0:
        raise HTTPException(400, "Такого кейса нет в инвентаре")
    drop = _rng.choices(product["drops"], weights=[item["chance"] for item in product["drops"]], k=1)[0]
    opening = {
        "id": str(uuid.uuid4()),
        "product_id": product["id"], "case_name": product["name"],
        "rarity": drop["rarity"], "label": drop["label"],
        "amount": drop["amount"], "currency": drop["currency"],
        "account_id": user["id"], "nickname": user["nickname"], "email": user["email"],
        "status": "pending", "issued_at": None,
        "opened_at": datetime.now(timezone.utc).isoformat(),
    }
    try:
        await _db.case_openings.insert_one(dict(opening))
    except Exception as exc:
        await _db.users.update_one(
            {"id": user["id"]},
            {"$inc": {f"case_inventory.{payload.product_id}": 1}},
        )
        raise HTTPException(500, "Не удалось сохранить награду. Кейc возвращён в инвентарь.") from exc
    await _db.users.update_one({"id": user["id"]}, {"$push": {"case_history": opening}})
    return {"reward": opening, "message": "Награду выдадут в игре вручную."}


@router.get("/admin/case-openings", dependencies=[Depends(require_admin)])
async def admin_case_openings(status: Optional[str] = None):
    query = {"status": status} if status else {}
    docs = await _db.case_openings.find(query, {"_id": 0}).sort("opened_at", -1).to_list(500)
    return {"openings": docs}


@router.post("/admin/case-openings/{opening_id}/issued", dependencies=[Depends(require_admin)])
async def admin_mark_case_issued(opening_id: str):
    now = datetime.now(timezone.utc).isoformat()
    result = await _db.case_openings.update_one(
        {"id": opening_id, "status": "pending"},
        {"$set": {"status": "issued", "issued_at": now}},
    )
    if result.modified_count == 0:
        raise HTTPException(404, "Награда не найдена или уже отмечена выданной")
    await _db.users.update_one(
        {"case_history.id": opening_id},
        {"$set": {"case_history.$.status": "issued", "case_history.$.issued_at": now}},
    )
    return {"ok": True, "status": "issued"}


@router.get("/admin/orders", dependencies=[Depends(require_admin)])
async def admin_orders(status: Optional[str] = None):
    query = {"status": status} if status else {}
    docs = await _db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"orders": [_public(doc) for doc in docs]}


@router.post("/admin/orders/{order_id}/status", dependencies=[Depends(require_admin)])
async def admin_set_status(order_id: str, payload: StatusIn):
    order = await _db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(404, "Заказ не найден")
    if payload.status == "paid":
        result = await _db.orders.update_one(
            {"id": order_id, "cases_credited": {"$ne": True}},
            {"$set": {"status": "paid", "cases_credited": True}},
        )
        if result.modified_count and order.get("account_id"):
            increments = {
                f"case_inventory.{item['product_id']}": item["quantity"]
                for item in order["items"] if item["category"] == "cases"
            }
            total_new = sum(increments.values())
            if increments:
                await _db.users.update_one(
                    {"id": order["account_id"]},
                    {"$inc": {**increments, "new_items": total_new}},
                )
        elif order.get("cases_credited"):
            await _db.orders.update_one({"id": order_id}, {"$set": {"status": "paid"}})
    else:
        await _db.orders.update_one({"id": order_id}, {"$set": {"status": payload.status}})
    return {"ok": True, "status": payload.status}
