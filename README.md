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
