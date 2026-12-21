import json
import tempfile
from pathlib import Path

from django.test import Client, TestCase, override_settings

from .models import Order
from .storage import DEFAULT_PRODUCTS


class StorefrontApiTests(TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.settings_override = override_settings(SEED_CATALOG=False, DATA_DIR=Path(self.temp_dir.name))
        self.settings_override.enable()
        self.client = Client()

    def tearDown(self):
        self.settings_override.disable()
        self.temp_dir.cleanup()

    def test_public_catalog_returns_seed_products(self):
        response = self.client.get("/api/products")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), len(DEFAULT_PRODUCTS))

    def test_old_order_endpoint_is_gone(self):
        # Buying goes through WhatsApp; the old cart endpoint must not accept orders.
        response = self.client.post("/api/orders", data="{}", content_type="application/json")
        self.assertNotEqual(response.status_code, 201)
        self.assertEqual(Order.objects.count(), 0)

    def test_files_from_before_the_database_are_imported_once(self):
        data = Path(self.temp_dir.name)
        (data / "products.json").write_text(json.dumps([
            {"id": "old-bed", "name": "Кровать", "category": "beds", "description": "",
             "image": "https://example.com/a.jpg", "images": ["https://example.com/a.jpg"], "price": 900},
        ]), encoding="utf-8")
        (data / "shop.json").write_text(json.dumps({"name": "Shop", "city": "Худжанд"}), encoding="utf-8")
        (data / "orders.jsonl").write_text(json.dumps({
            "id": "abc", "createdAt": "2026-12-01T10:00:00Z", "name": "Ali", "phone": "+992900000000",
            "message": "", "chatId": 999, "items": [{"productId": "old-bed", "name": "Кровать", "quantity": 1}],
        }) + "\n", encoding="utf-8")

        catalog = self.client.get("/api/products").json()
        self.assertEqual([p["id"] for p in catalog], ["old-bed"])
        self.assertEqual(catalog[0]["price"], 900)
        self.assertContains(self.client.get("/contacts"), "Худжанд")
        from . import storage
        self.assertEqual(storage.recent_orders()[0]["name"], "Ali")

        # Once imported, the database is the source of truth: an empty catalog stays empty.
        storage.save_products([])
        self.assertEqual(self.client.get("/api/products").json(), [])


