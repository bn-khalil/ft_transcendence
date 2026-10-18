FROM node:26-alpine3.22
RUN apk add --no-cache curl
RUN npm i -g @nestjs/cli
# RUN nest new user --package-manager npm
WORKDIR ms-user
COPY app/src .
COPY app/package.json .
COPY app/package-lock.json .
CMD npm i && npm run start:dev
# CMD npm i && npm run build && npm run start:prod