#!/bin/sh

# Wait for database to be ready (handled by docker-compose healthcheck, but double safety)
echo "Waiting for database..."
until npx prisma db push --accept-data-loss; do
  echo "Prisma db push failed, retrying in 2s..."
  sleep 2
done

echo "Running seed script..."
node dist/seed.js

echo "Starting server..."
npm start
