# SusuVault

**Save Together. Grow Together.** Ajo, Esusu, and Susu savings circles with contribution and payout rules enforced by Soroban smart contracts on Stellar.

## Submission & Live Deployment Links

| Resource                             | Link / ID                                                                                                                                                                                                                                                                                |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Live Web App                         | [https://susuvault-ng.vercel.app/](https://susuvault-ng.vercel.app/)                                                                                                                                                                                                                     |
| SusuVault Soroban Contract (Testnet) | `CC23SWQJ5DXGFRXYGBYCVOTTQXABZVRSNY4KDQEL7FBZ33JHQUGVGYHL`                                                                                                                                                                                                                               |
| SusuVault Contract Explorer          | [https://stellar.expert/explorer/testnet/contract/CC23SWQJ5DXGFRXYGBYCVOTTQXABZVRSNY4KDQEL7FBZ33JHQUGVGYHL](https://stellar.expert/explorer/testnet/contract/CC23SWQJ5DXGFRXYGBYCVOTTQXABZVRSNY4KDQEL7FBZ33JHQUGVGYHL)                                                                   |
| SUSU Token Contract / SAC (Testnet)  | `CAAB7RXOAXRQMWPBXUFF76RD4YZ337M3ORJJ2IZURPF43PSSOB7QUK7I`                                                                                                                                                                                                                               |
| SUSU Token Explorer                  | [https://stellar.expert/explorer/testnet/contract/CAAB7RXOAXRQMWPBXUFF76RD4YZ337M3ORJJ2IZURPF43PSSOB7QUK7I](https://stellar.expert/explorer/testnet/contract/CAAB7RXOAXRQMWPBXUFF76RD4YZ337M3ORJJ2IZURPF43PSSOB7QUK7I)                                                                   |
| Product Requirements (PRD)           | [https://docs.google.com/document/d/1IX_oLv5MWMbgLws9TgMDLCOUD7P5wtio/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true](https://docs.google.com/document/d/1IX_oLv5MWMbgLws9TgMDLCOUD7P5wtio/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true)         |
| Pitch Deck                           | [https://docs.google.com/presentation/d/1YTl3MYY83cDZAEnD023E6pFKNWuwgfKs/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true]([https://docs.google.com/presentation/d/1YTl3MYY83cDZAEnD023E6pFKNWuwgfKs/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true](https://docs.google.com/presentation/d/1oRJ1S6Q-NVLcccqteS0RU5H6Z5r4g0mf/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true)) |
| Product Roadmap                      | [https://docs.google.com/presentation/d/1W9jCBz-GAEp9PFNnXAU5d_iWcZlI2BzH/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true](https://docs.google.com/presentation/d/1W9jCBz-GAEp9PFNnXAU5d_iWcZlI2BzH/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true) |
| Business Model                       | [https://docs.google.com/presentation/d/1IKWKtQN2RNO7vtxuzFtlpUkLAMD1O8_A/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true](https://docs.google.com/presentation/d/1IKWKtQN2RNO7vtxuzFtlpUkLAMD1O8_A/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true) |
| Demo Video                           | https://youtu.be/QAprwI2MD-U?si=TrmpK-vVwAVnUBww                                                                                                                                                                                                                                         |

## The problem and our approach

Traditional Ajo/Esusu/Susu groups can depend on a trusted treasurer and informal records. That creates risks of pot misuse, unclear payout order, disputes about payments, and members defaulting after receiving an early payout.

SusuVault puts circle state and token custody on Soroban. Members contribute the agreed amount, the contract records each contribution, and the complete round automatically pays its scheduled recipient. Debt and reliability records discourage a member who has missed a payment from joining another circle. The chain makes the rules and transfers inspectable; it cannot make someone fund an empty wallet.

## Core features

- Signup and login with email or phone; each user gets an app-managed Stellar wallet.
- Create and join 3–10-member circles using an invite code.
- Simulated NGN top-ups mint SUSU test tokens at the configured demo rate.
- Contribute to active rounds; the last required contribution triggers an automatic pot payout.
- View wallet activity, circle state, and transaction history.
- Withdrawals reclaim SUSU test tokens to the app sponsor wallet; they do **not** make a bank transfer.
- Soroban records missed-payment debt and reduces reliability after the grace period.

## Buildathon v1 scope and limitations

- **Testnet demo only.** NGN top-ups are simulated; no real Naira is collected or transferred.
- **Custodial app-managed wallets.** The server encrypts wallet secret keys and signs user transactions; users do not connect Freighter. This is custodial and depends on secure server configuration.
- **Zero holdback.** `holdback_amount` is `0`, so the full pot is sent to the recipient. After a missed payment, `settle_missed` records the contribution as debt and reduces the reliability score by 15 (floor 0); a positive debt blocks new circles. It does not collect the missing contribution, advance the stalled round, or provide a debt-clear function.
- **Order is not editable on-chain.** Payout positions are assigned in join order. `confirm_order` records confirmations and locks once all members confirm; it does not change positions. The current contract has no timeout shuffle.
- The contract exposes `settle_missed` and `cancel_and_refund`, but the web API has no route or scheduler for invoking either. Missed-payment settlement must be triggered separately.
- The withdrawal UI/API records bank details in a transaction note and transfers tokens back to the sponsor; no payment-provider or real bank payout is implemented.

See [docs/architecture.md](docs/architecture.md) for the application flow and [docs/contract-interface.md](docs/contract-interface.md) for the on-chain interface and errors.

## Architecture

```text
Browser → Next.js App Router UI → Next.js API routes
                                  ├── PostgreSQL via Prisma (application records)
                                  ├── App wallet + fee sponsor (server-side signing)
                                  └── Stellar Testnet
                                      ├── SUSU token SAC
                                      └── SusuVault Soroban contract
```

PostgreSQL stores user, wallet, circle, membership, funding, and transaction metadata. Soroban is authoritative for circle rules, contributions, pot custody, payouts, debt, and reliability. The browser never receives wallet signing secrets.

## Repository layout

```text
contracts/                 Rust Soroban workspace and contract tests
  contracts/susuvault/src/ Contract entry points, circle logic, types, storage, errors
web/                       Next.js App Router application
  app/                     Pages and API route handlers
  components/              UI components
  lib/                     Client state and formatting helpers
  prisma/                  PostgreSQL schema and migrations
  server/                  Auth, database, wallet, circle mapping, Stellar services
    auth/ db/ wallet/ stellar/
docs/                      Contract interface and architecture documentation
project_context.md         Project context and developer handoff
```

Simulated funding is handled by `web/app/api/wallet/topup/route.ts` and `web/server/stellar/token.ts`.

## Web API routes

All routes are Next.js Route Handlers. Routes other than signup/login/logout/health require the `susuvault_session` cookie unless noted.

| Method and path                     | Purpose                                          |
| ----------------------------------- | ------------------------------------------------ |
| `GET /api/health`                   | Database connectivity check                      |
| `POST /api/auth/signup`             | Create user, provision wallet, start session     |
| `POST /api/auth/login`              | Authenticate and start session                   |
| `POST /api/auth/logout`             | Clear session                                    |
| `GET /api/auth/me`                  | Return current session user                      |
| `GET /api/wallet`                   | Wallet balances and recent transactions          |
| `POST /api/wallet/topup`            | Simulated Naira top-up and test-token mint       |
| `POST /api/wallet/withdraw`         | Reclaim test tokens to sponsor; no bank transfer |
| `GET /api/circles`                  | List the current user's circles                  |
| `POST /api/circles`                 | Create a circle on-chain and in PostgreSQL       |
| `POST /api/circles/join`            | Join a circle by invite code                     |
| `POST /api/circles/[id]/contribute` | Contribute to the current on-chain round         |

The API currently has no endpoints for `confirm_order`, `settle_missed`, or `cancel_and_refund`.

## Data model

The Prisma schema is in `web/prisma/schema.prisma`:

- `User`: email/phone identity and password hash.
- `Wallet`: public key, encrypted secret payload, network, activation status.
- `Circle`: app metadata plus Soroban `onChainId`, invite code, NGN/token contribution, and status.
- `CircleMember`: user membership and app-side payout slot.
- `FundingRecord`: top-up amount, conversion rate, token amount, and status.
- `Transaction`: top-up, contribution, payout, withdrawal, refund, or debt-settlement ledger record.

PostgreSQL enum types describe circle, member, transaction type, and transaction status. `DATABASE_URL` is used by the app; Prisma CLI reads `DATABASE_URL_UNPOOLED` from `web/.env.local`.

## Environment variables

Create `web/.env.local` locally; do not commit it. The server reads these names (never put secret values in client-side `NEXT_PUBLIC_*` variables):

| Variable                     | Use                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------- |
| `DATABASE_URL`               | PostgreSQL runtime connection                                                   |
| `DATABASE_URL_UNPOOLED`      | Prisma CLI/migration connection                                                 |
| `AUTH_SECRET`                | Session JWT signing secret; at least 32 characters                              |
| `WALLET_ENCRYPTION_KEY`      | 32-byte key encoded as 64 hexadecimal characters                                |
| `STELLAR_SPONSOR_SECRET_KEY` | Testnet sponsor signing key; keep server-only                                   |
| `SUSUVAULT_CONTRACT_ID`      | Deployed SusuVault contract ID                                                  |
| `TOKEN_CONTRACT_ID`          | Deployed SUSU token/SAC contract ID                                             |
| `STELLAR_NETWORK`            | Defaults to `testnet`                                                           |
| `DEMO_NGN_RATE`              | NGN per token; defaults to `1500`                                               |
| `STELLAR_NETWORK_PASSPHRASE` | Defaults to the Stellar Testnet passphrase                                      |
| `STELLAR_RPC_URL`            | Read by configuration; current Stellar services use their fixed Testnet RPC URL |

`NEXT_PUBLIC_STELLAR_RPC_URL`, `NEXT_PUBLIC_NETWORK_PASSPHRASE`, `NEXT_PUBLIC_SUSUVAULT_CONTRACT_ID`, `NEXT_PUBLIC_TOKEN_CONTRACT_ID`, and `NEXT_PUBLIC_DEMO_NGN_RATE` are fallback configuration names in `web/server/env.ts`; avoid exposing secrets through public variables. Stellar Horizon and Soroban RPC URLs are currently fixed to Testnet in the wallet/token services. The root `.env.example` contains public Testnet defaults and blank secret/database values; copy it to `web/.env.local` and fill those values locally.

## Local setup

### 1. Run the Soroban contract tests and build

Prerequisites: Rust/Cargo, the `wasm32v1-none` target, and the Stellar CLI (`stellar`).

```powershell
cd contracts
rustup target add wasm32v1-none
cargo test
stellar contract build
```

For a new Testnet deployment, create a local CLI identity, fund it with Friendbot, and deploy the built Wasm. Keep the identity's secret in the CLI key store; never paste or commit it.

```powershell
stellar keys generate susuvault-deployer --network testnet --fund
stellar keys address susuvault-deployer
stellar contract deploy --wasm target\wasm32v1-none\release\susuvault.wasm --source-account susuvault-deployer --network testnet --alias susuvault
```

The deploy command prints a new contract ID. Update the local `SUSUVAULT_CONTRACT_ID` if deploying your own instance. The tracked deployment IDs above are the buildathon Testnet deployments.

### 2. Configure and run the web app

Prerequisites: Node.js/npm and a running PostgreSQL database. From `web/`, copy the template and edit its local values before installing. Set both database URLs, an `AUTH_SECRET` of at least 32 characters, a random 64-character hexadecimal `WALLET_ENCRYPTION_KEY`, and a funded Testnet sponsor key. Never commit the resulting file.

```powershell
cd web
Copy-Item ..\.env.example .env.local
npm ci
npx prisma migrate deploy --config prisma7.config.ts
npm run dev
```

Open `http://localhost:3000`. `npm ci` runs Prisma client generation through the package's `postinstall` script. The schema and migration files are under `web/prisma/`.

## More documentation

- [Contract interface](docs/contract-interface.md)
- [Architecture and end-to-end flows](docs/architecture.md)
