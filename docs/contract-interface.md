# SusuVault Soroban Contract Interface

Status: Buildathon baseline draft for team review (Olajumoke & TM) — Target submission: December 1, 2026.

## Conventions & Types

- `env: Env` — Soroban execution environment (ledger timestamps, sequence, auth, storage, and events).
- `Address` — Stellar account or contract address.
- `i128` — Signed 128-bit integer for token/naira-scaled amounts (validate `> 0` where required).
- `u32` — Unsigned 32-bit integer for member counts, round numbers, indices, and reliability scores.
- `u64` — Unsigned 64-bit integer for circle IDs, ledger timestamps, and durations in seconds.
- `Result<T, ContractError>` — Typed contract errors using `#[contracterror]`.

## Core Data Types (Draft)

- `CircleStatus`: `Open`, `Active`, `Completed`, `Cancelled`
- `CircleInfo`:
  - `id: u64`
  - `creator: Address`
  - `token: Address`
  - `contribution_amount: i128`
  - `max_members: u32` (range `3..=10`)
  - `member_count: u32`
  - `join_deadline: u64` (ledger timestamp in seconds)
  - `round_duration: u64` (duration in seconds, `>= 60`)
  - `current_round: u32` (`0` before start, `1..=max_members` during active rounds)
  - `round_deadline: u64` (ledger timestamp in seconds)
  - `grace_period: u64` (seconds after `round_deadline` before `settle_missed` is allowed)
  - `pot_amount: i128` (`contribution_amount * max_members as i128`)
  - `status: CircleStatus`
  - `order_locked: bool`
- `MemberInfo`:
  - `address: Address`
  - `payout_position: u32` (`1..=max_members`)
  - `confirmed_order: bool`
  - `contributed_current_round: bool`
  - `holdback_amount: i128` (`0` in buildathon v1; reserved for future risk tiers)
  - `debt: i128` (outstanding unpaid obligation)
  - `reliability_score: u32` (starts at `100`, reduced on missed payments)

## Locked Buildathon Rules Summary

- **Membership:** `3..=10` members. Joining closes at `join_deadline` or when `max_members` is reached. Members with `debt > 0` cannot join new circles.
- **Contributions & Payouts:** Every member contributes `contribution_amount` each round (including the round recipient). Once all `max_members` contribute in the current round, `pot_amount` is sent to that round's recipient and the circle advances or completes.
- **Payout Order & Fallback:** Creator proposes initial order; members confirm via `confirm_order`. If not locked by the confirmation deadline, fallback shuffles deterministically using ledger sequence, ledger timestamp, and `circle_id` (not cryptographic randomness).
- **Holdback:** Set to `0` for the buildathon demo so recipients receive the full pot and implementation stays reliable within the buildathon timeline.
- **Missed Payments:** After `round_deadline + grace_period`, `settle_missed` records unpaid `contribution_amount` as `debt` and lowers `reliability_score`.

## Functions

### 1. `create_circle`

Creates a new circle in `Open` status and sets the initial payout order.

- **Inputs:**
  - `creator: Address`
  - `token: Address`
  - `contribution: i128`
  - `max_members: u32`
  - `join_deadline: u64`
  - `round_duration: u64`
  - `proposed_order: Vec<Address>` (optional or validated against joining members; if empty, join order determines initial sequence)
- **Output:** `Result<u64, ContractError>` (new `circle_id`)
- **Authorization:** `creator.require_auth()`
- **Errors:**
  - `InvalidMemberCount` (`max_members < 3` or `max_members > 10`)
  - `InvalidAmount` (`contribution <= 0`)
  - `InvalidDeadline` (`join_deadline <= env.ledger().timestamp()`)
  - `InvalidDuration` (`round_duration < 60`)
- **State Transition & Events:** Persists `CircleInfo` with `status = Open`, `member_count = 0`, `current_round = 0`, `order_locked = false`; emits `CircleCreated`.

### 2. `join_circle`

Adds a member before `join_deadline` if they have no outstanding debt. Starts Round 1 when `max_members` is reached.

- **Inputs:**
  - `circle_id: u64`
  - `member: Address`
