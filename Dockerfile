FROM node:26.14.0

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .
