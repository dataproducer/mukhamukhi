# Stage 1: Build frontend
FROM 148761654372.dkr.ecr.us-east-1.amazonaws.com/node:22.12.0-alpine AS frontend-build
WORKDIR /app
# Copy frontend files
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build-only

# Stage 2: Build server
FROM 148761654372.dkr.ecr.us-east-1.amazonaws.com/node:22.12.0-alpine AS server-build
WORKDIR /app
# Copy server files
COPY server/package*.json ./
RUN npm install
COPY server/tsconfig.json ./
COPY server/src ./src
RUN npm run build

# Stage 3: Production
FROM 148761654372.dkr.ecr.us-east-1.amazonaws.com/node:22.12.0-alpine
WORKDIR /app

# Copy built frontend
COPY --from=frontend-build /app/dist ./dist

# Copy built server and its dependencies
COPY --from=server-build /app/dist ./dist-server
COPY --from=server-build /app/package*.json ./
RUN npm install --production

# Expose port
EXPOSE 8080

# Start server
CMD ["node", "dist-server/index.js"]
