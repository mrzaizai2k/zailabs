# Gateway: the only container cloudflared talks to. Routes by Host header.
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY snippets/ /etc/nginx/snippets/
# *.conf.template files are rendered with envsubst at startup (e.g. ${DOMAIN})
# into /tmp/sites/, which works with a read-only root filesystem (tmpfs /tmp).
COPY templates/ /etc/nginx/templates/
ENV NGINX_ENVSUBST_OUTPUT_DIR=/tmp
# Only substitute our own variables; nginx's $host, $upstream… stay untouched.
ENV NGINX_ENVSUBST_FILTER=^DOMAIN$
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8081/healthz || exit 1
