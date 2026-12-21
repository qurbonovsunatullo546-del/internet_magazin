"""Where the shop's data lives: catalog, shop settings and purchase requests in the
database (PostgreSQL in production); uploaded photos on disk in DATA_DIR/uploads."""

import json
import logging
import shutil
import threading
from datetime import datetime
from datetime import timezone as dt_timezone
from pathlib import Path

from django.conf import settings
from django.db import DatabaseError, transaction
from django.utils import timezone as dj_timezone


logger = logging.getLogger(__name__)
_catalog_lock = threading.RLock()
_orders_lock = threading.Lock()

DEFAULT_PRODUCTS = [
    {
        "id": "luna-sofa",
        "name": "Диван Luna",
        "category": "living",
        "description": "Мягкие линии и уют, который сразу чувствуется.",
        "image": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85",
        "label": "Бестселлер",
    },
    {
        "id": "atlas-armchair",
        "name": "Кресло Atlas",
        "category": "living",
        "description": "Лаконичный силуэт для вашего тихого уголка.",
        "image": "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=85",
    },
    {
        "id": "mira-bedroom",
        "name": "Спальня Mira",
        "category": "bedroom",
        "description": "Спокойная палитра и продуманные детали.",
        "image": "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
        "label": "Новая коллекция",
    },
    {
        "id": "nora-dining",
        "name": "Обеденная группа Nora",
        "category": "dining",
        "description": "Место, где собираются самые близкие.",
        "image": "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1000&q=85",
    },
    {
        "id": "linea-console",
        "name": "Консоль Linea",
        "category": "details",
        "description": "Финальный штрих, который объединяет интерьер.",
        "image": "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1000&q=85",
    },
    {
        "id": "sola-living",
        "name": "Гостиная Sola",
        "category": "living",
        "description": "Современная классика для долгих вечеров дома.",
        "image": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85",
    },
]



# The shop's real catalog (photos from the owner) used on a fresh install.
SEED_DIR = Path(__file__).resolve().parent / "seed"

DEFAULT_SHOP = {
    "name": "Muslihiddin Mebel",
    "tagline": "Мебель из Турции",
    "phone": "+992 502 10 50 00",
    "phone2": "+992 98 947 70 00",
    "whatsapp": "992502105000",
    "instagram": "muslihiddin_mebel",
    "telegram": "",
    "city": "Таджикистан",
    "address": "",
    "hours": "",
    "about": "Мы знакомим вас с турецкими коллекциями и помогаем подобрать мебель, которая подойдёт вашему пространству и вашему вкусу.",
    "delivery": "Доставляем по всему Таджикистану. Сроки и стоимость зависят от выбранной мебели и вашего города — продавец уточнит их в WhatsApp до подтверждения заказа.",
}

SHOP_LIMITS = {
    "name": 60,
    "tagline": 80,
    "phone": 25,
    "phone2": 25,
    "whatsapp": 20,
    "instagram": 40,
    "telegram": 40,
    "city": 60,
    "address": 160,
    "hours": 80,
    "about": 1000,
    "delivery": 1000,
}


class StorageError(OSError):
    """The database could not be read or written (an OSError, so callers handle it like disk errors)."""


# ---------------------------------------------------------------- file locations
# Photos and the push key stay on disk. The JSON files below are the format
# used before the database: they are imported once, on first use.


def products_path():
    return settings.DATA_DIR / "products.json"


def shop_path():
    return settings.DATA_DIR / "shop.json"


def orders_path():
    return settings.DATA_DIR / "orders.jsonl"


def uploads_dir():
    return settings.DATA_DIR / "uploads"


