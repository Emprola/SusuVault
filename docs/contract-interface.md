# SusuVault Soroban Contract Interface

Status: Buildathon baseline specification for team alignment (Adejumoke & TM) — Target submission: December 1, 2026.

## Conventions & Types

- `env: Env` — Soroban execution environment (ledger timestamps, sequence, auth, storage, and events).
- `Address` — Stellar account or contract address.
- `i128` — Signed 128-bit integer for token/naira-scaled amounts (validated `> 0` where required).
- `u32` — Unsigned 32-bit integer for member counts, round numbers, indices, and reliability scores.
- `u64` — Unsigned 64-bit integer for circle IDs, ledger timestamps, and durations in seconds.
- `Result<T, ContractError>` — Typed contract errors using `#[contracterror]` (`#[repr(u32)]`).

## Core Data Types

- `CircleStatus`: `Open`, `Active`, `Completed`, `Cancelled`
- `CircleInfo`:
  - `id: u64`
  - `creator: Address`
  - `token: Address`
  - `contribution_amount: i128`
  - `max_members: u32` (range `3..=10`)
  - `member_count: u32` (`0` upon creation)
  - `join_deadline: u64` (ledger timestamp in seconds)
  - `round_duration: u64` (duration in seconds, `>= 60`)
  - `current_round: u32` (`0` before start, `1..=max_members` during active rounds)
  - `round_deadline: u64` (ledger timestamp in seconds)
  - `grace_period: u64` (`max(round_duration / 4, 30)` seconds after `round_deadline` before `settle_missed` is allowed)
  - `pot_amount: i128` (`contribution_amount * max_members as i128`)
  - `status: CircleStatus`
  - `order_locked: bool`
- `MemberInfo`:
  - `address: Address`
  - `payout_position: u32` (`1..=max_members`, initially assigned by join order)
  - `confirmed_order: bool`
  - `contributed_current_round: bool`
  - `holdback_amount: i128` (`0` in buildathon v1; reserved for future risk tiers)
  - `debt: i128` (outstanding unpaid obligation across circles)
  - `reliability_score: u32` (starts at `100`, reduced on missed payments)

## Locked Buildathon Rules Summary

- **Membership:** `3..=10` members. `create_circle` initializes `member_count = 0`; the creator also calls `join_circle` if participating as a member. Joining closes at `join_deadline` or when `max_members` is reached. Members with `debt > 0` cannot join new circles.
- **Contributions & Payouts:** Every member contributes `contribution_amount` each round (including the round recipient). Once all `max_members` contribute in the current round, `pot_amount` is sent to that round's recipient and the circle advances or completes.
- **Payout Order & Fallback:** Initial `payout_position` follows join order (`1..=max_members`) and can be adjusted/confirmed via `confirm_order`. If not locked by the confirmation deadline, fallback shuffles deterministically using ledger sequence, ledger timestamp, and `circle_id` (not cryptographic randomness).
- **Holdback:** Set to `0` for the buildathon demo so recipients receive the full pot and implementation stays reliable within the buildathon timeline.
- **Missed Payments:** After `round_deadline + grace_period`, permissionless `settle_missed` records unpaid `contribution_amount` as `debt` and lowers `reliability_score`.

## Error Codes (`ContractError`)

| Code | Variant               | Meaning                                            |
| :--- | :-------------------- | :------------------------------------------------- |
| `1`  | `InvalidMemberCount`  | `max_members` is outside `3..=10`                  |
| `2`  | `InvalidAmount`       | `contribution <= 0`                                |
| `3`  | `InvalidDeadline`     | `join_deadline <= current_timestamp`               |
| `4`  | `InvalidDuration`     | `round_duration < 60`                              |
| `5`  | `CircleNotFound`      | No circle exists for `circle_id`                   |
| `6`  | `CircleNotOpen`       | Circle status is not `Open`                        |
| `7`  | `DeadlinePassed`      | Current ledger timestamp exceeds `join_deadline`   |
| `8`  | `CircleFull`          | Circle has already reached `max_members`           |
| `9`  | `AlreadyMember`       | Address has already joined this circle             |
| `10` | `HasOutstandingDebt`  | Member has `debt > 0` from a prior circle          |
| `11` | `NotAMember`          | Address is not a member of this circle             |
| `12` | `CircleNotActive`     | Circle status is not `Active`                      |
| `13` | `AlreadyContributed`  | Member has already contributed in `current_round`  |
| `14` | `RoundDeadlinePassed` | Current ledger timestamp exceeds `round_deadline`  |
| `15` | `RecipientNotFound`   | No member matches the active round payout position |

_(Additional error variants for `confirm_order`, `settle_missed`, and `cancel_and_refund` will be appended sequentially starting at `16` as those functions are implemented.)_

## Functions

### 1. `create_circle` — _Implemented_

Creates a new circle in `Open` status with `member_count = 0`.

- **Inputs:**
  - `creator: Address`
  - `token: Address`
  - `contribution: i128`
  - `max_members: u32`
  - `join_deadline: u64`
  - `round_duration: u64`
- **Output:** `Result<u64, ContractError>` (new `circle_id`)
- **Authorization:** `creator.require_auth()`
- **Errors:** `InvalidMemberCount`, `InvalidAmount`, `InvalidDeadline`, `InvalidDuration`
- **State Transition:** Persists `CircleInfo` with `status = Open`, `member_count = 0`, `current_round = 0`, `grace_period = max(round_duration / 4, 30)`, and `order_locked = false`.

### 2. `join_circle` — _Implemented_

Adds a member before `join_deadline` if they have no outstanding debt. Starts Round 1 when `max_members` is reached.

- **Inputs:**
  - `circle_id: u64`
  - `member: Address`
- **Output:** `Result<bool, ContractError>` (`true` if the circle just became `Active`)
- **Authorization:** `member.require_auth()`
- **Errors:** `CircleNotFound`, `CircleNotOpen`, `DeadlinePassed`, `CircleFull`, `AlreadyMember`, `HasOutstandingDebt`
- **State Transition:** Increments `member_count` and stores `MemberInfo` with `payout_position = member_count`. When `member_count == max_members`, sets `status = Active`, `current_round = 1`, and `round_deadline = env.ledger().timestamp() + round_duration`.

### 3. `get_circle` — _Implemented_

Returns the current `CircleInfo` for `circle_id`.

- **Inputs:** `circle_id: u64`
- **Output:** `Result<CircleInfo, ContractError>`
- **Authorization:** None (read-only)
- \*\*
