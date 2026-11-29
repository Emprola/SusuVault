import {
  Address,
  Contract,
  FeeBumpTransaction,
  Keypair,
  Networks,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
} from "@stellar/stellar-sdk";
import { getServerConfig } from "@/server/env";
import { getUserKeypair } from "@/server/wallet/service";

const SOROBAN_RPC_TESTNET_URL = "https://soroban-testnet.stellar.org";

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

function getContracts() {
  const { susuvaultContractId, tokenContractId } = getServerConfig();
  if (!susuvaultContractId) {
    throw new Error("SUSUVAULT_CONTRACT_ID is not configured.");
  }
  if (!tokenContractId) {
    throw new Error("TOKEN_CONTRACT_ID is not configured.");
  }
  return {
    susuvaultContract: new Contract(susuvaultContractId),
    susuvaultContractId,
    tokenContractId,
  };
}

async function submitSponsoredContractCall<T>(params: {
  userId: string;
  userPublicKey: string;
  operation: ReturnType<Contract["call"]>;
}): Promise<{ txHash: string; result: T }> {
  const sorobanServer = new rpc.Server(SOROBAN_RPC_TESTNET_URL);
  const networkPassphrase = getNetworkPassphrase();
  const sponsorKeypair = getSponsorKeypair();
  const userKeypair = await getUserKeypair(params.userId);

  const userAccount = await sorobanServer.getAccount(params.userPublicKey);

  const rawInnerTx = new TransactionBuilder(userAccount, {
    fee: "100",
    networkPassphrase,
  })
    .addOperation(params.operation)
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
      `Soroban transaction rejected: ${JSON.stringify(sendResponse.errorResult)}`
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
      `Soroban transaction failed (status: ${getResponse.status}).`
    );
  }

  const returnVal = getResponse.returnValue
    ? (scValToNative(getResponse.returnValue) as T)
    : (undefined as T);

  return {
    txHash: sendResponse.hash,
    result: returnVal,
  };
}

export async function createCircleOnChain(params: {
  creatorUserId: string;
  creatorPublicKey: string;
  contributionStroops: bigint;
  maxMembers: number;
  joinDeadlineUnix: number;
  roundDurationSeconds: number;
}): Promise<{ onChainCircleId: bigint; txHash: string }> {
  const { susuvaultContract, tokenContractId } = getContracts();

  const operation = susuvaultContract.call(
    "create_circle",
    new Address(params.creatorPublicKey).toScVal(),
    new Address(tokenContractId).toScVal(),
    nativeToScVal(params.contributionStroops, { type: "i128" }),
    nativeToScVal(params.maxMembers, { type: "u32" }),
    nativeToScVal(BigInt(params.joinDeadlineUnix), { type: "u64" }),
    nativeToScVal(BigInt(params.roundDurationSeconds), { type: "u64" })
  );

  const { txHash, result } = await submitSponsoredContractCall<bigint | number>({
    userId: params.creatorUserId,
    userPublicKey: params.creatorPublicKey,
    operation,
  });

  return {
    onChainCircleId: BigInt(result),
    txHash,
  };
}

export async function joinCircleOnChain(params: {
  memberUserId: string;
  memberPublicKey: string;
  onChainCircleId: bigint;
}): Promise<{ activated: boolean; txHash: string }> {
  const { susuvaultContract } = getContracts();

  const operation = susuvaultContract.call(
    "join_circle",
    nativeToScVal(params.onChainCircleId, { type: "u64" }),
    new Address(params.memberPublicKey).toScVal()
  );

  const { txHash, result } = await submitSponsoredContractCall<boolean>({
    userId: params.memberUserId,
    userPublicKey: params.memberPublicKey,
    operation,
  });

  return {
    activated: Boolean(result),
    txHash,
  };
}