import hmac
import json
import logging
import mimetypes
import re
import secrets
import threading
import time
from pathlib import Path
from urllib.parse import urlsplit

from django.conf import settings
from django.http import FileResponse, Http404, HttpResponse, JsonResponse
from django.middleware.csrf import get_token
from django.shortcuts import redirect, render
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods, require_safe

from . import storage


logger = logging.getLogger(__name__)
_login_attempts = {}
_login_attempts_lock = threading.Lock()
_LOGIN_WINDOW_SECONDS = 15 * 60
_LOGIN_BLOCK_SECONDS = 15 * 60
_MAX_LOGIN_ATTEMPTS = 5
_MAX_JSON_BYTES = 1_048_576
# living/dining stay valid for older catalogs; the site shows the other five.
_CATEGORIES = {"bedroom", "beds", "wardrobes", "dressers", "details", "living", "dining"}
_FRONTEND_FILES = {
    "index.html", "styles.css", "app.js", "admin.html", "admin.css", "admin.js",
    "admin.webmanifest", "admin-icon.png", "favicon.svg", "admin-sw.js", "brand-logo.jpg",
    "brand-hero.jpg", "brand-hero-1200.jpg",
}
_MAX_PRODUCT_IMAGES = 16
_MAX_UPLOAD_BYTES = 8 * 1024 * 1024
_UPLOAD_NAME = re.compile(r"[a-f0-9]{24}\.(?:jpg|png|webp)")
_THUMB_NAME = re.compile(r"([a-f0-9]{24})\.webp")
mimetypes.add_type("application/manifest+json", ".webmanifest")
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("image/svg+xml", ".svg")


def json_error(message, status):
    response = JsonResponse({"error": message}, status=status)
    response["Cache-Control"] = "no-store"
    return response


def json_response(data, status=200, safe=True):
    response = JsonResponse(data, status=status, safe=safe)
    response["Cache-Control"] = "no-store"
    return response


def parse_json(request, max_bytes=_MAX_JSON_BYTES):
    if len(request.body) > max_bytes:
        raise ValueError("Слишком большой запрос")
    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError) as error:
        raise ValueError("Проверьте введённые данные") from error
    if not isinstance(data, dict):
        raise ValueError("Проверьте введённые данные")
    return data


def frontend_file(filename, cache_control="no-cache"):
    path = Path(settings.BASE_DIR, "web", filename)
    try:
        source = path.open("rb")
    except OSError:
        logger.exception("Could not open frontend asset %s", filename)
        return HttpResponse("Page unavailable", status=500)
    content_type = mimetypes.guess_type(filename)[0] or "application/octet-stream"
    response = FileResponse(source, content_type=content_type)
    response["Cache-Control"] = cache_control
    if filename.endswith(".html"):
        response["Content-Type"] = "text/html; charset=utf-8"
    return response


@require_safe
def storefront_page(request):
    return render(request, "index.html", {"page": "home"})


@require_safe
def catalog_page(request):
    return render(request, "storefront/catalog.html", {"page": "catalog"})


@require_safe
def about_page(request):
    return render(request, "storefront/about.html", {"page": "about"})


@require_safe
def delivery_page(request):
    return render(request, "storefront/delivery.html", {"page": "delivery"})


@require_safe
def contacts_page(request):
    return render(request, "storefront/contacts.html", {"page": "contacts"})


@require_safe
def product_page(request, product_id):
    # Title, description and preview photo come from the server, so a product link sent
    # in WhatsApp or Telegram shows the furniture photo and name in its preview.
    try:
        product = next((item for item in storage.load_products() if item["id"] == product_id), None)
    except (OSError, RuntimeError):
        logger.exception("Could not load product %s", product_id)
        product = {}
    if product is None:
        raise Http404("Product not found")
    # The original upload (JPEG, ≤1280px): messengers show it reliably in link previews.
    image = product.get("image") or ""
    if image.startswith("/"):
        image = site_origin(request) + image
    return render(
        request,
        "storefront/product.html",
        {"page": "product", "product_id": product_id, "product": product, "product_image": image},
    )


