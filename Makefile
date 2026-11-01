all:
	mkdir -p databases/auth databases/user
	cp .env.example .env
	docker compose up --build -d

clean:
	docker compose down -v

re : clean all

fclean: clean
	docker stop $$(docker ps -qa) ; \
	docker rm $$(docker ps -qa) ; \
	docker rmi -f $$(docker images -qa) ; \
	docker volume rm $$(docker volume ls -q) ; \
	docker network rm $$(docker network ls -q)