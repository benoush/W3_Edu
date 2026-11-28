#!/usr/bin/env bash
# Déploie le programme des certificats sur Devnet.
# N'utilise pas le portefeuille configuré pour le mainnet.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
URL="${1:-https://api.devnet.solana.com}"
PROGRAM_KEYPAIR="$ROOT/programs/w3-cert/w3_cert-keypair.json"
DEPLOYER="$ROOT/programs/w3-cert/devnet-deployer.json"
SO="$ROOT/programs/w3-cert/target/deploy/w3_cert.so"

case "$URL" in
  *mainnet*)
    echo "Refus : ce script ne déploie pas sur le mainnet."
    exit 1
    ;;
esac

if [[ ! -f "$PROGRAM_KEYPAIR" ]]; then
  echo "Clé du programme absente : $PROGRAM_KEYPAIR"
  exit 1
fi

if [[ ! -f "$DEPLOYER" ]]; then
  solana-keygen new --no-bip39-passphrase --force -o "$DEPLOYER" >/dev/null
fi

DEPLOYER_PUBKEY="$(solana-keygen pubkey "$DEPLOYER")"
echo "Portefeuille Devnet : $DEPLOYER_PUBKEY"
BALANCE="$(solana balance "$DEPLOYER" --url "$URL" | awk '{print $1}')"
if [[ "$BALANCE" == "0" ]]; then
  echo "Demande de SOL Devnet…"
  if ! solana airdrop 2 "$DEPLOYER_PUBKEY" --url "$URL"; then
    echo
    echo "Le faucet Devnet a refusé. Envoie environ 2 SOL depuis ton wallet Devnet vers :"
    echo "$DEPLOYER_PUBKEY"
    echo "Puis relance : npm run cert:deploy"
    exit 1
  fi
fi

if [[ ! -f "$SO" ]]; then
  cargo-build-sbf --tools-version v1.58 --manifest-path "$ROOT/programs/w3-cert/Cargo.toml" --sbf-out-dir "$ROOT/programs/w3-cert/target/deploy"
fi

solana program deploy "$SO" \
  --program-id "$PROGRAM_KEYPAIR" \
  --keypair "$DEPLOYER" \
  --url "$URL"

echo "Programme : $(solana-keygen pubkey "$PROGRAM_KEYPAIR")"
