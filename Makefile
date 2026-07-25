all:
	mkdir -p databases/auth databases/user
	touch .env
	docker compose up --build

clean:
	docker compose down
