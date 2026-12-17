FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY services/catalog-service/package*.json ./
RUN npm install

COPY services/catalog-service/prisma ./prisma
RUN npx prisma generate

COPY services/catalog-service/src ./src
COPY docs/openapi/catalog-service.yaml ./openapi/catalog-service.yaml

EXPOSE 3001

CMD ["sh", "-c", "npx prisma migrate deploy && node prisma/seed.js && node src/index.js"]
