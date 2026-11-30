import {
  Asset,
  Contract,
  FeeBumpTransaction,
  Horizon,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
  Address,
  nativeToScVal,
  scValToNative,
  rpc,
} from "@stellar/stellar-sdk";
import { getServerConfig } from "@/server/env";
import { getUserKeypair } from "@/server/wallet/service";

const HORIZON_TESTNET_URL = "https://horizon-testnet.stellar.org";
const SOROBAN_RPC_TESTNET_URL = "https://soroban-testnet.stellar.org";
const STROOPS_PER_TOKEN = 10_000_000;

export function ngnToTokenStroops(amountNgn: number, exchangeRate: number): bigint {
  return BigInt(Math.round((amountNgn / exchangeRate) * STROOPS_PER_TOKEN));
}

function getSponsorKeypair(): Keypair {
  const { stellarSponsorSecretKey } = getServerConfig();
  if (!stellarSponsorSecretKey) {
    throw new Error("STELLAR_SPONSOR_SECRET_KEY is not configured.");
  }
  return Keypair.fromSecret(stellarSponsorSecretKey);
}

function getNetworkPassphrase(): string {
  return getServerConfig().stellarNetwork === "mainnet"
    ? Networks.PUBLIC
    : Networks.TESTNET;
}

async function ensureSusuTrustline(
  userId: string,
  userPublicKey: string,
  sponsorKeypair: Keypair
): Promise<void> {
  const horizon = new Horizon.Server(HORIZON_TESTNET_URL);
  const asset = new Asset("SUSU", sponsorKeypair.publicKey());

  const account = await horizon.loadAccount(userPublicKey);
  const hasTrustline = account.balances.some(
    (b) =>
      (b.asset_type === "credit_alphanum4" ||
        b.asset_type === "credit_alphanum12") &&
      b.asset_code === "SUSU" &&
      b.asset_issuer === sponsorKeypair.publicKey()
  );

  if (hasTrustline) {
    return;
  }

  const userKeypair = await getUserKeypair(userId);
  const networkPassphrase = getNetworkPassphrase();

  const innerTx = new TransactionBuilder(account, {
    fee: "100",
    networkPassphrase,
  })
    .addOperation(
      Operation.changeTrust({
        asset,
      })
    )
    .setTimeout(60)
    .build();

  innerTx.sign(userKeypair);

  const feeBumpTx: FeeBumpTransaction = TransactionBuilder.buildFeeBumpTransaction(
    sponsorKeypair,
    "1000",
    innerTx,
    networkPassphrase
  );
  feeBumpTx.sign(sponsorKeypair);

  await horizon.submitTransaction(feeBumpTx);
}

export async function mintSusuTokensToUser(params: {
  userId: string;
  userPublicKey: string;
  amountStroops: bigint;
}): Promise<{ txHash: string }> {
  const { tokenContractId } = getServerConfig();
  if (!tokenContractId) {
    throw new Error("TOKEN_CONTRACT_ID is not configured.");
  }

  const sponsorKeypair = getSponsorKeypair();
  await ensureSusuTrustline(
    params.userId,
    params.userPublicKey,
    sponsorKeypair
  );

  const sorobanServer = new rpc.Server(SOROBAN_RPC_TESTNET_URL);
  const networkPassphrase = getNetworkPassphrase();
  const sponsorAccount = await sorobanServer.getAccount(
    sponsorKeypair.publicKey()
  );

  const tokenContract = new Contract(tokenContractId);
  const rawTx = new TransactionBuilder(sponsorAccount, {
    fee: "10000",
    networkPassphrase,
  })
    .addOperation(
      tokenContract.call(
        "mint",
        new Address(params.userPublicKey).toScVal(),
        nativeToScVal(params.amountStroops, { type: "i128" })
      )
    )
    .setTimeout(60)
    .build();

  const preparedTx = await sorobanServer.prepareTransaction(rawTx);
  preparedTx.sign(sponsorKeypair);

  const sendResponse = await sorobanServer.sendTransaction(preparedTx);
  if (sendResponse.status === "ERROR") {
    throw new Error(
      `Soroban token mint rejected: ${JSON.stringify(sendResponse.errorResult)}`
    );
  }

  let getResponse = await sorobanServer.getTransaction(sendResponse.hash);
  let attempts = 0;
  while (getResponse.status === "NOT_FOUND" && attempts < 15) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    getResponse = await sorobanServer.getTransaction(sendResponse.hash);
    attempts += 1;
  }

  if (getResponse.status !== "SUCCESS") {
    throw new Error(
      `Soroban token mint did not confirm (status: ${getResponse.status}).`
    );
  }

  return { txHash: sendResponse.hash };
}

