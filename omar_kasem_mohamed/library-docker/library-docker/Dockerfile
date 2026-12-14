FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
EXPOSE 3000
USER node
HEALTHCHECK CMD wget -q -O- http://localhost:3000/health || exit 1
CMD ["node", "server.js"]
