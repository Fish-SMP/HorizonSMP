import logging
import httpx
import os
import time
from pathlib import Path
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter
from motor.motor_asyncio import AsyncIOMotorClient
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import shop  # noqa: E402
import admin_auth  # noqa: E402

client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="HORIZON SMP API")
api = APIRouter(prefix="/api")

shop.init(db)
admin_auth.init(db)

# --- Маршруты -------------------------------------------------
@api.get("/")
async def root():
    return {"message": "HORIZON SMP API", "payments": "manual-transfer"}


# --- Статус сервера (онлайн/игроки) ---------------------------
# Данные берутся из публичного API mcsrvstat.us и кешируются на 60 секунд,
# чтобы не превышать лимиты. Адрес сервера — MC_SERVER_ADDRESS в backend/.env.
STATUS_TTL = 60
_status_cache = {"at": 0.0, "data": None}


@api.get("/server/status")
async def server_status():
    if _status_cache["data"] and time.time() - _status_cache["at"] < STATUS_TTL:
        return _status_cache["data"]
    address = os.environ["MC_SERVER_ADDRESS"]
    try:
        async with httpx.AsyncClient(timeout=8) as http:
            r = await http.get(
                f"https://api.mcsrvstat.us/3/{address}",
                headers={"User-Agent": "HorizonSMP-Website"},
            )
        raw = r.json()
        players = raw.get("players") or {}
        data = {
            "online": bool(raw.get("online")),
            "players_online": players.get("online"),
            "players_max": players.get("max"),
            "checked_at": datetime.now(timezone.utc).isoformat(),
        }
    except Exception as e:  # API недоступен — статус неизвестен
        logging.warning("status check failed: %s", e)
        data = {"online": None, "players_online": None, "players_max": None,
                "checked_at": datetime.now(timezone.utc).isoformat()}
    _status_cache.update(at=time.time(), data=data)
    return data


app.include_router(api)
app.include_router(shop.router)
app.include_router(admin_auth.router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
