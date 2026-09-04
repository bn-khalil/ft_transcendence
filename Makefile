.DEFAULT_GOAL := up

COMPOSE := docker compose

.PHONY: up down restart rebuild ps logs logs-backend logs-frontend fresh test build

up:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down --remove-orphans

restart:
	$(COMPOSE) down --remove-orphans
	$(COMPOSE) up -d

rebuild:
	$(COMPOSE) up -d --build

ps:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs -f

logs-backend:
	$(COMPOSE) logs -f ms-company-jobs

logs-frontend:
	$(COMPOSE) logs -f frontend

fresh:
	$(COMPOSE) down -v --remove-orphans
	$(COMPOSE) up -d --build

test:
	cd backend/ms-company-jobs && ./mvnw test

build:
	cd frontend && npm run build