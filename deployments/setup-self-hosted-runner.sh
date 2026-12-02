#!/usr/bin/env bash
# ==============================================================================
# Setup GitHub Actions Self-Hosted Runner on Debian Server (192.168.3.168)
# Repository: https://github.com/bwpnora/BWP-Notebook-v2
# ==============================================================================

set -euo pipefail

if [ -z "${1:-}" ]; then
  echo "Usage: $0 <GITHUB_RUNNER_REGISTRATION_TOKEN>"
  echo "Get token from: https://github.com/bwpnora/BWP-Notebook-v2/settings/actions/runners/new?arch=x64&os=linux"
  exit 1
fi

if [ "$(id -u)" -eq 0 ]; then
  echo "ERROR: Run this script as a non-root user with sudo/docker access (e.g. bwp), not root."
  exit 1
fi

TOKEN="$1"
RUNNER_DIR="$HOME/actions-runner"
REPO_URL="https://github.com/bwpnora/BWP-Notebook-v2"
RUNNER_NAME="$(hostname)-${USER}"

echo "=== 1. Checking prerequisites ==="
sudo usermod -aG docker "$USER" || true
if command -v apt-get >/dev/null 2>&1; then
  # Ensure .NET / libicu runtime deps exist (Debian 13 ships libicu76 which actions/runner's installdependencies.sh misses)
  sudo apt-get update -qq
  sudo apt-get install -y -qq curl jq libicu-dev libkrb5-3 zlib1g libssl3 >/dev/null
fi
mkdir -p "$RUNNER_DIR"
cd "$RUNNER_DIR"

echo "=== 2. Resolving latest GitHub Actions Runner release ==="
RUNNER_VERSION="$(curl -sf https://api.github.com/repos/actions/runner/releases/latest | grep -oP '"tag_name":\s*"v\K[^"]+' || true)"
if [ -z "$RUNNER_VERSION" ]; then
  RUNNER_VERSION="2.338.2"
fi
echo "Using actions/runner v${RUNNER_VERSION}"

TARBALL="actions-runner-linux-x64-${RUNNER_VERSION}.tar.gz"
if [ ! -f "$TARBALL" ]; then
  curl -sfL -o "$TARBALL" "https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/${TARBALL}"
fi

echo "=== 3. Extracting runner package ==="
tar xzf "./${TARBALL}"

echo "=== 4. Configuring runner (${RUNNER_NAME}) ==="
./config.sh --url "$REPO_URL" --token "$TOKEN" --name "$RUNNER_NAME" --labels self-hosted,linux,x64 --unattended --replace

echo "=== 5. Installing and starting systemd service ==="
sudo ./svc.sh uninstall || true
sudo ./svc.sh install "$USER"
sudo ./svc.sh start
sudo ./svc.sh status

echo "=== SUCCESS: GitHub Actions Runner (${RUNNER_NAME}) is installed, running and listening for jobs! ==="
