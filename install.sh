# Install script - checks prerequisites,
# installs dependencies, checks for .env and creates it
# creates a db, runs migrations + seeds
# builds backend and frontend

#!/usr/bin/env bash
set -e

echo "=== TruckLoader Installer ==="

# Detect the OS

# Prerequisites
command -v node >/dev/null 2>& || 
