FROM node:26-alpine3.22
RUN apk add --no-cache curl
RUN npm i -g @nestjs/cli
WORKDIR ms-gateway
COPY app/src .
COPY app/package.json .
COPY app/package-lock.json .
# CMD npm i && npm run build && npm run start:prod
CMD npm i && npm run start:dev