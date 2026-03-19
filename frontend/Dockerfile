FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source
COPY . .

EXPOSE 3000

# Use dev server — fast startup, hot reload, reads NEXT_PUBLIC_* at runtime
CMD ["npm", "run", "dev"]