export async function reclaimSusuTokensFromUser(params: {
  userId: string;
  userPublicKey: string;
  amountStroops: bigint;
}): Promise<{ txHash: string }> {
  const { tokenContractId } = getServerConfig();
  if (!tokenContractId) {
    throw new Error("TOKEN_CONTRACT_ID is not configured.");
  }

  const sponsorKeypair = getSponsorKeypair();
  const userKeypair = await getUserKeypair(params.userId);
  const sorobanServer = new rpc.Server(SOROBAN_RPC_TESTNET_URL);
  const networkPassphrase = getNetworkPassphrase();
  const userAccount = await sorobanServer.getAccount(params.userPublicKey);

  const tokenContract = new Contract(tokenContractId);
  const rawInnerTx = new TransactionBuilder(userAccount, {
    fee: "100",
    networkPassphrase,
  })
    .addOperation(
      tokenContract.call(
        "transfer",
        new Address(params.userPublicKey).toScVal(),
        new Address(sponsorKeypair.publicKey()).toScVal(),
        nativeToScVal(params.amountStroops, { type: "i128" })
      )
    )
    .setTimeout(60)
    .build();

  const preparedInnerTx = await sorobanServer.prepareTransaction(rawInnerTx);
  preparedInnerTx.sign(userKeypair);

  const feeBumpTx: FeeBumpTransaction =
    TransactionBuilder.buildFeeBumpTransaction(
      sponsorKeypair,
      "20000",
      preparedInnerTx,
      networkPassphrase
    );
  feeBumpTx.sign(sponsorKeypair);

  const sendResponse = await sorobanServer.sendTransaction(feeBumpTx);
  if (sendResponse.status === "ERROR") {
    throw new Error(
      `Soroban withdrawal transfer rejected: ${JSON.stringify(sendResponse.errorResult)}`
    );
  }

  let getResponse = await sorobanServer.getTransaction(sendResponse.hash);
  let attempts = 0;
  while (getResponse.status === "NOT_FOUND" && attempts < 20) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    getResponse = await sorobanServer.getTransaction(sendResponse.hash);
    attempts += 1;
  }

  if (getResponse.status !== "SUCCESS") {
    throw new Error(
      `Soroban withdrawal transfer did not confirm (status: ${getResponse.status}).`
    );
  }

  return { txHash: sendResponse.hash };
}

export async function fetchUserOnChainTokenBalance(
  userPublicKey: string
): Promise<bigint> {
  const { tokenContractId } = getServerConfig();
  if (!tokenContractId) {
    return BigInt(0);
  }

  try {
    const sorobanServer = new rpc.Server(SOROBAN_RPC_TESTNET_URL);
    const sponsorKeypair = getSponsorKeypair();
    const sourceAccount = await sorobanServer.getAccount(
      sponsorKeypair.publicKey()
    );
    const tokenContract = new Contract(tokenContractId);

    const simTx = new TransactionBuilder(sourceAccount, {
      fee: "100",
      networkPassphrase: getNetworkPassphrase(),
    })
      .addOperation(
        tokenContract.call(
          "balance",
          new Address(userPublicKey).toScVal()
        )
      )
      .setTimeout(30)
      .build();

    const simResult = await sorobanServer.simulateTransaction(simTx);
    if (rpc.Api.isSimulationSuccess(simResult) && simResult.result) {
      const value = scValToNative(simResult.result.retval);
      return BigInt(value);
    }
  } catch(error) {
    console.warn("On-chain token balance query failed,defaulting to 0:",error);
  }

  return BigInt(0);
}