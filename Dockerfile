FROM node:18-alpine

WORKDIR /app

COPY package.json tsconfig.json ./
COPY data/ ./data/
COPY src/ ./src/
COPY assets/ ./assets/
COPY static/ ./static/
COPY flag.txt /flag.txt

RUN npm install

EXPOSE 80
CMD ["npm", "start"]

