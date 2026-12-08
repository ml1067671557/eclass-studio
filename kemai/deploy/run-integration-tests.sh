#!/usr/bin/env bash
# Run Testcontainers integration test on a host/CI agent with Docker.
set -euo pipefail
cd "$(dirname "$0")/../server"
docker run --rm \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v "$PWD":/workspace \
  -w /workspace \
  maven:3.9-eclipse-temurin-17 \
  mvn -B -ntp -Dtest=AccountApiIntegrationTest test
