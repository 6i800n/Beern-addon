# Optional Docker runtime (Render "Docker" environment, Fly.io, VPS...).
# The default Render Blueprint uses the native Node runtime instead —
# this file is only needed if you prefer container deploys.
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production PORT=3000

COPY package.json server.js manifest.json ./
COPY providers ./providers

EXPOSE 3000
USER node
CMD ["node", "server.js"]
