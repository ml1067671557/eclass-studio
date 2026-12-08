#!/usr/bin/env bash
set -euo pipefail

GO_VERSION="1.24.8"
MINIO_VERSION="RELEASE.2025-10-15T17-29-55Z"
GO_TARBALL="go${GO_VERSION}.linux-amd64.tar.gz"
SRC_DIR="/tmp/minio-src-${MINIO_VERSION}"

if [ ! -x /usr/local/go/bin/go ]; then
  echo "[1/4] download Go ${GO_VERSION}"
  curl --fail --location --retry 3 "https://go.dev/dl/${GO_TARBALL}" -o "/tmp/${GO_TARBALL}"
  tar -C /usr/local -xzf "/tmp/${GO_TARBALL}"
fi

export PATH="/usr/local/go/bin:${PATH}"
export GOPROXY="https://goproxy.cn,direct"
export CGO_ENABLED=0
export GOMAXPROCS=1
export GOGC=30
export GOMEMLIMIT=850MiB

echo "[2/4] download MinIO ${MINIO_VERSION}"
rm -rf "${SRC_DIR}"
mkdir -p "${SRC_DIR}"
curl --fail --location --retry 3 "https://github.com/minio/minio/archive/refs/tags/${MINIO_VERSION}.tar.gz" \
  -o "/tmp/minio-${MINIO_VERSION}.tar.gz"
tar -C "${SRC_DIR}" --strip-components=1 -xzf "/tmp/minio-${MINIO_VERSION}.tar.gz"

echo "[3/4] build minio"
cd "${SRC_DIR}"
go build -p 1 -trimpath -buildvcs=false -ldflags "-s -w" -o /opt/kemai/minio .

echo "[4/4] verify"
/opt/kemai/minio --version
ls -lh /opt/kemai/minio
