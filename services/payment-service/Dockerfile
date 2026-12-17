FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY services/payment-service/package*.json ./
RUN npm install

COPY services/payment-service/prisma ./prisma
RUN npx prisma generate

COPY services/payment-service/src ./src
COPY docs/openapi/payment-service.yaml ./openapi/payment-service.yaml

EXPOSE 3003

CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.js"]
