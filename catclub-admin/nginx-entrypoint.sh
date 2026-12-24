#!/bin/sh
set -eu

# Railway передаёт порт в PORT. Nginx должен слушать именно его.
PORT="${PORT:-80}"
sed -i "s/listen 80;/listen ${PORT};/" /etc/nginx/conf.d/default.conf