def site_origin(request):
    return (settings.SITE_URL or request.build_absolute_uri("/")).rstrip("/")


def page_not_found(request, exception=None):
    return render(request, "404.html", {"page": "404"}, status=404)


@require_safe
def chat_page(request):
    # The on-site chat was replaced by WhatsApp / Telegram / Instagram; old links go home.
    return redirect("/")


@require_safe
def admin_page(request):
    return frontend_file("admin.html", "no-store")


@require_safe
def frontend_asset(request, asset_name):
    if asset_name == "favicon.ico":
        return redirect("/favicon.svg", permanent=True)
    if asset_name not in _FRONTEND_FILES - {"index.html", "admin.html"}:
        raise Http404("Page not found")
    return frontend_file(asset_name)


@require_http_methods(["GET"])
def products_api(request):
    try:
        catalog = storage.load_products()
    except (OSError, RuntimeError):
        logger.exception("Не удалось загрузить каталог")
        return json_error("Не удалось загрузить каталог", 500)
    return json_response(catalog, safe=False)


def login_blocked(ip):
    now = time.monotonic()
    with _login_attempts_lock:
        attempt = _login_attempts.get(ip)
        return bool(attempt and now < attempt["blocked_until"])


def record_login_failure(ip):
    now = time.monotonic()
    with _login_attempts_lock:
        attempt = _login_attempts.get(ip)
        if not attempt or now - attempt["window_start"] > _LOGIN_WINDOW_SECONDS:
            attempt = {"count": 0, "window_start": now, "blocked_until": 0}
        attempt["count"] += 1
        if attempt["count"] >= _MAX_LOGIN_ATTEMPTS:
            attempt["blocked_until"] = now + _LOGIN_BLOCK_SECONDS
        _login_attempts[ip] = attempt


def clear_login_failures(ip):
    with _login_attempts_lock:
        _login_attempts.pop(ip, None)


@csrf_exempt
@require_http_methods(["POST"])
def admin_login_api(request):
    if not settings.ADMIN_PASSWORD:
        return json_error("Вход не настроен: задайте ADMIN_PASSWORD на сервере.", 503)
    ip = client_ip(request)
    if login_blocked(ip):
        return json_error("Слишком много попыток. Попробуйте через 15 минут.", 429)
    try:
        credentials = parse_json(request, 4096)
    except ValueError:
        return json_error("Введите логин и пароль", 400)
    username = credentials.get("username")
    password = credentials.get("password")
    username_ok = isinstance(username, str) and hmac.compare_digest(username, settings.ADMIN_USERNAME)
    password_ok = isinstance(password, str) and hmac.compare_digest(password, settings.ADMIN_PASSWORD)
    if not username_ok or not password_ok:
        record_login_failure(ip)
        return json_error("Неверный логин или пароль", 401)

    clear_login_failures(ip)
    request.session.flush()
    request.session["admin_authenticated"] = True
    request.session.set_expiry(settings.SESSION_COOKIE_AGE)
    return json_response({"csrfToken": get_token(request)})


def client_ip(request):
    """Visitor IP; behind a trusted proxy use the address that proxy appended."""
    if getattr(settings, "SECURE_PROXY_SSL_HEADER", None):
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
        if forwarded:
            return forwarded.split(",")[-1].strip()
    return request.META.get("REMOTE_ADDR", "")


def require_admin(request):
    return bool(request.session.get("admin_authenticated"))


@require_http_methods(["GET"])
def admin_session_api(request):
    if not require_admin(request):
        return json_error("Войдите в панель", 401)
    return json_response({"csrfToken": get_token(request)})


@require_http_methods(["POST"])
def admin_logout_api(request):
    if not require_admin(request):
        return json_error("Войдите в панель", 401)
    request.session.flush()
    response = json_response({"status": "signed out"})
    response.delete_cookie(
        settings.SESSION_COOKIE_NAME,
        path="/",
        samesite=settings.SESSION_COOKIE_SAMESITE,
    )
    return response


