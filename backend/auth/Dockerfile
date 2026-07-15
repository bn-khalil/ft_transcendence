FROM node:26-alpine3.22
RUN npm i -g @nestjs/cli
# RUN nest new auth --package-manager npm
WORKDIR auth
COPY app/src .
COPY app/package.json .
COPY app/package-lock.json .
CMD npm i && npm run start:dev