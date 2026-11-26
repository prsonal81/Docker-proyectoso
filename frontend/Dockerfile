FROM node:22-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

EXPOSE 5173
# --host 0.0.0.0 para que el navegador pueda entrar desde fuera del contenedor
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
