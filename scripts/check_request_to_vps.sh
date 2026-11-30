
#!/usr/bin/env bash

# Usage: bash test_from_outside.sh <ip-hoặc-domain> <port>

HOST="${1:-}"
PORT="${2:-}"

echo "=========================================="
echo "       VPS CONNECTION DIAGNOSTIC"
echo "=========================================="
echo "Host cần kiểm tra : ${HOST:-NOT PROVIDED}"
echo "Port cần kiểm tra : ${PORT:-NOT PROVIDED}"
echo "Thời gian          : $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================="

# Validate input
if [[ -z "$HOST" || -z "$PORT" ]]; then
    echo "[ERROR] Không thể thực hiện kiểm tra!"

    [[ -z "$HOST" ]] && echo "[ERROR] Thiếu IP hoặc domain."
    [[ -z "$PORT" ]] && echo "[ERROR] Thiếu port."

    echo
    echo "Usage: bash $0 <ip-hoặc-domain> <port>"
    echo "Example: bash $0 103.245.237.2 8888"

    exit 1
fi

# Validate port
if ! [[ "$PORT" =~ ^[0-9]+$ ]] || (( PORT < 1 || PORT > 65535 )); then
    echo "[ERROR] Port không hợp lệ: $PORT (phải từ 1 đến 65535)"
    exit 1
fi

echo
echo "== 1. TCP CONNECT: $HOST:$PORT =="

if nc -vz -w 5 "$HOST" "$PORT" 2>&1; then
    echo "[SUCCESS] TCP connection thành công."
else
    echo "[FAILED] Không thể kết nối TCP tới $HOST:$PORT."
fi

echo
echo "== 2. NETWORK ROUTE =="

if command -v mtr >/dev/null 2>&1; then
    mtr -rwc 10 "$HOST"
elif command -v traceroute >/dev/null 2>&1; then
    traceroute -m 20 "$HOST"
else
    echo "[SKIPPED] Không tìm thấy mtr hoặc traceroute."
fi

echo
echo "== 3. HTTP/HTTPS CHECK =="

if command -v curl >/dev/null 2>&1; then
    curl -sk -o /dev/null --max-time 10 \
        -w 'HTTP %{http_code} | TCP %{time_connect}s | TLS %{time_appconnect}s\n' \
        "https://$HOST:$PORT" \
        || echo "[FAILED] HTTPS check không thành công."

    echo
    echo "Thử HTTP:"
    curl -s -o /dev/null --max-time 10 \
        -w 'HTTP %{http_code} | TCP %{time_connect}s\n' \
        "http://$HOST:$PORT" \
        || echo "[FAILED] HTTP check không thành công."
else
    echo "[SKIPPED] Không tìm thấy curl."
fi

echo
echo "=========================================="
echo "       DIAGNOSTIC COMPLETED"
echo "Host : $HOST"
echo "Port : $PORT"
echo "=========================================="