def validate_product(product):
    product_id = product.get("id")
    if not isinstance(product_id, str) or not 1 <= len(product_id) <= 80:
        raise ValueError("Неверный идентификатор товара")
    if not all(char.isascii() and (char.isalnum() or char in "-_.") for char in product_id):
        raise ValueError("Неверный идентификатор товара")

    name = product.get("name")
    if not isinstance(name, str) or not name.strip() or len(name.strip()) > 120:
        raise ValueError("Укажите название (до 120 символов)")
    description = product.get("description", "")
    label = product.get("label", "")
    if not isinstance(description, str) or len(description.strip()) > 500:
        raise ValueError("Описание — не длиннее 500 символов")
    if not isinstance(label, str) or len(label.strip()) > 60:
        raise ValueError("Метка — не длиннее 60 символов")
    # Russian versions (optional): shown when a visitor switches the site to Russian.
    translations = {}
    for key, limit, title in (("name_ru", 120, "Название по-русски"),
                              ("description_ru", 500, "Описание по-русски"),
                              ("label_ru", 60, "Метка по-русски")):
        value = product.get(key, "")
        if not isinstance(value, str) or len(value.strip()) > limit:
            raise ValueError(f"{title} — не длиннее {limit} символов")
        if value.strip():
            translations[key] = value.strip()
    category = product.get("category")
    if category not in _CATEGORIES:
        raise ValueError("Выберите категорию")
    images = product.get("images")
    if images is None:
        images = [product.get("image")]
    if not isinstance(images, list) or not 1 <= len(images) <= _MAX_PRODUCT_IMAGES:
        raise ValueError(f"Добавьте от 1 до {_MAX_PRODUCT_IMAGES} фотографий")
    for image in images:
        if not valid_image_ref(image):
            raise ValueError("Фото должно быть загружено или иметь ссылку https://")
    sold = product.get("sold", False)
    if not isinstance(sold, bool):
        raise ValueError("Проверьте отметку «Продано»")

    price = product.get("price")
    if price in (None, ""):
        price = None
    else:
        try:
            price = int(str(price).replace(" ", ""))
        except ValueError as error:
            raise ValueError("Цена — целое число в сомони") from error
        if not 0 < price <= 100_000_000:
            raise ValueError("Цена — от 1 до 100 000 000 сомони")

    cleaned = {
        "id": product_id,
        "name": name.strip(),
        "category": category,
        "description": description.strip(),
        "image": images[0],
        "images": images,
    }
    if label.strip():
        cleaned["label"] = label.strip()
    cleaned.update(translations)
    if price is not None:
        cleaned["price"] = price
    if sold:
        cleaned["sold"] = True
    return cleaned


def valid_image_ref(image):
    if not isinstance(image, str) or len(image) > 500:
        return False
    if image.startswith("/media/uploads/"):
        return bool(_UPLOAD_NAME.fullmatch(image.removeprefix("/media/uploads/")))
    parsed = urlsplit(image)
    return parsed.scheme == "https" and bool(parsed.hostname) and not parsed.username


def remove_unused_uploads(old_products, catalog):
    """Delete uploaded photos that no product references any more."""
    still_used = {image for product in catalog for image in product.get("images", [product.get("image")])}
    for product in old_products:
        for image in product.get("images", [product.get("image")]):
            if isinstance(image, str) and image.startswith("/media/uploads/") and image not in still_used:
                name = image.removeprefix("/media/uploads/")
                if _UPLOAD_NAME.fullmatch(name):
                    try:
                        (storage.uploads_dir() / name).unlink(missing_ok=True)
                        thumb_path(name).unlink(missing_ok=True)
                    except OSError:
                        logger.warning("Could not delete unused upload %s", name)


@require_http_methods(["GET", "POST"])
def admin_products_api(request):
    if not require_admin(request):
        return json_error("Войдите в панель", 401)
    if request.method == "GET":
        try:
            return json_response(storage.load_products(), safe=False)
        except (OSError, RuntimeError):
            logger.exception("Could not load admin product catalog")
            return json_error("Не удалось загрузить каталог", 500)

    try:
        product = parse_json(request, 16_384)
        if not product.get("id"):
            product["id"] = f"product-{secrets.token_hex(4)}"
        product = validate_product(product)
        catalog = storage.load_products()
    except ValueError as error:
        return json_error(str(error), 400)
    except (OSError, RuntimeError):
        logger.exception("Could not load catalog before adding a product")
        return json_error("Не удалось сохранить товар", 500)
    if any(existing["id"] == product["id"] for existing in catalog):
        return json_error("Такой товар уже есть", 409)
    catalog.append(product)
    try:
        storage.save_products(catalog)
    except OSError:
        logger.exception("Could not save product catalog")
        return json_error("Не удалось сохранить товар", 500)
    return json_response(product, status=201)


