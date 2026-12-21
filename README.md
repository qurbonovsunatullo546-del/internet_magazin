# Muslihiddin Mebel

A classifieds-style furniture storefront (search, categories, listing cards with prices) where customers contact the shop through WhatsApp, Telegram or Instagram Direct, plus a mobile, iOS-style owner panel. Served by Django.

## Run locally

```powershell
cd E:\AURA_MEBEL
pip install -r backend/requirements.txt
cd backend
# The database connection comes from .env.local, so nothing to set here
python manage.py migrate
# The owner panel login (ADMIN_USERNAME / ADMIN_PASSWORD) is in .env.local too
python manage.py runserver
```

On this computer the connection is stored in `.env.local` in the project folder. The site reads it by itself, so nothing has to be set in the terminal. The file is not committed and not copied into Docker. Variables set in a terminal take priority over `.env.local`.

On a new computer: `powershell -ExecutionPolicy Bypass -File .\setup_postgres.ps1`. It asks for the password, creates the database, migrates, and imports `data/`. Then run `cd backend; python manage.py runserver` in the same terminal. Environment variables only live in the terminal where they were set.

**Forgot the postgres password?** As administrator, open `C:\Program Files\PostgreSQL\18\data\pg_hba.conf` and change `scram-sha-256` to `trust` on the `127.0.0.1/32` and `::1/128` lines. Restart the service (`Restart-Service postgresql-x64-18`), then run `psql -U postgres -h localhost -c "ALTER USER postgres PASSWORD 'new-password'"`. Put `scram-sha-256` back and restart again.

Without `DATABASE_URL` the site falls back to a local SQLite file (`backend/sessions.sqlite3`), which is handy for a quick look.

