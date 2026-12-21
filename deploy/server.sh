#!/usr/bin/env bash
# Runs on the server (Ubuntu/Debian), called by deploy.ps1:
#   bash /opt/mebel/deploy/server.sh <domain>
# First run: installs Docker, creates .env with random secrets, starts the site and
# loads the data exported from the owner's computer. Later runs only update the code:
# live data (orders, chats, products edited on the site) is never overwritten.
set -euo pipefail
DOMAIN="${1:?usage: server.sh <domain>}"
APP="${APP:-/opt/mebel}"
cd "$APP"

if ! command -v docker >/dev/null 2>&1; then
  echo "==> Installing Docker"
  curl -fsSL https://get.docker.com | sh
fi
systemctl enable --now docker >/dev/null 2>&1 || true

if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 22/tcp >/dev/null; ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; ufw allow 443/udp >/dev/null
fi

FIRST=0
if [ ! -f .env ]; then
  FIRST=1
  gen() { tr -dc 'A-Za-z0-9' </dev/urandom | head -c "$1"; }
  umask 077
  cat > .env <<EOF
SITE_DOMAIN=$DOMAIN
POSTGRES_PASSWORD=$(gen 32)
SECRET_KEY=$(gen 64)
ADMIN_PASSWORD=$(gen 14)
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
EOF
  echo "==> Created .env with new random passwords"
else
  sed -i "s/^SITE_DOMAIN=.*/SITE_DOMAIN=$DOMAIN/" .env
fi

# Owner login sent from the owner's computer (.env.local): replaces the one on the server.
if [ -f transfer/admin.env ]; then
  while IFS='=' read -r key value; do
    case "$key" in ADMIN_USERNAME|ADMIN_PASSWORD) ;; *) continue ;; esac
    case "$value" in *[!A-Za-z0-9_.@-]*|"") echo "skipping $key: unsupported characters"; continue ;; esac
    if grep -q "^$key=" .env; then sed -i "s/^$key=.*/$key=$value/" .env; else echo "$key=$value" >> .env; fi
  done < transfer/admin.env
  echo "==> Owner login updated"
fi

echo "==> Building and starting (first time takes a few minutes)"
docker compose up -d --build --remove-orphans

echo "==> Waiting for the site"
for _ in $(seq 1 90); do
  # favicon does not touch the database, so the catalog is not initialised before the import
  if docker compose exec -T web python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8000/favicon.svg',timeout=3)" >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

if [ "$FIRST" = 1 ] && [ -f transfer/dump.json ]; then
  echo "==> Importing data from the owner's computer"
  docker compose exec -T web mkdir -p /data/uploads
  if [ -d transfer/uploads ]; then docker compose cp transfer/uploads/. web:/data/uploads/; fi
  if [ -f transfer/vapid.pem ]; then docker compose cp transfer/vapid.pem web:/data/vapid.pem; fi
  docker compose cp transfer/dump.json web:/tmp/dump.json
  docker compose exec -T web python backend/manage.py loaddata /tmp/dump.json
fi
rm -rf transfer

docker image prune -f >/dev/null 2>&1 || true
echo "==> Done: https://$DOMAIN"
