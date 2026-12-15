#!/usr/bin/env bash
# Prepara un servidor EC2 nuevo con Ubuntu 24.04 (Fase 8). Córrelo UNA vez, conectado por SSH:
#
#   ssh -i tu-llave.pem ubuntu@IP_DEL_SERVIDOR
#   curl -fsSL https://raw.githubusercontent.com/TU_USUARIO/rutalocal/main/scripts/setup-ec2.sh | bash
set -euo pipefail

echo "▶ Actualizando paquetes..."
sudo apt-get update -y && sudo apt-get upgrade -y

echo "▶ Instalando Docker, Git y AWS CLI..."
sudo apt-get install -y ca-certificates curl git unzip
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"      # para usar docker sin sudo (requiere volver a entrar por SSH)
curl -fsSL "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o /tmp/awscli.zip
unzip -q /tmp/awscli.zip -d /tmp && sudo /tmp/aws/install

echo "▶ Memoria swap de 1 GB (las instancias pequeñas se quedan sin RAM al compilar)..."
if [ ! -f /swapfile ]; then
  sudo fallocate -l 1G /swapfile && sudo chmod 600 /swapfile
  sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo "▶ Clonando el proyecto..."
REPO="${REPO:-https://github.com/TU_USUARIO/rutalocal.git}"
[ -d ~/rutalocal ] || git clone "$REPO" ~/rutalocal

cat <<'MENSAJE'

✔ Listo. Siguientes pasos:
  1. Sal y vuelve a entrar por SSH (para que aplique el grupo docker)
  2. cd ~/rutalocal && cp .env.example .env && nano .env   (pon NODE_ENV=production, DOMINIO, secretos...)
  3. ./scripts/deploy.sh
  4. crontab -e   (copia lo de scripts/crontab.example)
MENSAJE
