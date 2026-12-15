# Dùng cho docker compose khi chạy local. Production dùng Cloudflare Pages (chỉ cần file tĩnh).

# --- Tầng 1: build Angular ra file tĩnh ---
FROM node:22-alpine AS build
WORKDIR /app
# Copy riêng package*.json trước để Docker cache lớp `npm ci` khi chỉ sửa code
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx ng build --configuration production,docker

# --- Tầng 2: nginx phục vụ file tĩnh, chạy bằng user không phải root (cổng 8080) ---
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/bodyatlas/browser /usr/share/nginx/html
EXPOSE 8080
