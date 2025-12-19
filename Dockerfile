FROM node:22-slim

WORKDIR /usr/src/app

# Copia los archivos de dependencia
COPY package*.json ./

# Instala dependencias
RUN npm install --omit=dev

# Copia el archivo de variables (usado solo para KUNNA_URL, etc.)
COPY .env.docker .

# Copia el resto del código fuente (server.js, controllers, routes, etc.)
COPY . .

# Exponemos el puerto interno 3001
EXPOSE 3001

CMD [ "npm", "start" ]