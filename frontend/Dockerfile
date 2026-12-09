FROM node:26-alpine3.22 AS development
WORKDIR /frontend
COPY . .
CMD ["sh", "-c", "npm ci && exec npm run dev -- --host 0.0.0.0"]

FROM node:26-alpine3.22 AS build
WORKDIR /frontend
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

FROM nginx:alpine AS production
COPY production.nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /frontend/dist/ /usr/share/nginx/html/
