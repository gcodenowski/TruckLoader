#!/usr/bin/env bash

# Simple install script to ensure that docker is installed
set -e

echo "=== TruckLoader ==="

# Install docker depending on the OS used
if ! command -v docker >/dev/null 2>&1; then
    echo "Docker is required"
    echo "" # just a newline print
    case "$(uname -s)" in
        Darwin)
            echo "Install Docker Desktop"
            echo "  brew install --cask docker"
            echo "  or download from https://docs.docker.com/desktop/install/mac"
            ;;
        Linux)
            echo "Run the official install script"
            echo "  curl -fsSl https://get.docker.com | sh"
            echo "  (this may prompt for sudo password)"
            echo "  sudo usermod -aG docker \$USER"
            echo "  (then log out and back in)"
            ;;
        *) # falls here if os==windows OR any other unrecognised OS
            echo "1. Download Docker Desktop from"
            echo "  https://docs.docker.com/desktop/setup/install/windows-install/"
            echo "2. After installing, open PowerShell in this folder and run:"
            echo "  docker compose up"
            ;;
        esac
        exit 1
fi

if ! docker compose version >/dev/null 2>&1; then
    echo "Docker Compose is required, update docker desktop to a recent version"
    exit 1
fi

echo "Docker is ready, launching the app..."

# Default credentials are admin/admin, no .env file needed.
# Override via root .env file if desired (see .env.example).
docker compose up

echo ""
echo "=== TruckLoader is running ==="
echo "  Open http://localhost:3000 in your browser"
echo "  Log in with username: admin, password: admin"
echo ""
echo "To stop the app, press Ctrl+C"
