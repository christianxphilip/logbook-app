#!/bin/bash

# Logbook App Startup Script

echo "========================================"
echo "Starting Logbook Application with Docker"
echo "========================================"

# Stop any existing containers
echo ""
echo "Stopping any existing containers..."
docker-compose down

# Build and start all services
echo ""
echo "Building and starting all services..."
echo "This may take a few minutes on first run..."
docker-compose up --build -d

# Wait for services to be ready
echo ""
echo "Waiting for services to start..."
sleep 10

# Check status
echo ""
echo "Checking service status..."
docker-compose ps

echo ""
echo "========================================"
echo "✓ Application started successfully!"
echo "========================================"
echo ""
echo "Services running:"
echo "  - MongoDB:  localhost:27017"
echo "  - Backend:  http://localhost:9000"
echo "  - Frontend: http://localhost:5173"
echo ""
echo "Open your browser and go to:"
echo "  http://localhost:5173"
echo ""
echo "To view logs:    docker-compose logs -f"
echo "To stop:         docker-compose down"
echo "To restart:      docker-compose restart"
echo ""
echo "========================================"

