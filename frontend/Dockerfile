FROM node:26-alpine3.22
# RUN npm create vite@latest frontend -- --template react-ts --no-interactive
WORKDIR frontend
COPY app/src .
COPY app/*.json .
COPY app/*.ts .
COPY app/*.js .
COPY app/index.html .
CMD npm i && npm run dev -- --host 0.0.0.0