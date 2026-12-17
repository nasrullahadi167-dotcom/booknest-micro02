FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY services/order-service/package*.json ./
RUN npm install

COPY services/order-service/prisma ./prisma
RUN npx prisma generate

COPY services/order-service/src ./src
COPY docs/openapi/order-service.yaml ./openapi/order-service.yaml

EXPOSE 3002

CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.js"]
