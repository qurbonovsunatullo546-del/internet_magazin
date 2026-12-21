import json
from datetime import datetime

from django.core.management.base import BaseCommand

from storefront import storage


class Command(BaseCommand):
    help = "Replace the current catalog with the shop's bundled catalog (storefront/seed). Keeps a JSON backup."

    def handle(self, *args, **options):
        current = storage.load_products()
        if current:
            backup = storage.products_path().with_name(f"products.backup-{datetime.now():%Y%m%d-%H%M%S}.json")
            backup.parent.mkdir(parents=True, exist_ok=True)
            backup.write_text(json.dumps(current, ensure_ascii=False, indent=2), encoding="utf-8")
            self.stdout.write(f"Backup: {backup}")
        catalog = storage.install_seed_catalog()
        if catalog is None:
            self.stderr.write("No seed catalog found.")
            return
        self.stdout.write(self.style.SUCCESS(f"Loaded {len(catalog)} products."))
