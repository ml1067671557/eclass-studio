FROM scratch
COPY minio /minio
EXPOSE 9000 9001
ENTRYPOINT ["/minio", "server", "/data", "--console-address", ":9001"]
