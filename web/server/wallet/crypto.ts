import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { getServerConfig } from "@/server/env";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;

function getEncryptionKey(): Buffer {
  const { walletEncryptionKey } = getServerConfig();
  if (!walletEncryptionKey || !/^[0-9a-fA-F]{64}$/.test(walletEncryptionKey)) {
    throw new Error(
      "WALLET_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)."
    );
  }
  return Buffer.from(walletEncryptionKey, "hex");
}

export interface EncryptedSecret {
  encryptedSecret: string;
  iv: string;
  authTag: string;
}

export function encryptWalletSecret(secretKey: string): EncryptedSecret {
  const key = getEncryptionKey();
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(secretKey, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return {
    encryptedSecret: encrypted.toString("hex"),
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
}

export function decryptWalletSecret(payload: EncryptedSecret): string {
  const key = getEncryptionKey();
  const decipher = createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(payload.iv, "hex")
  );
  decipher.setAuthTag(Buffer.from(payload.authTag, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payload.encryptedSecret, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}