@require_http_methods(["PUT", "DELETE"])
def admin_product_api(request, product_id):
    if not require_admin(request):
        return json_error("Войдите в панель", 401)
    try:
        catalog = storage.load_products()
    except (OSError, RuntimeError):
        logger.exception("Could not load catalog before changing a product")
        return json_error("Не удалось изменить товар", 500)
    index = next((i for i, product in enumerate(catalog) if product["id"] == product_id), None)
    if index is None:
        return json_error("Товар не найден", 404)
    old = catalog[index]

    if request.method == "PUT":
        try:
            data = parse_json(request, 16_384)
            data["id"] = product_id
            catalog[index] = validate_product(data)
        except ValueError as error:
            return json_error(str(error), 400)
    else:
        del catalog[index]

    try:
        storage.save_products(catalog)
    except OSError:
        logger.exception("Could not save product catalog")
        return json_error("Не удалось изменить товар", 500)
    remove_unused_uploads([old], catalog)
    if request.method == "PUT":
        return json_response(catalog[index])
    return HttpResponse(status=204)


@require_http_methods(["POST"])
def admin_upload_api(request):
    if not require_admin(request):
        return json_error("Войдите в панель", 401)
    upload = request.FILES.get("file")
    if upload is None:
        return json_error("Выберите фотографию", 400)
    if upload.size > _MAX_UPLOAD_BYTES:
        return json_error("Фото слишком большое (максимум 8 МБ)", 400)
    head = upload.read(16)
    upload.seek(0)
    if head.startswith(b"\xff\xd8\xff"):
        extension = "jpg"
    elif head.startswith(b"\x89PNG\r\n\x1a\n"):
        extension = "png"
    elif head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        extension = "webp"
    else:
        return json_error("Поддерживаются фото JPG, PNG или WebP", 400)
    name = f"{secrets.token_hex(12)}.{extension}"
    folder = storage.uploads_dir()
    try:
        folder.mkdir(mode=0o700, parents=True, exist_ok=True)
        with (folder / name).open("wb") as target:
            for chunk in upload.chunks():
                target.write(chunk)
    except OSError:
        logger.exception("Could not save uploaded photo")
        return json_error("Не удалось сохранить фото", 500)
    return json_response({"url": f"/media/uploads/{name}"}, status=201)


@require_safe
def media_file(request, name):
    if not _UPLOAD_NAME.fullmatch(name):
        return HttpResponse("Not found", status=404)
    try:
        source = (storage.uploads_dir() / name).open("rb")
    except OSError:
        return HttpResponse("Not found", status=404)
    response = FileResponse(source, content_type=mimetypes.guess_type(name)[0] or "image/jpeg")
    response["Cache-Control"] = "public, max-age=31536000, immutable"
    return response


_THUMB_WIDTH = 640
_thumb_lock = threading.Lock()


def thumb_path(name):
    """thumbs/<hash>.webp for an upload named <hash>.jpg|png|webp."""
    return storage.uploads_dir() / "thumbs" / f"{name.rsplit('.', 1)[0]}.webp"


def make_thumb(source, target):
    from PIL import Image, ImageOps

    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image)
        if image.mode not in ("RGB", "L"):
            background = Image.new("RGB", image.size, (255, 255, 255))
            background.paste(image, mask=image.convert("RGBA").split()[-1])
            image = background
        image.thumbnail((_THUMB_WIDTH, _THUMB_WIDTH * 3))
        target.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        temporary = target.with_suffix(f".{secrets.token_hex(4)}.tmp")
        # WebP is ~2.3× lighter than JPEG at the same size and quality.
        image.convert("RGB").save(temporary, "WEBP", quality=74, method=6)
    temporary.replace(target)


