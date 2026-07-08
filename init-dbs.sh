#!/bin/bash
set -e
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE DATABASE scheduler;
    CREATE DATABASE "user";
EOSQL

# This file has been written in full by agentic Big Pickle stealth model
# OpenCode. (2026). Big Pickle (opencode/big-pickle) [Large language model]. https://opencode.ai
