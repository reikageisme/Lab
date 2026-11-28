#!/bin/sh
# Deploy CTF Academy on CT103 (run as root inside the source folder, e.g. /root/ctf-academy).
#   sh scripts/deploy.sh                 # build + start on ports 2000 (lab.tanh.online) and 2020 (challenge.tanh.online)
#   sh scripts/deploy.sh --stop-old-lab  # also stop the old lab containers (keeps their volumes/images)
set -eu
cd "$(dirname "$0")/.."

if [ "${1:-}" = "--stop-old-lab" ]; then
    # Old platform used port 2020 (ctf-platform) and 2000 (admin dashboard). Stop only; nothing is deleted.
    for c in lab_ctf_platform lab_challenge_targets lab_dashboard; do
        if docker ps --format '{{.Names}}' | grep -qx "$c"; then echo "Stopping $c"; docker stop "$c" >/dev/null; docker update --restart=no "$c" >/dev/null; fi
    done
fi

for port in 2000 2020; do
    if docker ps --format '{{.Names}} {{.Ports}}' | grep -v '^ctf_academy ' | grep -q ":$port->"; then
        echo "Port $port is still used by another container. Re-run with --stop-old-lab or free the port." >&2
        exit 1
    fi
done

docker compose -p academy up -d --build
for i in 1 2 3 4 5 6 7 8 9 10; do
    if curl -fsS http://127.0.0.1:2000/healthz >/dev/null 2>&1 && curl -fsS http://127.0.0.1:2020/healthz >/dev/null 2>&1; then
        ip=$(hostname -I | awk '{print $1}')
        echo "CTF Academy is up: http://$ip:2000 and http://$ip:2020"
        exit 0
    fi
    sleep 2
done
echo "Health check failed" >&2
docker compose -p academy logs --tail=50
exit 1
