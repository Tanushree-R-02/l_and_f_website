FROM php:8.2-apache

# Install PostgreSQL and cURL dependencies
RUN apt-get update && apt-get install -y \
    libpq-dev \
    libcurl4-openssl-dev \
    && docker-php-ext-install pgsql pdo_pgsql curl \
    && rm -rf /var/lib/apt/lists/*

# Configure Apache to use port 10000
RUN sed -i 's/Listen 80/Listen 10000/' /etc/apache2/ports.conf \
    && sed -i 's/<VirtualHost \*:80>/<VirtualHost *:10000>/' /etc/apache2/sites-available/000-default.conf

# Set backend working directory
WORKDIR /var/www/html

# Copy backend files
COPY . .

# Create db.php from the safe example configuration
RUN cp db.example.php db.php

# Prepare uploads folder
RUN mkdir -p uploads \
    && chown -R www-data:www-data /var/www/html/uploads

# Expose Render port
EXPOSE 10000
