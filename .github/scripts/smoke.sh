#!/usr/bin/env bash
# Run the forum against real services: database, seed, production build, sign-in, API.
#
#   bash .github/scripts/smoke.sh     (from the repository; needs Docker and Node.js)
set -euo pipefail
cd "$(dirname "$0")/../.."

web_pid=
jar=$(mktemp)
finish() {
    rc=$?
    [ -n "$web_pid" ] && kill "$web_pid" 2>/dev/null
    [ "$rc" -ne 0 ] && [ -f web.log ] && tail -40 web.log
    docker compose down -v >/dev/null 2>&1 || true
    rm -f "$jar" web.log
    exit "$rc"
}
trap finish EXIT

[ -f packages/db/.env ] || cp packages/db/.env.example packages/db/.env
[ -f apps/web/.env.local ] || cp apps/web/.env.example apps/web/.env.local

docker compose up -d --wait
npm ci --no-audit --no-fund
npm run db:push
npm run db:seed
npm run build -- --filter=@techforum/web
(cd apps/web && exec npx next start -p 3000) > web.log 2>&1 &
web_pid=$!

for _ in $(seq 1 60); do
    curl -fsS -m 5 -o /dev/null http://localhost:3000 2>/dev/null && break
    sleep 2
done
base=http://localhost:3000

echo "--- public API"
curl -fsS "$base/api/trpc/category.getAll" | grep -q '"gaming"'
echo "categories ok"

echo "--- signed out, protected API"
curl -sS "$base/api/trpc/user.me" | grep -q UNAUTHORIZED
echo "rejected ok"

echo "--- sign in as the seeded demo user"
csrf=$(curl -fsS -c "$jar" -b "$jar" "$base/api/auth/csrf" | sed -E 's/.*"csrfToken":"([^"]+)".*/\1/')
curl -fsS -o /dev/null -c "$jar" -b "$jar" "$base/api/auth/callback/credentials" \
    --data-urlencode "csrfToken=$csrf" --data-urlencode 'email=demo@techforum.dev' \
    --data-urlencode 'password=techforum-demo' --data-urlencode 'json=true'
curl -fsS -b "$jar" "$base/api/auth/session" | grep -q 'demo@techforum.dev'
echo "session ok"

echo "--- signed in, protected API"
curl -fsS -b "$jar" "$base/api/trpc/user.me" | grep -q '"demo"'
echo "user.me ok"