- **Output:** `Result<bool, ContractError>` (`true` if the circle just became `Active`)
- **Authorization:** `member.require_auth()`
- **Errors:**
  - `CircleNotFound`
  - `CircleNotOpen`
  - `DeadlinePassed`
  - `CircleFull`
  - `AlreadyMember`
  - `HasOutstandingDebt`
- **State Transition & Events:** Increments `member_count` and stores `MemberInfo`. When `member_count == max_members`, sets `status = Active`, `current_round = 1`, and `round_deadline = env.ledger().timestamp() + round_duration`; emits `MemberJoined` (and `CircleActivated` when full).

### 3. `confirm_order`

Records a member's confirmation of the payout order and locks it once all members have confirmed.

- **Inputs:**
  - `circle_id: u64`
  - `member: Address`
- **Output:** `Result<bool, ContractError>` (`true` when `order_locked` becomes `true`)
- **Authorization:** `member.require_auth()`
- **Errors:**
  - `CircleNotFound`
  - `NotAMember`
  - `InvalidCircleState`
- **State Transition & Events:** Sets `confirmed_order = true` for `member`; sets `order_locked = true` if all members have confirmed; emits `OrderConfirmed` (and `OrderLocked` if locked).

### 4. `contribute`

Transfers `contribution_amount` from `member` to the contract for the active round and triggers payout once all members have contributed.

- **Inputs:**
  - `circle_id: u64`
  - `member: Address`
- **Output:** `Result<bool, ContractError>` (`true` if payout was executed for this round)
- **Authorization:** `member.require_auth()` plus token transfer authorization
- **Errors:**
  - `CircleNotFound`
  - `CircleNotActive`
  - `NotAMember`
  - `AlreadyContributed`
  - `InsufficientBalance`
  - `TokenTransferFailed`
- **State Transition & Events:** Marks `contributed_current_round = true` and transfers tokens. When all members have contributed for `current_round`, transfers `pot_amount` to the round's payout recipient, resets round flags, and either increments `current_round` with a new `round_deadline` or sets `status = Completed`; emits `ContributionRecorded` (and `PayoutSent` / `CircleCompleted`).

### 5. `settle_missed`

Handles a member who failed to contribute by `round_deadline + grace_period`.

- **Inputs:**
  - `circle_id: u64`
  - `caller: Address`
  - `defaulter: Address`
- **Output:** `Result<(), ContractError>`
- **Authorization:** `caller.require_auth()`
- **Errors:**
  - `CircleNotFound`
  - `CircleNotActive`
  - `NotAMember`
  - `GracePeriodNotElapsed`
  - `AlreadyContributedOrSettled`
- **State Transition & Events:** Verifies current timestamp is past `round_deadline + grace_period`, adds `contribution_amount` to `defaulter.debt`, reduces `defaulter.reliability_score` (floored at `0`), and marks the member settled for the round; emits `MissedPaymentSettled`.

### 6. `cancel_and_refund`

Cancels an `Open` circle whose `join_deadline` has passed without reaching `max_members`, refunding any escrowed contributions.

- **Inputs:**
  - `circle_id: u64`
  - `caller: Address`
- **Output:** `Result<(), ContractError>`
- **Authorization:** `caller.require_auth()`
- **Errors:**
  - `CircleNotFound`
  - `CircleNotOpen`
  - `DeadlineNotReached`
- **State Transition & Events:** Refunds any held tokens, sets `status = Cancelled`; emits `CircleCancelled`.

### 7. `get_circle`

Returns the current `CircleInfo` for `circle_id`.

- **Inputs:** `circle_id: u64`
- **Output:** `Result<CircleInfo, ContractError>`
- **Authorization:** None (read-only)
- **Errors:** `CircleNotFound`

### 8. `get_member`

Returns the `MemberInfo` for `member` in `circle_id`.

- **Inputs:** `circle_id: u64`, `member: Address`
- **Output:** `Result<MemberInfo, ContractError>`
- **Authorization:** None (read-only)
- **Errors:** `CircleNotFound`, `NotAMember`
