FROM node:26-alpine3.22
RUN apk add --no-cache curl
RUN npm i -g @nestjs/cli
# RUN nest new gateway --package-manager npm
WORKDIR ms-gateway
COPY app/src .
COPY app/package.json .
COPY app/package-lock.json .
# CMD npm i && npm run start:dev
CMD npm i && npm run build && npm run start:prod