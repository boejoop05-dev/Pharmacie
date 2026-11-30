# Image légère pour le backend PharmaVerte
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

# Le dossier data/ doit être monté comme volume persistant en production
# pour ne pas perdre la base SQLite à chaque redéploiement.
VOLUME ["/app/data"]

EXPOSE 3000
CMD ["npm", "start"]
