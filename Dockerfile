FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DJANGO_DEBUG=false \
    DATA_DIR=/data \
    DATABASE_PATH=/data/db.sqlite3 \
    BEHIND_PROXY=true \
    COOKIE_SECURE=true \
    PORT=8000

WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend backend
COPY web web

# Photos, catalog, chats and the push key live here: mount a persistent disk.
VOLUME ["/data"]
EXPOSE 8000

# One process with many threads: chat long polling holds a thread per open
# chat, and in-memory rate limits stay consistent.
CMD ["sh", "-c", "python backend/manage.py migrate --noinput && exec gunicorn --chdir backend mebel_site.wsgi:application --bind 0.0.0.0:${PORT} --worker-class gthread --workers 1 --threads 48 --timeout 60 --access-logfile -"]
