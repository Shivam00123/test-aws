FROM alpine:3.23

RUN apk add --no-cache \
    nginx \
    nginx-mod-http-brotli \
    nginx-mod-http-zstd

COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]