# Laravel 12 API image for Render (Docker). Build context: backend/
FROM php:8.3-apache

# Laravel requires mbstring; Neon is Postgres, so pdo_pgsql; mod_rewrite serves public/.
RUN apt-get update \
    && apt-get install -y --no-install-recommends git unzip libpq-dev libonig-dev \
    && docker-php-ext-install pdo_pgsql mbstring \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY . .

RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader \
    && chown -R www-data:www-data storage bootstrap/cache

# Serve the app from public/ (Laravel's front controller) and honour .htaccess.
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf \
    && sed -ri -e 's!AllowOverride None!AllowOverride All!g' /etc/apache2/apache2.conf

EXPOSE 80
CMD ["sh", "docker/start.sh"]
