FROM node:26-alpine3.22
WORKDIR frontend
COPY . .
COPY *.json .
COPY *.ts .
COPY *.js .
CMD npm i && npm run dev -- --host 0.0.0.0