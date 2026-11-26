use soroban_sdk::{Address, Env};

use crate::errors::ContractError;
use crate::storage;
use crate::types::{CircleInfo, CircleStatus, MemberInfo};

const MIN_MEMBERS: u32 = 3;
const MAX_MEMBERS: u32 = 10;
const MIN_ROUND_DURATION: u64 = 60;
const MIN_GRACE_PERIOD: u64 = 30;

pub(crate) fn create_circle(
    env: &Env,
    creator: Address,
    token: Address,
    contribution: i128,
    max_members: u32,
    join_deadline: u64,
    round_duration: u64,
) -> Result<u64, ContractError> {
    creator.require_auth();

    if !(MIN_MEMBERS..=MAX_MEMBERS).contains(&max_members) {
        return Err(ContractError::InvalidMemberCount);
    }
    if contribution <= 0 {
        return Err(ContractError::InvalidAmount);
    }
    if join_deadline <= env.ledger().timestamp() {
        return Err(ContractError::InvalidDeadline);
    }
    if round_duration < MIN_ROUND_DURATION {
        return Err(ContractError::InvalidDuration);
    }

    let id = storage::next_circle_id(env);
    let grace_period = (round_duration / 4).max(MIN_GRACE_PERIOD);
    let pot_amount = contribution * (max_members as i128);

    let circle = CircleInfo {
        id,
        creator,
        token,
        contribution_amount: contribution,
        max_members,
        member_count: 0,
        join_deadline,
        round_duration,
        current_round: 0,
        round_deadline: 0,
        grace_period,
        pot_amount,
        status: CircleStatus::Open,
        order_locked: false,
    };

    storage::save_circle(env, &circle);
    Ok(id)
}

pub(crate) fn join_circle(
    env: &Env,
    circle_id: u64,
    member: Address,
) -> Result<bool, ContractError> {
    member.require_auth();

    let mut circle = storage::load_circle(env, circle_id)?;

    if circle.status != CircleStatus::Open {
        return Err(ContractError::CircleNotOpen);
    }
    if env.ledger().timestamp() > circle.join_deadline {
        return Err(ContractError::DeadlinePassed);
    }
    if circle.member_count >= circle.max_members {
        return Err(ContractError::CircleFull);
    }
    if storage::has_member(env, circle_id, &member) {
        return Err(ContractError::AlreadyMember);
    }

    let debt = storage::get_member_debt(env, &member);
    if debt > 0 {
        return Err(ContractError::HasOutstandingDebt);
    }

    let reliability_score = storage::get_member_reliability(env, &member);
    let next_count = circle.member_count + 1;

    let member_info = MemberInfo {
        address: member,
        payout_position: next_count,
        confirmed_order: false,
        contributed_current_round: false,
        holdback_amount: 0,
        debt,
        reliability_score,
    };

    storage::save_member(env, circle_id, &member_info);

    circle.member_count = next_count;
    let activated = circle.member_count == circle.max_members;
    if activated {
        circle.status = CircleStatus::Active;
        circle.current_round = 1;
        circle.round_deadline = env.ledger().timestamp() + circle.round_duration;
    }

    storage::save_circle(env, &circle);
    Ok(activated)
}

pub(crate) fn get_circle(env: &Env, circle_id: u64) -> Result<CircleInfo, ContractError> {
    storage::load_circle(env, circle_id)
}

pub(crate) fn get_member(
    env: &Env,
    circle_id: u64,
    member: Address,
) -> Result<MemberInfo, ContractError> {
    let _ = storage::load_circle(env, circle_id)?;
    storage::load_member(env, circle_id, &member)
}