Open [http://localhost:8000](http://localhost:8000) for the store and [http://localhost:8000/admin](http://localhost:8000/admin) for the owner panel (login `admin` unless `ADMIN_USERNAME` is set).

## Open on a phone or a Mac

`python manage.py runserver` listens on the local network and prints the links, for example `http://192.168.30.212:8000` or `http://SUNATULLO.local:8000`. Open one of them in Safari or Chrome on an iPhone, Android phone, or Mac connected to **the same Wi-Fi**. In development mode the site accepts this computer's own addresses automatically; other host names are still rejected. `runserver 127.0.0.1:8000` keeps it on this computer only.

- If the page does not open, Windows Firewall may be blocking Python. Allow `python.exe` when Windows asks, or make the Wi-Fi network "Private".
- The computer's address can change after reconnecting to Wi-Fi: use the link the server prints.
- To open the site from anywhere (mobile data, another city), deploy it; see "Deploy to the internet" below.

## How buying works

1. Every listing has a green **«Написать в WhatsApp»** button. It opens WhatsApp with a ready message: the product name, price and a link to its page.
2. The hero, product page, contacts page and footer also link to **Telegram** (`t.me/<profile>`, or the WhatsApp number when no profile is set) and **Instagram Direct** (`ig.me/m/<profile>`, which opens a chat with the shop rather than its profile).
3. The numbers and profile names are set in the panel under **Магазин → Контакты на сайте**. The site has no chat of its own; `/chat` redirects to the home page.

## Languages

The store is in Tajik by default, with a **«Русский / Тоҷикӣ»** switch in the header (the choice is remembered in the browser). All store texts live in the `I18N` table at the top of [web/app.js](web/app.js); HTML elements refer to them with `data-i18n="key"`. Server texts shown to customers (errors, the welcome message, the automatic «Хочу купить…» message) follow the same choice through the `X-Language` header. Product names and descriptions, and the "About" and "Delivery" texts, are shown exactly as the owner enters them in the panel. The owner panel is in Russian.

## Motion

- **Intro curtain**: the gold MUSLIHIDDIN mark, then two panels open. It plays once per browser session, before the first paint (an inline script in `base.html`), and the page's own animations wait for it.
- **Page transitions**: cross-page View Transitions (Chrome, Edge, Safari 18.2+). The header stays in place while the content slides and un-blurs. Other browsers get a short fade.
- Listing cards rise out of a blur, follow the mouse with a 3D tilt and a soft light, and photos fade in over a shimmer. Headings rise word by word. The hero has parallax. There is a gold scroll-progress line, magnetic large buttons, click ripples, a heart burst on «Избранное», cross-fading gallery photos, and a spring-in toast. A trailing gold cursor ring appears on desktop.
- Everything is off when the device asks for reduced motion. Mouse effects are desktop-only.

## Owner panel (`/admin`)

Designed for iPhone: bottom tab bar, large titles, bottom sheets, light and dark mode. On a computer it turns into a sidebar layout.

- **Товары**: add or edit listings with up to 16 photos straight from the phone's gallery or camera (resized to JPEG in the browser before upload), price in somoni (empty = «Цена договорная»), category, label, description, and a **«Продано»** switch that marks the listing as sold.
- **Магазин**: shop name, city, address, hours, phone, WhatsApp, Instagram, and the "About" and "Delivery" texts shown on the site.

To install it like an app: open `/admin` in Safari, tap Share → **На экран «Домой»**.

## Data

- **PostgreSQL** (`DATABASE_URL`): catalog (`Product`), shop settings (`ShopState`), admin sessions, and old purchase requests and chats from earlier versions (kept, not shown). `python manage.py migrate` creates the tables.
- **Disk** (`DATA_DIR`, default `data/`): uploaded photos in `uploads/` (served at `/media/uploads/…`; unused photos are deleted with their product). Listing cards use 640px WebP copies from `/media/thumbs/…`, made with Pillow on first request and cached in `uploads/thumbs/`; product links show the photo in WhatsApp/Telegram previews through `og:image`.
- **Moving from the old files**: on first start with an empty database, `data/products.json`, `data/shop.json`, and `data/orders.jsonl` are imported automatically, once. After that the database is the only source and the files are no longer read (keep them as a backup).
- `python manage.py load_catalog` replaces the catalog with the bundled one and saves a JSON backup of the current catalog first.

## Deploy to the internet

**Simplest: a VPS with one command.** Rent any VPS with Ubuntu 22.04/24.04 or Debian 12 (1 GB RAM is enough), then on this computer run:

```powershell
.\deploy.ps1 -Server 203.0.113.10                         # no domain yet: https://203-0-113-10.sslip.io
.\deploy.ps1 -Server 203.0.113.10 -Domain mebel.tj        # with your own domain (point its A record to the IP first)
```

The first run asks for the server's root password once (it installs an SSH key), installs Docker, starts the site, PostgreSQL and Caddy (free automatic HTTPS), and copies over your current products and photos. The generated passwords (owner panel, database) are saved to `.env.server`; keep that file private. Run the same command again after any change to update the site; the data on the server is kept.

By hand: copy `.env.example` to `.env`, fill it in, and run `docker compose up -d --build`.

**Managed hosting** (Render, Railway, Fly.io): use the `Dockerfile` (gunicorn, 1 process × 48 threads, migrations on start), add a PostgreSQL database and set `DATABASE_URL` (add `?sslmode=require` if the host asks for it). Mount a **persistent disk at `/data`** for photos.

Required environment variables:

| Variable | Example |
| --- | --- |
| `DATABASE_URL` | `postgres://user:password@host:5432/mebel` |
| `SECRET_KEY` | a long random string |
| `ADMIN_PASSWORD` | the owner's password |
| `ALLOWED_HOSTS` | `muslihiddin-mebel.tj,www.muslihiddin-mebel.tj` |
| `SITE_URL` | `https://muslihiddin-mebel.tj` |

The image already sets `DJANGO_DEBUG=false`, `COOKIE_SECURE=true`, and `BEHIND_PROXY=true` (the host terminates HTTPS). To move existing local data, copy the `data/` folder contents to the `/data` disk.

```bash
docker build -t mebel .
docker run -p 8000:8000 -v mebel-data:/data -e SECRET_KEY=... -e ADMIN_PASSWORD=... -e ALLOWED_HOSTS=localhost -e COOKIE_SECURE=false mebel
```

## Security notes

Set `ADMIN_PASSWORD` and a strong `SECRET_KEY` before going public. For HTTPS set `COOKIE_SECURE=true`, `DJANGO_DEBUG=false`, and `ALLOWED_HOSTS`. Admin changes require the session and a CSRF token. Failed logins are rate limited.

## Verify

```powershell
cd backend
python manage.py test
```
