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

export interface OnChainCircleInfo {
  id: bigint;
  creator: string;
  token: string;
  contribution_amount: bigint;
  max_members: number;
  member_count: number;
  join_deadline: bigint;
  round_duration: bigint;
  current_round: number;
  round_deadline: bigint;
  grace_period: bigint;
  pot_amount: bigint;
  status: string | { tag: string };
  order_locked: boolean;
}

export interface OnChainMemberInfo {
  address: string;
  payout_position: number;
  confirmed_order: boolean;
  contributed_current_round: boolean;
  holdback_amount: bigint;
  debt: bigint;
  reliability_score: number;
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

async function simulateReadOnlyCall<T>(
  operation: ReturnType<Contract["call"]>
): Promise<T | null> {
  const sorobanServer = new rpc.Server(SOROBAN_RPC_TESTNET_URL);
  const networkPassphrase = getNetworkPassphrase();
  const sponsorKeypair = getSponsorKeypair();

  try {
    const sponsorAccount = await sorobanServer.getAccount(
      sponsorKeypair.publicKey()
    );
    const tx = new TransactionBuilder(sponsorAccount, {
      fee: "100",
      networkPassphrase,
    })
      .addOperation(operation)
      .setTimeout(30)
      .build();

    const sim = await sorobanServer.simulateTransaction(tx);
    if (!rpc.Api.isSimulationSuccess(sim) || !sim.result) {
      return null;
    }
    return scValToNative(sim.result.retval) as T;
  } catch {
    return null;
  }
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

export async function getCircleOnChain(
  onChainCircleId: bigint
): Promise<OnChainCircleInfo | null> {
  const { susuvaultContract } = getContracts();
  const operation = susuvaultContract.call(
    "get_circle",
    nativeToScVal(onChainCircleId, { type: "u64" })
  );
  return simulateReadOnlyCall<OnChainCircleInfo>(operation);
}

export async function getMemberOnChain(
  onChainCircleId: bigint,
  memberPublicKey: string
): Promise<OnChainMemberInfo | null> {
  const { susuvaultContract } = getContracts();
  const operation = susuvaultContract.call(
    "get_member",
    nativeToScVal(onChainCircleId, { type: "u64" }),
    new Address(memberPublicKey).toScVal()
  );
  return simulateReadOnlyCall<OnChainMemberInfo>(operation);
}

export async function contributeOnChain(params: {
  memberUserId: string;
  memberPublicKey: string;
  onChainCircleId: bigint;
}): Promise<{ roundCompletedAndPaidOut: boolean; txHash: string }> {
  const { susuvaultContract } = getContracts();

  const operation = susuvaultContract.call(
    "contribute",
    nativeToScVal(params.onChainCircleId, { type: "u64" }),
    new Address(params.memberPublicKey).toScVal()
  );

  const { txHash, result } = await submitSponsoredContractCall<boolean>({
    userId: params.memberUserId,
    userPublicKey: params.memberPublicKey,
    operation,
  });

  return {
    roundCompletedAndPaidOut: Boolean(result),
    txHash,
  };
}

export async function confirmOrderOnChain(params: {
  memberUserId: string;
  memberPublicKey: string;
  onChainCircleId: bigint;
}): Promise<{ orderLocked: boolean; txHash: string }> {
  const { susuvaultContract } = getContracts();

  const operation = susuvaultContract.call(
    "confirm_order",
    nativeToScVal(params.onChainCircleId, { type: "u64" }),
    new Address(params.memberPublicKey).toScVal()
  );

  const { txHash, result } = await submitSponsoredContractCall<boolean>({
    userId: params.memberUserId,
    userPublicKey: params.memberPublicKey,
    operation,
  });

  return {
    orderLocked: Boolean(result),
    txHash,
  };
}