@override_settings(ADMIN_USERNAME="owner", ADMIN_PASSWORD="test-password")
class AdminApiTests(TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.settings_override = override_settings(SEED_CATALOG=False, DATA_DIR=Path(self.temp_dir.name))
        self.settings_override.enable()
        self.client = Client(enforce_csrf_checks=True)
        self.headers = {}

    def tearDown(self):
        self.settings_override.disable()
        self.temp_dir.cleanup()

    def login(self):
        response = self.client.post(
            "/api/admin/login",
            data=json.dumps({"username": "owner", "password": "test-password"}),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.headers = {"HTTP_X_CSRF_TOKEN": response.json()["csrfToken"]}

    def test_admin_can_add_and_delete_products(self):
        self.assertEqual(self.client.get("/api/admin/products").status_code, 401)
        self.login()

        response = self.client.post(
            "/api/admin/products",
            data=json.dumps(
                {
                    "name": "Новый диван",
                    "category": "living",
                    "description": "Уютный диван",
                    "image": "https://example.com/sofa.jpg",
                }
            ),
            content_type="application/json",
            **self.headers,
        )
        self.assertEqual(response.status_code, 201, response.content)
        product_id = response.json()["id"]
        catalog = self.client.get("/api/products").json()
        self.assertEqual(len(catalog), len(DEFAULT_PRODUCTS) + 1)

        response = self.client.delete(
            f"/api/admin/products/{product_id}",
            **self.headers,
        )
        self.assertEqual(response.status_code, 204)
        self.assertEqual(len(self.client.get("/api/products").json()), len(DEFAULT_PRODUCTS))

    def test_admin_uploads_photo_and_edits_product(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        self.login()
        jpeg = SimpleUploadedFile("photo.jpg", b"\xff\xd8\xff\xe0" + b"0" * 100, content_type="image/jpeg")
        upload = self.client.post("/api/admin/upload", {"file": jpeg}, **self.headers)
        self.assertEqual(upload.status_code, 201, upload.content)
        url = upload.json()["url"]
        self.assertTrue(url.startswith("/media/uploads/"))
        served = self.client.get(url)
        self.assertEqual(served.status_code, 200)
        # Read the file through the test client: calling close() by hand would fire
        # request_finished and close the PostgreSQL connection mid-test.
        self.assertTrue(b"".join(served.streaming_content).startswith(b"\xff\xd8\xff"))

        fake = SimpleUploadedFile("x.jpg", b"not an image", content_type="image/jpeg")
        self.assertEqual(self.client.post("/api/admin/upload", {"file": fake}, **self.headers).status_code, 400)

        response = self.client.put(
            "/api/admin/products/luna-sofa",
            data=json.dumps(
                {"name": "Диван Luna", "category": "living", "images": [url], "price": "7500", "sold": True}
            ),
            content_type="application/json",
            **self.headers,
        )
        self.assertEqual(response.status_code, 200, response.content)
        product = next(p for p in self.client.get("/api/products").json() if p["id"] == "luna-sofa")
        self.assertEqual(product["price"], 7500)
        self.assertTrue(product["sold"])
        self.assertEqual(product["image"], url)

        # Deleting the product removes its uploaded photo.
        self.client.delete("/api/admin/products/luna-sofa", **self.headers)
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_admin_updates_shop_settings_shown_on_site(self):
        self.login()
        response = self.client.put(
            "/api/admin/shop",
            data=json.dumps({"name": "Muslihiddin Mebel", "phone": "+992 11 222 33 44", "city": "Худжанд", "instagram": "@shop_test"}),
            content_type="application/json",
            **self.headers,
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["instagram"], "shop_test")
        page = self.client.get("/contacts")
        self.assertContains(page, "+992 11 222 33 44")
        self.assertContains(page, "Худжанд")

    def test_telegram_link_from_username_or_whatsapp_number(self):
        self.login()
        home = self.client.get("/")
        # No Telegram set: the link opens the WhatsApp number in Telegram.
        self.assertContains(home, "https://t.me/+992502105000")
        self.assertContains(home, "https://wa.me/992502105000")
        response = self.client.put(
            "/api/admin/shop",
            data=json.dumps({"name": "Muslihiddin Mebel", "telegram": "https://t.me/@shop_test"}),
            content_type="application/json",
            **self.headers,
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["telegram"], "shop_test")
        self.assertContains(self.client.get("/"), "https://t.me/shop_test")
        bad = self.client.put(
            "/api/admin/shop",
            data=json.dumps({"name": "Muslihiddin Mebel", "telegram": "не ссылка"}),
            content_type="application/json",
            **self.headers,
        )
        self.assertEqual(bad.status_code, 400)

    def test_product_keeps_tajik_and_russian_text(self):
        self.login()
        response = self.client.post(
            "/api/admin/products",
            data=json.dumps({
                "name": "Кати «Luna»", "description": "Кати нарм", "label": "Нав",
                "name_ru": "Кровать «Luna»", "description_ru": "Мягкая кровать", "label_ru": "Новинка",
                "category": "beds", "image": "https://example.com/bed.jpg",
            }),
            content_type="application/json",
            **self.headers,
        )
        self.assertEqual(response.status_code, 201, response.content)
        product = next(p for p in self.client.get("/api/products").json() if p["id"] == response.json()["id"])
        self.assertEqual((product["name"], product["name_ru"]), ("Кати «Luna»", "Кровать «Luna»"))
        self.assertEqual((product["description_ru"], product["label_ru"]), ("Мягкая кровать", "Новинка"))
        # The server-rendered page (and link previews) use the Tajik name.
        self.assertContains(self.client.get(f"/product/{product['id']}"), "<title>Кати «Luna» — Muslihiddin Mebel</title>")
        too_long = self.client.put(
            f"/api/admin/products/{product['id']}",
            data=json.dumps({**product, "name_ru": "x" * 121}),
            content_type="application/json",
            **self.headers,
        )
        self.assertEqual(too_long.status_code, 400)

    def test_seed_catalog_is_tajik_with_russian_versions(self):
        from . import storage
        for product in storage.install_seed_catalog():
            self.assertTrue(product.get("name_ru") and product.get("description_ru"), product["id"])
            self.assertNotEqual(product["name"], product["name_ru"], product["id"])

    def test_admin_product_changes_require_csrf(self):
        self.login()

        response = self.client.post(
            "/api/admin/products",
            data=json.dumps(
                {
                    "name": "Новый диван",
                    "category": "living",
                    "image": "https://example.com/sofa.jpg",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 403)

    def test_internal_chat_is_gone(self):
        # Customers write to WhatsApp, Telegram or Instagram; the site has no chat of its own.
        self.assertRedirects(self.client.get("/chat"), "/", fetch_redirect_response=False)
        for path in ("/api/chat", "/api/chat/start", "/api/chat/status", "/api/chat/wait"):
            self.assertEqual(Client().get(path).status_code, 404, path)
        self.login()
        for path in ("/api/admin/chats", "/api/admin/wait", "/api/admin/orders", "/api/admin/push/key"):
            self.assertEqual(self.client.get(path).status_code, 404, path)
        home = self.client.get("/")
        self.assertNotContains(home, 'href="/chat"')
        self.assertNotContains(home, "data-start-chat")

    def test_instagram_button_opens_direct_chat(self):
        self.login()
        response = self.client.put(
            "/api/admin/shop",
            data=json.dumps({"name": "Muslihiddin Mebel", "instagram": "@shop_test"}),
            content_type="application/json",
            **self.headers,
        )
        self.assertEqual(response.status_code, 200, response.content)
        for page in ("/", "/contacts"):
            self.assertContains(self.client.get(page), "https://ig.me/m/shop_test")


class FrontendRouteTests(TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.settings_override = override_settings(SEED_CATALOG=False, DATA_DIR=Path(self.temp_dir.name))
        self.settings_override.enable()

    def tearDown(self):
        self.settings_override.disable()
        self.temp_dir.cleanup()

    def test_seed_catalog_installs_real_products_and_photos(self):
        from . import storage
        catalog = storage.install_seed_catalog()
        self.assertGreaterEqual(len(catalog), 20)
        first = catalog[0]["images"][0]
        photo = self.client.get(first)
        self.assertEqual(photo.status_code, 200)
        self.assertGreater(len(b"".join(photo.streaming_content)), 0)
        self.assertContains(self.client.get(f"/product/{catalog[0]['id']}"), catalog[0]["id"])

    def test_store_pages_are_served(self):
        self.assertContains(self.client.get("/"), "Muslihiddin")
        self.assertContains(self.client.get("/catalog"), "Ҳама эълонҳо")
        self.assertContains(self.client.get("/about"), 'data-i18n="philosophy"')
        self.assertContains(self.client.get("/delivery"), "Расонидан дар тамоми Тоҷикистон")
        self.assertContains(self.client.get("/contacts"), "Бо мо тамос гиред")
        self.assertContains(
            self.client.get("/product/luna-sofa"),
            'data-product-id="luna-sofa"',
        )

    def test_product_page_has_link_preview_and_thumbnails(self):
        from . import storage
        catalog = storage.install_seed_catalog()
        product = catalog[0]
        page = self.client.get(f"/product/{product['id']}")
        self.assertContains(page, f"<title>{product['name']} — Muslihiddin Mebel</title>", html=False)
        self.assertContains(page, f'property="og:image" content="http://testserver{product["image"]}"')
        # Cards use a small WebP copy of each uploaded photo.
        thumb = product["images"][0].replace("/media/uploads/", "/media/thumbs/").rsplit(".", 1)[0] + ".webp"
        response = self.client.get(thumb)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "image/webp")
        data = b"".join(response.streaming_content)
        original = b"".join(self.client.get(product["images"][0]).streaming_content)
        self.assertTrue(data.startswith(b"RIFF"))
        self.assertLess(len(data), len(original) / 2)
        self.assertEqual(self.client.get("/media/thumbs/../secret.webp").status_code, 404)
        self.assertEqual(self.client.get("/media/thumbs/" + "a" * 24 + ".webp").status_code, 404)
        self.assertEqual(self.client.get(thumb.replace(".webp", ".jpg")).status_code, 404)

    def test_missing_pages_get_a_styled_404(self):
        for path in ("/product/no-such-thing", "/no-such-page", "/a/b/c"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 404, path)
            self.assertContains(response, 'data-i18n="nf_title"', status_code=404)
        self.assertRedirects(self.client.get("/favicon.ico"), "/favicon.svg", status_code=301, fetch_redirect_response=False)

    def test_store_scripts_and_admin_page_are_served(self):
        self.assertEqual(self.client.get("/app.js").status_code, 200)
        self.assertEqual(self.client.get("/styles.css").status_code, 200)
        self.assertContains(self.client.get("/admin"), "Управление")
        self.assertEqual(self.client.get("/admin-icon.png").status_code, 200)
        self.assertEqual(self.client.get("/admin.webmanifest").status_code, 200)
        worker = self.client.get("/admin-sw.js")
        self.assertEqual(worker.status_code, 200)
        self.assertIn("javascript", worker["Content-Type"])
        self.assertEqual(self.client.get("/favicon.svg").status_code, 200)
