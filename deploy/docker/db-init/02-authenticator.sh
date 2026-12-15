#!/bin/sh
# SynfraCore E1 — set the PostgREST login role's password from the env file.
# Runs once, on an empty data volume (postgres image init hook), after
# 01-supabase-compat.sql has created the role. The password is passed via
# the container environment, never written into a file in the repo.
set -eu
psql -v ON_ERROR_STOP=1 --username postgres --dbname "$POSTGRES_DB" \
  --set=pw="$AUTHENTICATOR_PASSWORD" <<'SQL'
ALTER ROLE authenticator WITH LOGIN PASSWORD :'pw';
SQL