def _read_json_file(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return None
    except (OSError, json.JSONDecodeError):
        logger.exception("Could not read %s; ignoring it", path)
        return None


# ---------------------------------------------------------------- shop state


def _state(lock=False):
    """The single ShopState row, created (and shop.json imported) on first use."""
    from .models import ShopState

    query = ShopState.objects.select_for_update() if lock else ShopState.objects
    state = query.filter(pk=1).first()
    if state is None:
        saved = _read_json_file(shop_path())
        state, _ = ShopState.objects.get_or_create(
            pk=1, defaults={"settings": saved if isinstance(saved, dict) else {}}
        )
    return state


def load_shop():
    shop = dict(DEFAULT_SHOP)
    try:
        saved = _state().settings
    except DatabaseError:
        logger.exception("Could not read shop settings; using defaults")
        return shop
    if isinstance(saved, dict):
        for key in DEFAULT_SHOP:
            if isinstance(saved.get(key), str):
                shop[key] = saved[key]
    return shop


def save_shop(shop):
    from .models import ShopState

    try:
        with transaction.atomic():
            _state(lock=True)
            ShopState.objects.filter(pk=1).update(settings=shop)
    except DatabaseError as error:
        raise StorageError("Could not save shop settings") from error


# ---------------------------------------------------------------- catalog


def _product_fields(product, position):
    images = product.get("images")
    if not isinstance(images, list) or not images:
        images = [product["image"]] if product.get("image") else []
    price = product.get("price")
    return {
        "position": position,
        "name": str(product.get("name", ""))[:120],
        "category": str(product.get("category", ""))[:20],
        "description": str(product.get("description", "")),
        "label": str(product.get("label", ""))[:60],
        "name_ru": str(product.get("name_ru", ""))[:120],
        "description_ru": str(product.get("description_ru", "")),
        "label_ru": str(product.get("label_ru", ""))[:60],
        "price": price if isinstance(price, int) and not isinstance(price, bool) and price > 0 else None,
        "sold": product.get("sold") is True,
        "images": images,
    }


def _write_catalog(catalog):
    """Make the Product table match ``catalog`` exactly (order included). Call inside a transaction."""
    from .models import Product

    ids = [product["id"] for product in catalog]
    Product.objects.exclude(id__in=ids).delete()
    existing = set(Product.objects.filter(id__in=ids).values_list("id", flat=True))
    new = []
    for position, product in enumerate(catalog):
        fields = _product_fields(product, position)
        if product["id"] in existing:
            Product.objects.filter(id=product["id"]).update(**fields)
        else:
            new.append(Product(id=product["id"], **fields))
    Product.objects.bulk_create(new)


def _initial_catalog():
    """What a fresh database starts with: the old products.json, else the bundled catalog, else samples."""
    saved = _read_json_file(products_path())
    if isinstance(saved, list) and all(isinstance(item, dict) and item.get("id") for item in saved):
        return saved
    if getattr(settings, "SEED_CATALOG", True):
        catalog = _copy_seed_catalog()
        if catalog is not None:
            return catalog
    return [dict(product) for product in DEFAULT_PRODUCTS]


def _ensure_catalog():
    from .models import ShopState

    if _state().catalog_ready:
        return
    with transaction.atomic():
        if _state(lock=True).catalog_ready:  # another request got here first
            return
        _write_catalog(_initial_catalog())
        ShopState.objects.filter(pk=1).update(catalog_ready=True)


def load_products():
    from .models import Product

    try:
        with _catalog_lock:
            _ensure_catalog()
            return [product.as_dict() for product in Product.objects.all()]
    except DatabaseError as error:
        raise StorageError("Could not load the product catalog") from error


def save_products(catalog):
    from .models import ShopState

    try:
        with _catalog_lock, transaction.atomic():
            _state(lock=True)
            _write_catalog(catalog)
            ShopState.objects.filter(pk=1).update(catalog_ready=True)
    except DatabaseError as error:
        raise StorageError("Could not save the product catalog") from error


def _copy_seed_catalog():
    """Copy the bundled photos into DATA_DIR and return the bundled catalog (or None)."""
    seed_file = SEED_DIR / "catalog.json"
    if not seed_file.exists():
        return None
    catalog = json.loads(seed_file.read_text(encoding="utf-8"))
    target = uploads_dir()
    target.mkdir(mode=0o700, parents=True, exist_ok=True)
    for photo in (SEED_DIR / "photos").glob("*.jpg"):
        destination = target / photo.name
        if not destination.exists():
            shutil.copyfile(photo, destination)
    return catalog


def install_seed_catalog():
    """Replace the catalog with the bundled one. Returns the catalog or None."""
    catalog = _copy_seed_catalog()
    if catalog is not None:
        save_products(catalog)
    return catalog


# ---------------------------------------------------------------- purchase requests


def _parse_time(value):
    try:
        moment = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return dj_timezone.now()
    return moment if moment.tzinfo else moment.replace(tzinfo=dt_timezone.utc)


def _order_fields(order):
    from .models import Chat

    chat_id = order.get("chatId")
    if not (isinstance(chat_id, int) and Chat.objects.filter(pk=chat_id).exists()):
        chat_id = None
    return {
        "created_at": _parse_time(order.get("createdAt")),
        "name": str(order.get("name", ""))[:100],
        "phone": str(order.get("phone", ""))[:25],
        "message": str(order.get("message", "")),
        "chat_id": chat_id,
        "items": order.get("items") if isinstance(order.get("items"), list) else [],
    }


def _ensure_orders_imported():
    from .models import Order, ShopState

    if _state().orders_imported:
        return
    with transaction.atomic():
        if _state(lock=True).orders_imported:
            return
        try:
            lines = orders_path().read_text(encoding="utf-8").splitlines()
        except FileNotFoundError:
            lines = []
        for line in lines:
            try:
                order = json.loads(line)
            except json.JSONDecodeError:
                logger.warning("Skipping malformed customer order record")
                continue
            if isinstance(order, dict) and order.get("id"):
                Order.objects.get_or_create(id=str(order["id"])[:32], defaults=_order_fields(order))
        ShopState.objects.filter(pk=1).update(orders_imported=True)


def append_order(order):
    from .models import Order

    try:
        with _orders_lock:
            _ensure_orders_imported()
            Order.objects.create(id=order["id"], **_order_fields(order))
    except DatabaseError as error:
        raise StorageError("Could not save the purchase request") from error


def recent_orders(limit=100):
    from .models import Order

    try:
        _ensure_orders_imported()
        return [order.as_dict() for order in Order.objects.all()[:limit]]
    except DatabaseError as error:
        raise StorageError("Could not load purchase requests") from error
