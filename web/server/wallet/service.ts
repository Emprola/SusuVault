import { Keypair, Horizon } from "@stellar/stellar-sdk";
import { prisma } from "@/server/db/prisma";
import { getServerConfig } from "@/server/env";
import { encryptWalletSecret, decryptWalletSecret } from "./crypto";
import { fetchUserOnChainTokenBalance } from "@/server/stellar/token";

const HORIZON_TESTNET_URL = "https://horizon-testnet.stellar.org";
const FRIENDBOT_TESTNET_URL = "https://friendbot.stellar.org";

export async function activateTestnetAccount(publicKey: string): Promise<boolean> {
  try {
    const res = await fetch(
      `${FRIENDBOT_TESTNET_URL}?addr=${encodeURIComponent(publicKey)}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      return true;
    }

    const text = await res.text();
    if (text.includes("createAccountAlreadyExist")) {
      return true;
    }

    console.warn("Friendbot activation response:", res.status, text);
    return false;
  } catch (error) {
    console.warn("Friendbot activation failed:", error);
    return false;
  }
}

export async function provisionUserWallet(userId: string) {
  const existing = await prisma.wallet.findUnique({
    where: { userId },
    select: {
      id: true,
      publicKey: true,
      network: true,
      activated: true,
    },
  });

  if (existing) {
    if (!existing.activated && getServerConfig().stellarNetwork === "testnet") {
      const activated = await activateTestnetAccount(existing.publicKey);
      if (activated) {
        return prisma.wallet.update({
          where: { id: existing.id },
          data: { activated: true },
          select: {
            id: true,
            publicKey: true,
            network: true,
            activated: true,
          },
        });
      }
    }
    return existing;
  }

  const keypair = Keypair.random();
  const publicKey = keypair.publicKey();
  const encrypted = encryptWalletSecret(keypair.secret());
  const { stellarNetwork } = getServerConfig();

  const activated =
    stellarNetwork === "testnet"
      ? await activateTestnetAccount(publicKey)
      : false;

  return prisma.wallet.create({
    data: {
      userId,
      publicKey,
      encryptedSecret: encrypted.encryptedSecret,
      iv: encrypted.iv,
      authTag: encrypted.authTag,
      network: stellarNetwork,
      activated,
    },
    select: {
      id: true,
      publicKey: true,
      network: true,
      activated: true,
    },
  });
}

export async function getUserKeypair(userId: string): Promise<Keypair> {
  const wallet = await prisma.wallet.findUnique({
    where: { userId },
    select: {
      encryptedSecret: true,
      iv: true,
      authTag: true,
    },
  });

  if (!wallet) {
    throw new Error("No custodial wallet found for user.");
  }

  const secret = decryptWalletSecret({
    encryptedSecret: wallet.encryptedSecret,
    iv: wallet.iv,
    authTag: wallet.authTag,
  });

  return Keypair.fromSecret(secret);
}

export async function fetchWalletOverview(userId: string) {
  const wallet = await provisionUserWallet(userId);
  const { demoNgnRate } = getServerConfig();

  let xlmBalance = "0";
  let isActivated = wallet.activated;

  try {
    const server = new Horizon.Server(HORIZON_TESTNET_URL);
    const account = await server.loadAccount(wallet.publicKey);
    const nativeEntry = account.balances.find((b) => b.asset_type === "native");
    xlmBalance = nativeEntry?.balance ?? "0";

    if (!isActivated) {
      isActivated = true;
      await prisma.wallet.update({
        where: { id: wallet.id },
        data: { activated: true },
      });
    }
  } catch (error) {
    const isNotFound =
      error instanceof Error &&
      "response" in error &&
      (error as { response?: { status?: number } }).response?.status === 404;

    if (!isNotFound) {
      console.warn("Horizon account lookup warning:", error);
    }
  }

  const [
    topups,
    contributions,
    payouts,
    withdrawals,
    onChainTokenStroops,
    recentTransactions,
  ] = await Promise.all([
    prisma.fundingRecord.aggregate({
      where: { userId, status: "CONFIRMED" },
      _sum: { amountNgn: true, tokenAmountStroops: true },
    }),
    prisma.transaction.aggregate({
      where: { userId, type: "CONTRIBUTION", status: "CONFIRMED" },
      _sum: { amountNgn: true, tokenAmountStroops: true },
    }),
    prisma.transaction.aggregate({
      where: { userId, type: "PAYOUT", status: "CONFIRMED" },
      _sum: { amountNgn: true, tokenAmountStroops: true },
    }),
    prisma.transaction.aggregate({
      where: { userId, type: "WITHDRAWAL", status: "CONFIRMED" },
      _sum: { amountNgn: true, tokenAmountStroops: true },
    }),
    fetchUserOnChainTokenBalance(wallet.publicKey),
    prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        type: true,
        amountNgn: true,
        tokenAmountStroops: true,
        txHash: true,
        status: true,
        note: true,
        createdAt: true,
      },
    }),
  ]);

  const totalTopupNgn = topups._sum.amountNgn ?? 0;
  const totalContributedNgn = contributions._sum.amountNgn ?? 0;
  const totalPayoutNgn = payouts._sum.amountNgn ?? 0;
  const totalWithdrawnNgn = withdrawals._sum.amountNgn ?? 0;
  const availableNgn = Math.max(
    0,
    totalTopupNgn + totalPayoutNgn - totalContributedNgn - totalWithdrawnNgn
  );

  return {
    id: wallet.id,
    publicKey: wallet.publicKey,
    network: wallet.network,
    activated: isActivated,
    xlmBalance,
    susuTokenStroops: onChainTokenStroops.toString(),
    availableNgn,
    totalContributedNgn,
    totalPayoutNgn,
    totalWithdrawnNgn,
    demoNgnRate,
    recentTransactions: recentTransactions.map((tx) => ({
      ...tx,
      tokenAmountStroops: tx.tokenAmountStroops.toString(),
    })),
  };
}