@require_safe
def media_thumb(request, name):
    """A 640px WebP copy of an uploaded photo for cards (made once, then cached on disk)."""
    match = _THUMB_NAME.fullmatch(name)
    if not match:
        return HttpResponse("Not found", status=404)
    target = thumb_path(name)
    if not target.exists():
        source = next(
            (path for ext in ("jpg", "png", "webp")
             if (path := storage.uploads_dir() / f"{match.group(1)}.{ext}").exists()),
            None,
        )
        if source is None:
            return HttpResponse("Not found", status=404)
        try:
            with _thumb_lock:
                if not target.exists():
                    make_thumb(source, target)
        except Exception:  # Pillow missing or an unreadable photo: fall back to the original.
            logger.warning("Could not make a thumbnail for %s", source.name, exc_info=True)
            return media_file(request, source.name)
    response = FileResponse(target.open("rb"), content_type="image/webp")
    response["Cache-Control"] = "public, max-age=31536000, immutable"
    return response


def clean_shop(data):
    shop = {}
    for key, limit in storage.SHOP_LIMITS.items():
        value = data.get(key, "")
        if not isinstance(value, str):
            raise ValueError("Проверьте настройки магазина")
        value = value.strip()
        if len(value) > limit:
            raise ValueError(f"Поле «{key}» слишком длинное (максимум {limit} символов)")
        shop[key] = value
    if not shop["name"]:
        raise ValueError("Укажите название магазина")
    shop["whatsapp"] = "".join(char for char in shop["whatsapp"] if char.isdigit())
    shop["instagram"] = shop["instagram"].lstrip("@").strip()
    if shop["instagram"] and not all(char.isascii() and (char.isalnum() or char in "._") for char in shop["instagram"]):
        raise ValueError("Instagram: укажите только имя профиля, например muslihiddin_mebel")
    # Telegram: a username (@name or t.me/name) or a phone number (+992…).
    telegram = shop["telegram"].strip()
    for prefix in ("https://", "http://", "t.me/", "telegram.me/"):
        if telegram.lower().startswith(prefix):
            telegram = telegram[len(prefix):]
    telegram = telegram.lstrip("@").strip("/ ")
    if telegram and all(char.isdigit() or char in "+ -()" for char in telegram):
        telegram = "+" + "".join(char for char in telegram if char.isdigit())
    elif telegram and not all(char.isascii() and (char.isalnum() or char == "_") for char in telegram):
        raise ValueError("Telegram: укажите имя профиля (например muslihiddin_mebel) или номер +992…")
    shop["telegram"] = telegram
    return shop


@require_http_methods(["GET", "PUT"])
def admin_shop_api(request):
    if not require_admin(request):
        return json_error("Войдите в панель", 401)
    if request.method == "GET":
        return json_response(storage.load_shop())
    try:
        shop = clean_shop(parse_json(request, 16_384))
    except ValueError as error:
        return json_error(str(error), 400)
    try:
        storage.save_shop(shop)
    except OSError:
        logger.exception("Could not save shop settings")
        return json_error("Не удалось сохранить настройки", 500)
    return json_response(shop)


def shop_context(request):
    """Template context processor: shop contacts editable from the admin panel."""
    shop = storage.load_shop()
    def tel(value):
        return "".join(char for char in value if char.isdigit() or char == "+")

    # Without a Telegram username, t.me/+<number> opens a chat with the WhatsApp number.
    telegram = shop["telegram"] or (f"+{shop['whatsapp']}" if shop["whatsapp"] else "")
    return {
        "shop": shop,
        "site_origin": site_origin(request),
        "shop_phone_href": tel(shop["phone"]),
        "shop_phone2_href": tel(shop["phone2"]),
        "shop_telegram_url": f"https://t.me/{telegram}" if telegram else "",
        # ig.me/m/<profile> opens a Direct chat with the shop, not the profile page.
        "shop_instagram_url": f"https://ig.me/m/{shop['instagram']}" if shop["instagram"] else "",
    }
