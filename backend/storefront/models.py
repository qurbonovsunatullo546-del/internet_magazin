from django.db import models


class Chat(models.Model):
    """A conversation between one customer and the shop admin."""

    token_hash = models.CharField(max_length=64, unique=True)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=25)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True, db_index=True)
    unread_for_admin = models.PositiveIntegerField(default=0)
    unread_for_client = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"{self.name} ({self.phone})"


class ChatMessage(models.Model):
    CLIENT = "client"
    ADMIN = "admin"
    SYSTEM = "system"
    SENDERS = [(CLIENT, "Клиент"), (ADMIN, "Администратор"), (SYSTEM, "Система")]

    chat = models.ForeignKey(Chat, on_delete=models.CASCADE, related_name="messages")
    sender = models.CharField(max_length=10, choices=SENDERS)
    text = models.TextField(max_length=1000)
    product_id = models.CharField(max_length=80, blank=True)
    product_name = models.CharField(max_length=120, blank=True)
    product_image = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]

    def as_dict(self):
        data = {
            "id": self.id,
            "sender": self.sender,
            "text": self.text,
            "createdAt": self.created_at.isoformat(),
        }
        if self.product_id:
            data["product"] = {
                "id": self.product_id,
                "name": self.product_name,
                "image": self.product_image,
            }
        return data


class Product(models.Model):
    """A catalog listing. ``position`` keeps the order the owner sees in the panel."""

    id = models.CharField(primary_key=True, max_length=80)
    position = models.PositiveIntegerField(default=0, db_index=True)
    name = models.CharField(max_length=120)
    category = models.CharField(max_length=20, db_index=True)
    description = models.TextField(blank=True)
    label = models.CharField(max_length=60, blank=True)
    # name/description/label are Tajik (the site's main language); these are the Russian versions.
    name_ru = models.CharField(max_length=120, blank=True)
    description_ru = models.TextField(blank=True)
    label_ru = models.CharField(max_length=60, blank=True)
    price = models.PositiveBigIntegerField(null=True, blank=True)
    sold = models.BooleanField(default=False)
    images = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["position", "created_at"]

    def __str__(self):
        return self.name

    def as_dict(self):
        """The JSON shape the site and the owner panel use."""
        images = [image for image in self.images if isinstance(image, str)]
        data = {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "description": self.description,
            "image": images[0] if images else "",
            "images": images,
        }
        if self.label:
            data["label"] = self.label
        for key in ("name_ru", "description_ru", "label_ru"):
            if getattr(self, key):
                data[key] = getattr(self, key)
        if self.price is not None:
            data["price"] = self.price
        if self.sold:
            data["sold"] = True
        return data


class ShopState(models.Model):
    """Single row (pk=1): shop settings edited in the panel, plus first-run flags."""

    settings = models.JSONField(default=dict)
    catalog_ready = models.BooleanField(default=False)
    orders_imported = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)


class Order(models.Model):
    """A purchase request: every «Купить» click."""

    id = models.CharField(primary_key=True, max_length=32)
    created_at = models.DateTimeField(db_index=True)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=25)
    message = models.TextField(blank=True)
    chat = models.ForeignKey(Chat, null=True, blank=True, on_delete=models.SET_NULL, related_name="orders")
    items = models.JSONField(default=list)

    class Meta:
        ordering = ["-created_at"]

    def as_dict(self):
        data = {
            "id": self.id,
            "createdAt": self.created_at.isoformat().replace("+00:00", "Z"),
            "name": self.name,
            "phone": self.phone,
            "message": self.message,
            "items": self.items,
        }
        if self.chat_id:
            data["chatId"] = self.chat_id
        return data


class PushSubscription(models.Model):
    """A browser/device of the shop owner that receives push notifications."""

    endpoint = models.CharField(max_length=1000, unique=True)
    p256dh = models.CharField(max_length=200)
    auth = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
