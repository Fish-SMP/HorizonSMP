# ============================================================
# КАТАЛОГ МАГАЗИНА — ЕДИНЫЙ ИСТОЧНИК ПРАВДЫ (цены, товары, шансы кейсов)
# ------------------------------------------------------------
# Цены хранятся на backend, чтобы игрок не мог подменить их в браузере.
# Frontend получает каталог через GET /api/shop/catalog.
# Добавить товар: допишите объект в нужный список (id — уникальный, латиница).
# Картинки лежат в frontend/public/images/shop/*.webp
# ============================================================

IMG = "/images/shop/"

PRIVILEGES = [
    ("landowner", "Землевладелец", 49),
    ("feudal", "Феодал", 99),
    ("baron", "Барон", 149),
    ("viscount", "Виконт", 249),
    ("count", "Граф", 499),
    ("duke", "Герцог", 749),
    ("monarch", "Монарх", 999),
]

MONEY_PACKS = [(1000, 49), (2500, 119), (5000, 229), (12000, 499), (25000, 899)]
HT_PACKS = [(50, 49), (125, 109), (300, 249), (700, 499), (1500, 899)]

# Редкости и шансы (%) — одинаковые для всех кейсов. Сумма 100.
RARITIES = [
    ("common", "Обычная", 20),
    ("uncommon", "Необычная", 25),
    ("special", "Особая", 25),
    ("rare", "Редкая", 15),
    ("epic", "Эпическая", 10),
    ("legendary", "Легендарная", 5),
]

# Кейсы: (id, название, цена, награды по редкостям в порядке RARITIES)
# Награда: (количество, валюта)
CASES = [
    ("bronze", "Бронзовый кейс", 49, [(300, "Money"), (23, "HT"), (650, "Money"), (50, "HT"), (1400, "Money"), (110, "HT")]),
    ("silver", "Серебряный кейс", 99, [(600, "Money"), (45, "HT"), (1300, "Money"), (110, "HT"), (2800, "Money"), (220, "HT")]),
    ("gold", "Золотой кейс", 199, [(1200, "Money"), (90, "HT"), (2600, "Money"), (220, "HT"), (5600, "Money"), (440, "HT")]),
    ("emerald", "Изумрудный кейс", 399, [(2400, "Money"), (180, "HT"), (5200, "Money"), (440, "HT"), (11200, "Money"), (880, "HT")]),
    ("royal", "Королевский кейс", 499, [(4200, "Money"), (315, "HT"), (9100, "Money"), (770, "HT"), (19600, "Money"), (1540, "HT")]),
    ("imperial", "Императорский кейс", 699, [(6000, "Money"), (450, "HT"), (13000, "Money"), (1100, "HT"), (28000, "Money"), (2200, "HT")]),
]

ITEMS = [
    ("gapple-2", "Золотые яблоки", "2 шт.", 9, "item_gapple"),
    ("totem-1", "Тотем бессмертия", "1 шт.", 19, "item_totem"),
    ("shulker-1", "Шалкеровый ящик", "1 шт.", 19, "item_shulker"),
    ("shulker-3", "Шалкеровый ящик", "3 шт.", 39, "item_shulker"),
    ("fireworks", "Фейерверки", "Небольшой комплект", 39, "item_firework"),
    ("chunk-1", "Расширение территории", "+1 чанк", 49, "item_chunk"),
    ("chunk-3", "Расширение территории", "+3 чанка", 139, "item_chunk"),
    ("chunk-5", "Расширение территории", "+5 чанков", 199, "item_chunk"),
    ("chunk-10", "Расширение территории", "+10 чанков", 389, "item_chunk"),
]


def _fmt(n: int) -> str:
    return f"{n:,}".replace(",", " ")


def build_catalog() -> list:
    products = []
    for i, (pid, name, price) in enumerate(PRIVILEGES, start=1):
        products.append({"id": f"priv-{pid}", "category": "categories", "name": name,
                         "description": f"Привилегия — ступень {i} из {len(PRIVILEGES)}",
                         "price": price, "image": f"{IMG}priv_{pid}.webp"})
    for amount, price in MONEY_PACKS:
        products.append({"id": f"money-{amount}", "category": "currency", "name": f"{_fmt(amount)} Money",
                         "description": "Основная валюта: торговля, государства, налоги и покупки.",
                         "price": price, "image": f"{IMG}cur_money.webp"})
    for amount, price in HT_PACKS:
        products.append({"id": f"ht-{amount}", "category": "currency", "name": f"{_fmt(amount)} HT",
                         "description": "Horizon Tokens — премиальная валюта для специальных возможностей.",
                         "price": price, "image": f"{IMG}cur_ht.webp"})
    for cid, name, price, rewards in CASES:
        drops = [{"rarity": r[0], "label": r[1], "chance": r[2], "amount": a, "currency": c}
                 for r, (a, c) in zip(RARITIES, rewards)]
        products.append({"id": f"case-{cid}", "category": "cases", "name": name,
                         "description": "Одна награда за открытие: Money или HT.",
                         "price": price, "image": f"{IMG}case_{cid}.webp", "drops": drops})
    for pid, name, qty, price, img in ITEMS:
        products.append({"id": f"item-{pid}", "category": "items", "name": name, "description": qty,
                         "price": price, "image": f"{IMG}{img}.webp"})
    return products


CATALOG = build_catalog()
CATALOG_BY_ID = {p["id"]: p for p in CATALOG}
