FROM node:18-alpine

WORKDIR /app

COPY gateway/package*.json ./
RUN npm install

COPY gateway/src ./src
COPY docs/openapi ./openapi

EXPOSE 3000

CMD ["node", "src/index.js"]
