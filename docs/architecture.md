# SusuVault Architecture

## Components

```mermaid
flowchart LR
    U[Member browser] --> UI[Next.js App Router UI]
    UI --> API[Next.js Route Handlers]
    API --> AUTH[server/auth<br/>passwords + sessions]
    API --> WALLET[server/wallet<br/>custodial keys + balances]
    API --> DB[(PostgreSQL<br/>Prisma)]
    API --> STELLAR[server/stellar<br/>token.ts + susuvault.ts]
    STELLAR -->|SUSU SAC mint / transfer| TOKEN[SUSU Token Contract<br/>Stellar Testnet]
    STELLAR -->|circle calls / reads| VAULT[SusuVault Soroban Contract<br/>Stellar Testnet]
    VAULT -->|SUSU transfers| TOKEN
    WALLET -->|Friendbot + Horizon| TESTNET[Stellar Testnet]
    STELLAR -->|user signs, sponsor fee-bumps| TESTNET
```

The web application is Next.js 16 App Router with TypeScript and React. `web/app/api/` contains the API routes; `web/server/` contains `auth/`, `db/`, `wallet/`, `stellar/`, `circles/mapper.ts`, and `env.ts`. There is no separate `web/server/funding/` package: top-up and withdrawal handlers call token operations in `web/server/stellar/token.ts`. PostgreSQL stores app identity, metadata, funding attempts, and transaction history; Soroban is authoritative for the circle and its contract-held tokens.

The API uses app-managed wallets. User transactions are signed using a decrypted server-side wallet key; the sponsor key signs fee-bump transactions. The server keys are not exposed to the browser. Stellar service URLs are currently hard-coded to Testnet.

## End-to-end flows

### Signup and login

1. The browser submits signup or login to `POST /api/auth/signup` or `POST /api/auth/login`.
2. The route validates the input, stores the password hash and user in PostgreSQL, and provisions a random Stellar keypair for a new user.
3. The wallet secret is encrypted with AES-256-GCM using `WALLET_ENCRYPTION_KEY`; only the public key is returned to the app. In Testnet, the wallet service requests account activation through Friendbot.
4. The server sets an HTTP-only `susuvault_session` cookie. `GET /api/auth/me` reads it, and `POST /api/auth/logout` clears it.

### Simulated Naira top-up and token mint

1. The authenticated client posts an NGN amount to `POST /api/wallet/topup`.
2. The route converts NGN to token stroops using `DEMO_NGN_RATE` (default 1,500 NGN per token) and creates pending `FundingRecord` and `Transaction` rows.
3. `server/stellar/token.ts` ensures the wallet has a SUSU trustline, then the sponsor calls the deployed SUSU token/SAC `mint` function to credit the wallet.
4. On confirmation, the route stores the transaction hash and marks both rows confirmed. This is demo token issuance only; no Naira payment occurs.

### Circle creation and joining

1. `POST /api/circles` validates the name, 3–10-member capacity, contribution, and round duration. The route provisions the creator wallet and calls Soroban `create_circle`.
2. The creator is explicitly joined on-chain with `join_circle`; the route then stores circle metadata, invite code, creator membership, and transaction reference in PostgreSQL.
3. An invitee submits an invite code to `POST /api/circles/join`. After app-side checks, the route provisions their wallet and calls `join_circle`; the member record is then stored in PostgreSQL.
4. The contract becomes active and starts round 1 when it reaches `max_members`. It assigns payout positions in join order. There is no `confirm_order` API route in the current web app.

Contract calls are signed by the joining user's app-managed wallet, with the sponsor providing the fee bump. Contract status and member records are queried using simulated read-only Soroban calls.

### Contributions and automatic payout

1. The member posts to `POST /api/circles/[id]/contribute`. The route checks authentication, local membership, active status, and the app's available NGN balance.
2. `server/stellar/susuvault.ts` submits `contribute(circle_id, member)` as a user-signed, sponsor-fee-bumped transaction. The contract transfers the contribution tokens into its own custody.
3. When the last member contributes, the contract transfers the full `pot_amount` to the member whose payout position matches the round, resets contribution flags, and advances the round or completes the circle.
4. The API records the contribution and, if a payout occurred, the payout in PostgreSQL with the same transaction hash. The UI refreshes circle and member state from the contract.

PostgreSQL transaction rows support the app's displayed ledger; the contract's state and token transfers remain authoritative. The payout order in the web's `CircleMember.payoutSlot` is join order and is used to associate the on-chain recipient with its app user.

### Missed-payment settlement

The contract exposes permissionless-by-role `settle_missed(circle_id, caller, defaulter)`: an authenticated caller may invoke it after the round deadline plus grace period. Settlement records one contribution as debt, reduces reliability by 15 (floor 0), and blocks a member with positive debt from joining a new circle. Holdback is zero.

There is currently **no web API route, scheduled job, or web-server wrapper** for `settle_missed`; it must be invoked outside the current app flow. Settlement does not contribute the missing tokens, pay other members, advance the round, or clear debt. The contract also exposes `cancel_and_refund`, but it likewise has no web API route.

### Withdrawal

1. The authenticated client submits amount and bank details to `POST /api/wallet/withdraw`.
2. The route checks the app-calculated available NGN balance, creates a pending transaction, converts the amount to token stroops, and asks the token service to transfer SUSU from the user's wallet to the sponsor.
3. After the on-chain transfer confirms, it records a confirmed transaction and refreshes the wallet view.

This is a demo token reclaim, **not a bank transfer**. The bank name, account number (masked in the note), and account name are not sent to a payment provider; no real Naira is paid out.

## API route inventory

| Route | Responsibility |
| --- | --- |
| `GET /api/health` | Check PostgreSQL connectivity and return user count |
| `POST /api/auth/signup` | Create account, provision wallet, set session |
| `POST /api/auth/login` | Verify credentials, set session |
| `POST /api/auth/logout` | Clear session cookie |
| `GET /api/auth/me` | Return the session user |
| `GET /api/wallet` | Return wallet overview and recent transactions |
| `POST /api/wallet/topup` | Simulated NGN top-up and token mint |
| `POST /api/wallet/withdraw` | Reclaim test tokens to sponsor; no bank payout |
| `GET /api/circles` | List and enrich the user's circles |
| `POST /api/circles` | Create on-chain circle and local metadata |
| `POST /api/circles/join` | Join by invite code, on-chain and locally |
| `POST /api/circles/[id]/contribute` | Submit a contribution and record automatic payout |

## PostgreSQL models

The Prisma schema defines `User`, `Wallet`, `Circle`, `CircleMember`, `FundingRecord`, and `Transaction`, with enums `CircleStatus`, `MemberStatus`, `TransactionType`, and `TransactionStatus`. `DATABASE_URL` is used by the app's Prisma PostgreSQL adapter; Prisma CLI configuration reads `DATABASE_URL_UNPOOLED` from `web/.env.local`.

## Configuration and local run

See the root [README](../README.md) for the environment-variable names, Testnet deployment references, and step-by-step commands to run contract tests/build and start the web app with PostgreSQL.
