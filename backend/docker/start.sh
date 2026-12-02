#!/bin/sh
set -e

# Render assigns $PORT at runtime; Apache defaults to 80.
PORT="${PORT:-80}"
sed -i "s/^Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/:80>/:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Apply pending migrations (idempotent). The Neon schema is already seeded.
php artisan migrate --force

# Cache config for production. Route caching is skipped because routes/web.php
# uses a closure, which cannot be serialised.
php artisan config:cache

exec apache2-foreground
