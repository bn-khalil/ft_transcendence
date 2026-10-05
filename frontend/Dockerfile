# FROM node:22-alpine

# WORKDIR /app

# COPY package*.json ./
# RUN npm install

# COPY . .

# EXPOSE 5173

# CMD ["npm", "run", "dev", "--", "--host"]

FROM node:26-alpine3.22
# RUN npm create vite@latest frontend -- --template react-ts --no-interactive
WORKDIR frontend
COPY . .
COPY *.json .
COPY *.ts .
COPY *.js .
# COPY app/index.html .
CMD npm i && npm run dev -- --host 0.0.0.0
# CMD npm i && npm run build && npm run preview -- --host 0.0.0.0