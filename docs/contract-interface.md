# SusuVault Soroban Contract Interface

## Live Deployment & Reference Links

| Resource | Testnet reference |
| --- | --- |
| Network | Stellar Testnet; passphrase: `Test SDF Network ; September 2015` |
| SusuVault contract ID | `CC23SWQJ5DXGFRXYGBYCVOTTQXABZVRSNY4KDQEL7FBZ33JHQUGVGYHL` |
| SusuVault contract explorer | [https://stellar.expert/explorer/testnet/contract/CC23SWQJ5DXGFRXYGBYCVOTTQXABZVRSNY4KDQEL7FBZ33JHQUGVGYHL](https://stellar.expert/explorer/testnet/contract/CC23SWQJ5DXGFRXYGBYCVOTTQXABZVRSNY4KDQEL7FBZ33JHQUGVGYHL) |
| SUSU token contract / SAC ID | `CAAB7RXOAXRQMWPBXUFF76RD4YZ337M3ORJJ2IZURPF43PSSOB7QUK7I` |
| SUSU token explorer | [https://stellar.expert/explorer/testnet/contract/CAAB7RXOAXRQMWPBXUFF76RD4YZ337M3ORJJ2IZURPF43PSSOB7QUK7I](https://stellar.expert/explorer/testnet/contract/CAAB7RXOAXRQMWPBXUFF76RD4YZ337M3ORJJ2IZURPF43PSSOB7QUK7I) |
| Live web app | [https://susuvault-ng.vercel.app/](https://susuvault-ng.vercel.app/) |
| Product Requirements (PRD) | [https://docs.google.com/document/d/1IX_oLv5MWMbgLws9TgMDLCOUD7P5wtio/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true](https://docs.google.com/document/d/1IX_oLv5MWMbgLws9TgMDLCOUD7P5wtio/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true) |
| Pitch Deck | [https://docs.google.com/presentation/d/1YTl3MYY83cDZAEnD023E6pFKNWuwgfKs/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true](https://docs.google.com/presentation/d/1YTl3MYY83cDZAEnD023E6pFKNWuwgfKs/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true) |
| Product Roadmap | [https://docs.google.com/presentation/d/1W9jCBz-GAEp9PFNnXAU5d_iWcZlI2BzH/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true](https://docs.google.com/presentation/d/1W9jCBz-GAEp9PFNnXAU5d_iWcZlI2BzH/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true) |
| Business Model | [https://docs.google.com/presentation/d/1IKWKtQN2RNO7vtxuzFtlpUkLAMD1O8_A/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true](https://docs.google.com/presentation/d/1IKWKtQN2RNO7vtxuzFtlpUkLAMD1O8_A/edit?usp=drive_link&ouid=103134396079001657471&rtpof=true&sd=true) |

Contract source of truth: `contracts/contracts/susuvault/src/{lib.rs,circle.rs,errors.rs,storage.rs,types.rs}`. The web integration currently uses Stellar Testnet RPC and Horizon endpoints.

## Conventions and types

- `Address`: Stellar account or contract address.
- `i128`: token amount in stroops; contributions must be positive.
- `u32`: member counts, round numbers, payout positions, and reliability scores.
- `u64`: circle ID, ledger timestamp, and durations in seconds.
- `Result<T, ContractError>`: contract result with the error codes below.
- `CircleStatus`: `Open`, `Active`, `Completed`, `Cancelled`.

`CircleInfo` fields: `id: u64`, `creator: Address`, `token: Address`, `contribution_amount: i128`, `max_members: u32`, `member_count: u32`, `join_deadline: u64`, `round_duration: u64`, `current_round: u32`, `round_deadline: u64`, `grace_period: u64`, `pot_amount: i128`, `status: CircleStatus`, `order_locked: bool`.

`MemberInfo` fields: `address: Address`, `payout_position: u32`, `confirmed_order: bool`, `contributed_current_round: bool`, `holdback_amount: i128`, `debt: i128`, `reliability_score: u32`.

## Implemented contract functions

The `env: Env` argument is supplied by Soroban and is omitted from the invocation arguments below.

### `create_circle`

```rust
create_circle(
    creator: Address,
    token: Address,
    contribution: i128,
    max_members: u32,
    join_deadline: u64,
    round_duration: u64,
) -> Result<u64, ContractError>
```

Requires creator authorization. Validates `max_members` in `3..=10`, positive contribution, future join deadline, and duration of at least 60 seconds. Creates an `Open` circle with zero members and round, `pot_amount = contribution * max_members`, and `grace_period = max(round_duration / 4, 30)`.

### `join_circle`

```rust
join_circle(circle_id: u64, member: Address) -> Result<bool, ContractError>
```

Requires member authorization. Adds the member at the next join-order payout position, provided the circle is open, the deadline has not passed, the member is not already present, and global debt is zero. Returns `true` only when this join fills and activates the circle; activation starts round 1 and sets its deadline. The creator is not joined automatically and must call this function if participating.

### `get_circle`

```rust
get_circle(circle_id: u64) -> Result<CircleInfo, ContractError>
```

Read-only; returns the stored circle or `CircleNotFound`.

### `get_member`

```rust
get_member(circle_id: u64, member: Address) -> Result<MemberInfo, ContractError>
```

Read-only; first verifies the circle exists, then returns that circle's member record or `NotAMember`.

### `confirm_order`

```rust
confirm_order(circle_id: u64, member: Address) -> Result<bool, ContractError>
```

Requires member authorization. Marks the member's current join-order position confirmed. Returns `true` when all members of a full circle have confirmed and `order_locked` is set. This function does not change payout positions; there is no timeout shuffle or fallback implementation in the current source.

### `contribute`

```rust
contribute(circle_id: u64, member: Address) -> Result<bool, ContractError>
```

Requires member authorization and token transfer authorization. Transfers exactly `contribution_amount` from the member to the contract. When every circle member has contributed, transfers `pot_amount` to the member whose `payout_position` equals `current_round`, resets the round contribution flags, and advances the round or marks the circle `Completed`. Returns `true` when that call completes the round and payout. Token-client transfer failures are Soroban invocation failures, not `ContractError` variants.

### `settle_missed`

```rust
settle_missed(
    circle_id: u64,
    caller: Address,
    defaulter: Address,
) -> Result<(), ContractError>
```

Requires caller authorization and is callable after `round_deadline + grace_period`. For an active circle member who has neither contributed nor already been settled for the round, adds one contribution to their debt, reduces reliability by 15 (floor 0), persists both values across circles, and marks the round settled for that member. It does not collect funds, pay missing contributions to the pot, advance the round, or clear debt.

### `cancel_and_refund`

```rust
cancel_and_refund(circle_id: u64, caller: Address) -> Result<(), ContractError>
```

Requires caller authorization. An open circle can be cancelled only after its join deadline. Refunds any escrowed contribution tokens to recorded members and sets status to `Cancelled`.

## Contract errors

| Code | Variant | Source behavior |
| ---: | --- | --- |
| 1 | `InvalidMemberCount` | `max_members` is outside `3..=10`. |
| 2 | `InvalidAmount` | Contribution is not positive. |
| 3 | `InvalidDeadline` | Creation deadline is at or before the current ledger timestamp. |
| 4 | `InvalidDuration` | Round duration is less than 60 seconds. |
| 5 | `CircleNotFound` | No stored circle for the ID. |
| 6 | `CircleNotOpen` | Circle is not `Open`. |
| 7 | `DeadlinePassed` | Join timestamp is strictly greater than `join_deadline`. |
| 8 | `CircleFull` | Defined in the enum; normal fill activates the circle first, so a later join returns `CircleNotOpen` (6). |
| 9 | `AlreadyMember` | Address already joined the circle. |
| 10 | `HasOutstandingDebt` | Persistent member debt is greater than zero. |
| 11 | `NotAMember` | No member record exists in the circle. |
| 12 | `CircleNotActive` | Operation requires an active circle. |
| 13 | `AlreadyContributed` | Member already contributed in the current round. |
| 14 | `RoundDeadlinePassed` | Contribution timestamp is strictly greater than `round_deadline`. |
| 15 | `RecipientNotFound` | No member has payout position equal to the current round. |
| 16 | `InvalidCircleState` | Order confirmation is attempted after completion or cancellation. |
| 17 | `AlreadyConfirmed` | Member already confirmed or the order is locked. |
| 18 | `DeadlineNotReached` | Cancellation is attempted at or before `join_deadline`. |
| 19 | `GracePeriodNotElapsed` | Settlement is attempted at or before `round_deadline + grace_period`. |
| 20 | `AlreadyContributedOrSettled` | Defaulter contributed or was already settled this round. |

The join and contribution checks use `timestamp > deadline`, so a call exactly at the deadline is still accepted; cancellation and missed-payment settlement require a timestamp strictly later than their respective cutoff.

## Storage keys

Declared in `types.rs` as `DataKey`:

| Key | Stored value / scope |
| --- | --- |
| `CircleCounter` | Next circle ID counter; instance storage |
| `Circle(u64)` | `CircleInfo`; persistent storage |
| `Member(u64, Address)` | `MemberInfo`; persistent storage |
| `CircleMembers(u64)` | Ordered member addresses; persistent storage |
| `MemberDebt(Address)` | Cross-circle debt; persistent storage |
| `MemberReliability(Address)` | Cross-circle reliability; persistent storage |
| `RoundSettled(u64, u32, Address)` | Settlement marker for a circle/round/member; persistent storage |

Defaults are zero debt and reliability `100`. `holdback_amount` is stored as zero in the current join implementation.
