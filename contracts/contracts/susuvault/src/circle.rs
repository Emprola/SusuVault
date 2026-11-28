use soroban_sdk::{token::TokenClient, Address, Env};

use crate::errors::ContractError;
use crate::storage;
use crate::types::{CircleInfo, CircleStatus, MemberInfo};

const MIN_MEMBERS: u32 = 3;
const MAX_MEMBERS: u32 = 10;
const MIN_ROUND_DURATION: u64 = 60;
const MIN_GRACE_PERIOD: u64 = 30;
const RELIABILITY_PENALTY: u32 = 15;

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
    storage::add_circle_member(env, circle_id, &member_info.address);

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

pub(crate) fn contribute(
    env: &Env,
    circle_id: u64,
    member: Address,
) -> Result<bool, ContractError> {
    member.require_auth();

    let mut circle = storage::load_circle(env, circle_id)?;
    if circle.status != CircleStatus::Active {
        return Err(ContractError::CircleNotActive);
    }
    if env.ledger().timestamp() > circle.round_deadline {
        return Err(ContractError::RoundDeadlinePassed);
    }

    let mut member_info = storage::load_member(env, circle_id, &member)?;
    if member_info.contributed_current_round {
        return Err(ContractError::AlreadyContributed);
    }

    let token_client = TokenClient::new(env, &circle.token);
    token_client.transfer(
        &member,
        &env.current_contract_address(),
        &circle.contribution_amount,
    );

    member_info.contributed_current_round = true;
    storage::save_member(env, circle_id, &member_info);

    let member_addresses = storage::load_circle_members(env, circle_id);
    let mut all_contributed = true;
    let mut recipient: Option<Address> = None;

    for addr in member_addresses.iter() {
        let info = storage::load_member(env, circle_id, &addr)?;
        if info.payout_position == circle.current_round {
            recipient = Some(info.address.clone());
        }
        if !info.contributed_current_round {
            all_contributed = false;
        }
    }

    if !all_contributed {
        storage::save_circle(env, &circle);
        return Ok(false);
    }

    let payout_recipient = recipient.ok_or(ContractError::RecipientNotFound)?;
    token_client.transfer(
        &env.current_contract_address(),
        &payout_recipient,
        &circle.pot_amount,
    );

    for addr in member_addresses.iter() {
        let mut info = storage::load_member(env, circle_id, &addr)?;
        info.contributed_current_round = false;
        storage::save_member(env, circle_id, &info);
    }

    if circle.current_round < circle.max_members {
        circle.current_round += 1;
        circle.round_deadline = env.ledger().timestamp() + circle.round_duration;
    } else {
        circle.status = CircleStatus::Completed;
    }

    storage::save_circle(env, &circle);
    Ok(true)
}

pub(crate) fn confirm_order(
    env: &Env,
    circle_id: u64,
    member: Address,
) -> Result<bool, ContractError> {
    member.require_auth();

    let mut circle = storage::load_circle(env, circle_id)?;
    if circle.status == CircleStatus::Completed || circle.status == CircleStatus::Cancelled {
        return Err(ContractError::InvalidCircleState);
    }

    let mut member_info = storage::load_member(env, circle_id, &member)?;
    if member_info.confirmed_order || circle.order_locked {
        return Err(ContractError::AlreadyConfirmed);
    }

    member_info.confirmed_order = true;
    storage::save_member(env, circle_id, &member_info);

    let member_addresses = storage::load_circle_members(env, circle_id);
    let all_confirmed = circle.member_count == circle.max_members
        && member_addresses.iter().all(|addr| {
            storage::load_member(env, circle_id, &addr)
                .map(|info| info.confirmed_order)
                .unwrap_or(false)
        });

    if all_confirmed {
        circle.order_locked = true;
        storage::save_circle(env, &circle);
        return Ok(true);
    }

    storage::save_circle(env, &circle);
    Ok(false)
}

pub(crate) fn cancel_and_refund(
    env: &Env,
    circle_id: u64,
    caller: Address,
) -> Result<(), ContractError> {
    caller.require_auth();

    let mut circle = storage::load_circle(env, circle_id)?;
    if circle.status != CircleStatus::Open {
        return Err(ContractError::CircleNotOpen);
    }
    if env.ledger().timestamp() <= circle.join_deadline {
        return Err(ContractError::DeadlineNotReached);
    }

    let member_addresses = storage::load_circle_members(env, circle_id);
    let token_client = TokenClient::new(env, &circle.token);
    let mut escrow_balance = token_client.balance(&env.current_contract_address());

    for addr in member_addresses.iter() {
        let mut info = storage::load_member(env, circle_id, &addr)?;
        if info.contributed_current_round || escrow_balance >= circle.contribution_amount {
            let refund_amount = if escrow_balance >= circle.contribution_amount {
                circle.contribution_amount
            } else {
                escrow_balance
            };
            if refund_amount > 0 {
                token_client.transfer(
                    &env.current_contract_address(),
                    &info.address,
                    &refund_amount,
                );
                escrow_balance -= refund_amount;
            }
            info.contributed_current_round = false;
            storage::save_member(env, circle_id, &info);
        }
    }

    circle.status = CircleStatus::Cancelled;
    storage::save_circle(env, &circle);
    Ok(())
}
pub(crate) fn settle_missed(
    env: &Env,
    circle_id: u64,
    caller: Address,
    defaulter: Address,
) -> Result<(), ContractError> {
    caller.require_auth();

    let circle = storage::load_circle(env, circle_id)?;
    if circle.status != CircleStatus::Active {
        return Err(ContractError::CircleNotActive);
    }

    let settle_cutoff = circle.round_deadline.saturating_add(circle.grace_period);
    if env.ledger().timestamp() <= settle_cutoff {
        return Err(ContractError::GracePeriodNotElapsed);
    }

    let mut defaulter_info = storage::load_member(env, circle_id, &defaulter)?;
    if defaulter_info.contributed_current_round
        || storage::is_round_settled(env, circle_id, circle.current_round, &defaulter)
    {
        return Err(ContractError::AlreadyContributedOrSettled);
    }

    let updated_debt = defaulter_info.debt + circle.contribution_amount;
    let updated_reliability = defaulter_info
        .reliability_score
        .saturating_sub(RELIABILITY_PENALTY);

    defaulter_info.debt = updated_debt;
    defaulter_info.reliability_score = updated_reliability;

    storage::save_member(env, circle_id, &defaulter_info);
    storage::set_member_debt(env, &defaulter, updated_debt);
    storage::set_member_reliability(env, &defaulter, updated_reliability);
    storage::mark_round_settled(env, circle_id, circle.current_round, &defaulter);

    Ok(())
}
