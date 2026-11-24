import {
  Account,
  BASE_FEE,
  Contract,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
} from "@stellar/stellar-sdk";

const SIMULATION_SOURCE =
  "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

function getStellarConfig() {
  const rpcUrl = process.env.NEXT_PUBLIC_STELLAR_RPC_URL;
  const networkPassphrase = process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE;
  const contractId = process.env.NEXT_PUBLIC_SUSUVAULT_CONTRACT_ID;

  if (!rpcUrl || !networkPassphrase || !contractId) {
    throw new Error(
      "Missing Stellar env vars. Check web/.env.local and restart npm run dev."
    );
  }

  return { rpcUrl, networkPassphrase, contractId };
}

export async function callHello(name: string): Promise<string[]> {
  const { rpcUrl, networkPassphrase, contractId } = getStellarConfig();
  const server = new rpc.Server(rpcUrl);
  const contract = new Contract(contractId);
  const sourceAccount = new Account(SIMULATION_SOURCE, "0");

  const tx = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase,
  })
    .addOperation(
      contract.call("hello", nativeToScVal(name, { type: "string" }))
    )
    .setTimeout(30)
    .build();

  const simulation = await server.simulateTransaction(tx);

  if (rpc.Api.isSimulationError(simulation)) {
    throw new Error(simulation.error || "Soroban simulation failed.");
  }

  if (!rpc.Api.isSimulationSuccess(simulation) || !simulation.result) {
    throw new Error("Contract call returned no result.");
  }

  return scValToNative(simulation.result.retval) as string[];
}
