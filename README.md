# SusuVault

Ajo/Esusu/Susu savings circles on Stellar. Soroban smart contracts hold and pay out the pot, so no treasurer ever touches the group's money.

Built for the Stellar Nigeria buildathon.

## The problem

Rotational savings groups run on trust. A treasurer can misuse the pot or disappear, and a member who has already collected can stop paying.

## The solution

A smart contract holds the money and pays the pot to each member in turn. Payment history is visible to everyone in the circle. SusuVault removes treasurer fraud and caps default losses. It cannot force a member to pay.

## Project structure

| Folder       | Owner     | Contains                                |
| ------------ | --------- | --------------------------------------- |
| `contracts/` | Prosper   | Soroban smart contract (Rust) and tests |
| `web/`       | Adejumoke | Next.js frontend                        |
| `docs/`      | TM        | Pitch deck, roadmap, designs, plan      |
| `scripts/`   | Prosper   | Deploy and demo scripts                 |

## Tech

Rust, Soroban, Stellar testnet, Next.js, TypeScript, Freighter wallet.

## Team workflow

- Never push straight to `main`. Work on a branch and open a pull request.
- Each task is a GitHub Issue. Link your PR with `Closes #<issue number>`.
- Never commit secrets. Copy `.env.example` to `.env` for local values.

## Getting started

Setup instructions will be added as the contract and app take shape.

## Deploying to testnet

Testnet only. Run these from the `contracts/` folder.

**1. Create and fund an identity.** The CLI stores the secret key on your machine. Never copy it into the repo.

```powershell
stellar keys generate prosper --network testnet --fund
stellar keys address prosper
```

**2. Build the contract to WebAssembly.**

```powershell
stellar contract build
```

**3. Deploy it.** The last line printed is the contract ID.

```powershell
stellar contract deploy --wasm target\wasm32v1-none\release\susuvault.wasm --source-account prosper --network testnet --alias susuvault
```

**4. Call a function to check it works.**

```powershell
stellar contract invoke --id susuvault --source-account prosper --network testnet -- hello --to Dev
```

Expected output: `["Hello","Dev"]`

**Notes**

- Every deploy creates a new contract ID. Update `SUSUVAULT_CONTRACT_ID` in your `.env` after redeploying.
- If a command fails with `Request timeout`, the testnet server is slow. Run the same command again.
- Never run `stellar keys show`, because it prints the secret key.
