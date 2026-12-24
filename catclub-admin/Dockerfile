FROM node:24-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

ARG VITE_API_URL=http://localhost:8080/api/admin
ARG VITE_PUBLIC_URL=http://localhost:8080/
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_PUBLIC_URL=${VITE_PUBLIC_URL}

RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY nginx-entrypoint.sh /docker-entrypoint.d/40-listen-port.sh
RUN chmod +x /docker-entrypoint.d/40-listen-port.sh
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
