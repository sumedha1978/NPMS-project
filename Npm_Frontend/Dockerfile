# Stage 1: Build frontend with Node
FROM node:22-alpine AS build
WORKDIR /app

# Copy package manifests first
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy source code (including index.html and public/)
COPY . .

# Build frontend using Vite
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine
WORKDIR /usr/share/nginx/html

# Copy built frontend from build stage
COPY --from=build /app/dist .

# Copy custom nginx.conf for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3001
CMD ["nginx", "-g", "daemon off;"]

