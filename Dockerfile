FROM node:22-alpine

WORKDIR /app

COPY outputs/math-explorers-g3/package.json outputs/math-explorers-g3/package-lock.json ./
RUN npm ci --omit=dev

COPY outputs/math-explorers-g3/ ./

ENV NODE_ENV=production

CMD ["npm", "start"]
