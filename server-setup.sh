#!/bin/bash
# Set up a fresh Ubuntu 26.04 (or 24.04) Lightsail instance for this site.
#
#   bash server-setup.sh          # packages, swap, Bun, .NET, nginx (HTTP only)
#   bash server-setup.sh --tls    # after DNS / the static IP points here:
#                                 # Let's Encrypt certificate, HTTPS, HTTP/2
#
# Safe to re-run. The GitHub deploy workflow installs the app itself and its
# systemd unit; point the LIGHTSAIL_* repo secrets at this machine first.
#
# No Node.js here on purpose: the backend and the ucode-lsp bridge run on Bun.

set -euo pipefail

DOMAINS=(noahpeterson.me www.noahpeterson.me)
SITE=/etc/nginx/sites-available/NoahPeterson

if [ "${1:-}" = "--tls" ]; then
  echo "=== Requesting certificate ==="
  sudo certbot --nginx --redirect $(printf -- '-d %s ' "${DOMAINS[@]}")
  # Certbot writes `listen 443 ssl;`; nginx >= 1.25 enables HTTP/2 separately.
  if ! sudo grep -q 'http2 on;' "$SITE"; then
    sudo sed -i '0,/listen 443 ssl;.*$/s//&\n    http2 on;/' "$SITE"
  fi
  sudo nginx -t && sudo systemctl reload nginx
  sudo certbot renew --dry-run
  echo "=== HTTPS ready ==="
  exit 0
fi

echo "=== Swap (2 GB) ==="
# Small instances run out of memory during upgrades without it.
if [ -z "$(swapon --show --noheadings)" ]; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo "=== System packages ==="
export DEBIAN_FRONTEND=noninteractive
sudo -E apt-get update
sudo -E apt-get -y full-upgrade
# dotnet-runtime-10.0 installs to /usr/lib/dotnet, the path app.js calls.
# Lox.dll targets net6.0; its runtimeconfig rolls forward to the newest runtime.
sudo -E apt-get install -y nginx certbot python3-certbot-nginx dotnet-runtime-10.0 \
  unattended-upgrades curl unzip ca-certificates

echo "=== Automatic security updates ==="
printf '%s\n' 'APT::Periodic::Update-Package-Lists "1";' 'APT::Periodic::Unattended-Upgrade "1";' \
  | sudo tee /etc/apt/apt.conf.d/20auto-upgrades > /dev/null
sudo systemctl enable --now unattended-upgrades

echo "=== Bun ==="
export BUN_INSTALL="$HOME/.bun"
export PATH="$BUN_INSTALL/bin:$PATH"
if ! command -v bun &> /dev/null; then
  curl -fsSL https://bun.sh/install | bash
fi
bun --version

echo "=== App directories ==="
mkdir -p ~/app/webserver/ucode-workspace
sudo mkdir -p /var/www/html

echo "=== nginx site ==="
# HTTP only for now; `--tls` adds the certificate, the redirect and HTTP/2.
# Not overwritten once it exists, so certbot's edits survive a re-run.
if [ ! -f "$SITE" ]; then
  sudo tee "$SITE" > /dev/null << 'NGINX'
server {
    listen 80;
    listen [::]:80;
    server_name noahpeterson.me www.noahpeterson.me;

    root /var/www/html;
    index index.html;

    # Frontend — SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Hashed build artifacts are immutable — cache aggressively.
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        # Nginx's global gzip_types doesn't cover application/javascript by
        # default. Fonts (woff2) and images are already compressed.
        gzip on;
        gzip_vary on;
        gzip_types text/css application/javascript application/json image/svg+xml;
        gzip_min_length 512;
        try_files $uri =404;
    }

    # HTML entry points change on every deploy. Let browsers revalidate.
    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    # API proxy
    location /loxOutput {
        proxy_pass http://127.0.0.1:5001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /loxExamples {
        proxy_pass http://127.0.0.1:5001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /ucodeExamples {
        proxy_pass http://127.0.0.1:5001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # WebSocket proxy for ucode-lsp bridge
    location /lsp {
        proxy_pass http://127.0.0.1:6005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 86400;
    }
}
NGINX
fi
sudo ln -sf "$SITE" /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl reload-or-restart nginx

echo "=== Done ==="
echo "Next:"
echo "  1. Set the LIGHTSAIL_HOST secret to this machine's IP and re-run the deploy workflow."
echo "  2. Move the static IP (or DNS) here, then run: bash server-setup.sh --tls"
echo "  3. Lightsail firewall: allow only 22, 80, 443."
