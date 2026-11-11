FROM node:26-alpine3.22
RUN apk add --no-cache curl
RUN npm i -g @nestjs/cli
RUN npm i -g @nestjs/axios
WORKDIR /ms-feed-posts
COPY app/ .
CMD npm i && npm run start:dev
# CMD npm i && npm run build && npm run start:prod
