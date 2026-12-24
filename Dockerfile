FROM node:24-alpine AS build

WORKDIR /app
COPY catclub-admin/package*.json ./
RUN npm ci
COPY catclub-admin/ .

ARG VITE_API_URL=http://localhost:8080/api/admin
ARG VITE_PUBLIC_URL=http://localhost:8080/
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_PUBLIC_URL=${VITE_PUBLIC_URL}

RUN npm run build

FROM nginx:1.27-alpine
COPY catclub-admin/nginx.conf /etc/nginx/conf.d/default.conf
COPY catclub-admin/nginx-entrypoint.sh /docker-entrypoint.d/40-listen-port.sh
RUN chmod +x /docker-entrypoint.d/40-listen-port.sh
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
