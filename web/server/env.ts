function optionalEnv(name: string, fallback = ""): string {
  return process.env[name]?.trim() || fallback;
}

export function getServerConfig() {
  return {
    nodeEnv: optionalEnv("NODE_ENV", "development"),
    stellarNetwork: optionalEnv("STELLAR_NETWORK", "testnet"),
    stellarRpcUrl: optionalEnv(
      "STELLAR_RPC_URL",
      optionalEnv("NEXT_PUBLIC_STELLAR_RPC_URL", "https://soroban-testnet.stellar.org")
    ),
    networkPassphrase: optionalEnv(
      "STELLAR_NETWORK_PASSPHRASE",
      optionalEnv("NEXT_PUBLIC_NETWORK_PASSPHRASE", "Test SDF Network ; September 2015")
    ),
    susuvaultContractId: optionalEnv(
      "SUSUVAULT_CONTRACT_ID",
      optionalEnv("NEXT_PUBLIC_SUSUVAULT_CONTRACT_ID")
    ),
    tokenContractId: optionalEnv(
      "TOKEN_CONTRACT_ID",
      optionalEnv("NEXT_PUBLIC_TOKEN_CONTRACT_ID")
    ),
    demoNgnRate: Number(optionalEnv("DEMO_NGN_RATE", optionalEnv("NEXT_PUBLIC_DEMO_NGN_RATE", "1500"))),
    databaseUrl: optionalEnv("DATABASE_URL"),
    databaseUrlUnpooled: optionalEnv("DATABASE_URL_UNPOOLED"),
    authSecret: optionalEnv("AUTH_SECRET"),
    stellarSponsorSecretKey: optionalEnv("STELLAR_SPONSOR_SECRET_KEY"),
    walletEncryptionKey: optionalEnv("WALLET_ENCRYPTION_KEY"),
  };
}