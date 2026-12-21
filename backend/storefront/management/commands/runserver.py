"""`python manage.py runserver` that also serves phones and Macs on the same Wi-Fi.

Without an address it listens on 0.0.0.0:8000 (all network interfaces) and prints
the links to open on other devices. `runserver 127.0.0.1:8000` keeps it local only.
"""

from django.conf import settings
from django.contrib.staticfiles.management.commands.runserver import Command as StaticfilesRunserver

from mebel_site.settings import local_network_hosts


class Command(StaticfilesRunserver):
    default_addr = "0.0.0.0"

    def inner_run(self, *args, **options):
        if self.addr == "0.0.0.0":
            addresses = [host for host in local_network_hosts() if host[0].isdigit()]
            names = [host for host in local_network_hosts() if host.endswith(".local")]
            lines = ["", "Open on a phone or a Mac connected to the same Wi-Fi:"]
            lines += [f"  http://{host}:{self.port}" for host in addresses + names]
            lines.append(f"  (this computer: http://localhost:{self.port})")
            if not settings.DEBUG:
                lines.append("  Note: with DJANGO_DEBUG=false set ALLOWED_HOSTS to these addresses.")
            self.stdout.write(self.style.SUCCESS("\n".join(lines)) + "\n")
        super().inner_run(*args, **options)
