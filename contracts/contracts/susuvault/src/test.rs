#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger},
    token, Address, Env,
};

fn setup_env() -> (Env, ContractClient<'static>, Address, Address) {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(1_000);

    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);
    let creator = Address::generate(&env);
    let token = Address::generate(&env);

    (env, client, creator, token)
}

#[test]
fn create_and_fill_circle_activates_round_one() {
    let (env, client, creator, token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);
    let m3 = Address::generate(&env);

    let circle_id = client.create_circle(&creator, &token, &5_000, &3, &2_000, &120);

    let circle = client.get_circle(&circle_id);
    assert_eq!(circle.status, CircleStatus::Open);
    assert_eq!(circle.pot_amount, 15_000);
    assert_eq!(circle.member_count, 0);

    assert_eq!(client.join_circle(&circle_id, &m1), false);
    assert_eq!(client.join_circle(&circle_id, &m2), false);
    assert_eq!(client.join_circle(&circle_id, &m3), true);

    let active_circle = client.get_circle(&circle_id);
    assert_eq!(active_circle.status, CircleStatus::Active);
    assert_eq!(active_circle.current_round, 1);
    assert_eq!(active_circle.round_deadline, 1_120);
    assert_eq!(active_circle.member_count, 3);

    let member1 = client.get_member(&circle_id, &m1);
    assert_eq!(member1.payout_position, 1);
    assert_eq!(member1.reliability_score, 100);
    assert_eq!(member1.debt, 0);
}

#[test]
fn rejects_invalid_circle_parameters() {
    let (_env, client, creator, token) = setup_env();

    let err_small = client
        .try_create_circle(&creator, &token, &1_000, &2, &2_000, &120)
        .unwrap_err()
        .unwrap();
    assert_eq!(err_small, ContractError::InvalidMemberCount);

    let err_large = client
        .try_create_circle(&creator, &token, &1_000, &11, &2_000, &120)
        .unwrap_err()
        .unwrap();
    assert_eq!(err_large, ContractError::InvalidMemberCount);

    let err_amount = client
        .try_create_circle(&creator, &token, &0, &3, &2_000, &120)
        .unwrap_err()
        .unwrap();
    assert_eq!(err_amount, ContractError::InvalidAmount);

    let err_deadline = client
        .try_create_circle(&creator, &token, &1_000, &3, &1_000, &120)
        .unwrap_err()
        .unwrap();
    assert_eq!(err_deadline, ContractError::InvalidDeadline);

    let err_duration = client
        .try_create_circle(&creator, &token, &1_000, &3, &2_000, &59)
        .unwrap_err()
        .unwrap();
    assert_eq!(err_duration, ContractError::InvalidDuration);
}

#[test]
fn rejects_duplicate_late_and_full_joins() {
    let (env, client, creator, token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);
    let m3 = Address::generate(&env);
    let m4 = Address::generate(&env);

    let c1 = client.create_circle(&creator, &token, &1_000, &3, &5_000, &120);
    client.join_circle(&c1, &m1);

    let dup_err = client.try_join_circle(&c1, &m1).unwrap_err().unwrap();
    assert_eq!(dup_err, ContractError::AlreadyMember);

    client.join_circle(&c1, &m2);
    client.join_circle(&c1, &m3);

    let full_err = client.try_join_circle(&c1, &m4).unwrap_err().unwrap();
    assert_eq!(full_err, ContractError::CircleNotOpen);

    let c2 = client.create_circle(&creator, &token, &1_000, &3, &2_000, &120);
    env.ledger().set_timestamp(2_001);

    let late_err = client.try_join_circle(&c2, &m1).unwrap_err().unwrap();
    assert_eq!(late_err, ContractError::DeadlinePassed);
}

fn setup_token_and_circle(
    env: &Env,
    client: &ContractClient<'_>,
    creator: &Address,
    m1: &Address,
    m2: &Address,
    m3: &Address,
    contribution: i128,
    mint_amount: i128,
) -> (Address, u64) {
    let token_addr = env
        .register_stellar_asset_contract_v2(creator.clone())
        .address();
    let admin_client = token::StellarAssetClient::new(env, &token_addr);
    admin_client.mint(m1, &mint_amount);
    admin_client.mint(m2, &mint_amount);
    admin_client.mint(m3, &mint_amount);

    let circle_id = client.create_circle(creator, &token_addr, &contribution, &3, &2_000, &120);
    client.join_circle(&circle_id, m1);
    client.join_circle(&circle_id, m2);
    client.join_circle(&circle_id, m3);

    (token_addr, circle_id)
}

#[test]
fn round_contributions_trigger_automatic_payout_and_complete_circle() {
    let (env, client, creator, _token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);
    let m3 = Address::generate(&env);

    let (token_addr, circle_id) =
        setup_token_and_circle(&env, &client, &creator, &m1, &m2, &m3, 5_000, 15_000);
    let token_client = token::TokenClient::new(&env, &token_addr);

    assert_eq!(client.contribute(&circle_id, &m1), false);
    assert_eq!(
        client.get_member(&circle_id, &m1).contributed_current_round,
        true
    );
    assert_eq!(client.contribute(&circle_id, &m2), false);
    assert_eq!(client.contribute(&circle_id, &m3), true);

    assert_eq!(token_client.balance(&m1), 25_000);
    assert_eq!(token_client.balance(&m2), 10_000);
    assert_eq!(token_client.balance(&m3), 10_000);
    assert_eq!(token_client.balance(&client.address), 0);

    let r2 = client.get_circle(&circle_id);
    assert_eq!(r2.status, CircleStatus::Active);
    assert_eq!(r2.current_round, 2);
    assert_eq!(r2.round_deadline, 1_120);
    assert_eq!(
        client.get_member(&circle_id, &m1).contributed_current_round,
        false
    );

    assert_eq!(client.contribute(&circle_id, &m1), false);
    assert_eq!(client.contribute(&circle_id, &m2), false);
    assert_eq!(client.contribute(&circle_id, &m3), true);
    assert_eq!(token_client.balance(&m2), 20_000);

    assert_eq!(client.contribute(&circle_id, &m1), false);
    assert_eq!(client.contribute(&circle_id, &m2), false);
    assert_eq!(client.contribute(&circle_id, &m3), true);
    assert_eq!(token_client.balance(&m3), 15_000);

    let completed = client.get_circle(&circle_id);
    assert_eq!(completed.status, CircleStatus::Completed);
}

#[test]
fn rejects_invalid_contributions_and_expired_round_deadline() {
    let (env, client, creator, token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);
    let m3 = Address::generate(&env);

    let open_circle = client.create_circle(&creator, &token, &1_000, &3, &2_000, &120);
    client.join_circle(&open_circle, &m1);
    let not_active_err = client
        .try_contribute(&open_circle, &m1)
        .unwrap_err()
        .unwrap();
    assert_eq!(not_active_err, ContractError::CircleNotActive);

    let (token_addr, active_circle) =
        setup_token_and_circle(&env, &client, &creator, &m1, &m2, &m3, 1_000, 5_000);
    let _ = token_addr;

    client.contribute(&active_circle, &m1);
    let dup_err = client
        .try_contribute(&active_circle, &m1)
        .unwrap_err()
        .unwrap();
    assert_eq!(dup_err, ContractError::AlreadyContributed);

    env.ledger().set_timestamp(1_121);
    let late_err = client
        .try_contribute(&active_circle, &m2)
        .unwrap_err()
        .unwrap();
    assert_eq!(late_err, ContractError::RoundDeadlinePassed);
}

#[test]
fn confirm_order_locks_when_all_members_confirm() {
    let (env, client, creator, token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);
    let m3 = Address::generate(&env);

    let circle_id = client.create_circle(&creator, &token, &5_000, &3, &2_000, &120);
    client.join_circle(&circle_id, &m1);
    client.join_circle(&circle_id, &m2);
    client.join_circle(&circle_id, &m3);

    assert_eq!(client.confirm_order(&circle_id, &m1), false);
    assert_eq!(client.get_member(&circle_id, &m1).confirmed_order, true);
    assert_eq!(client.get_circle(&circle_id).order_locked, false);

    assert_eq!(client.confirm_order(&circle_id, &m2), false);
    assert_eq!(client.get_circle(&circle_id).order_locked, false);

    assert_eq!(client.confirm_order(&circle_id, &m3), true);
    assert_eq!(client.get_circle(&circle_id).order_locked, true);
}

#[test]
fn rejects_duplicate_and_non_member_order_confirmations() {
    let (env, client, creator, token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);
    let m3 = Address::generate(&env);
    let outsider = Address::generate(&env);

    let circle_id = client.create_circle(&creator, &token, &5_000, &3, &2_000, &120);
    client.join_circle(&circle_id, &m1);
    client.join_circle(&circle_id, &m2);
    client.join_circle(&circle_id, &m3);

    let outsider_err = client
        .try_confirm_order(&circle_id, &outsider)
        .unwrap_err()
        .unwrap();
    assert_eq!(outsider_err, ContractError::NotAMember);

    client.confirm_order(&circle_id, &m1);
    let dup_err = client
        .try_confirm_order(&circle_id, &m1)
        .unwrap_err()
        .unwrap();
    assert_eq!(dup_err, ContractError::AlreadyConfirmed);
}

#[test]
fn cancel_and_refund_cancels_expired_open_circle_and_refunds() {
    let (env, client, creator, _token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);

    let token_addr = env
        .register_stellar_asset_contract_v2(creator.clone())
        .address();
    let admin_client = token::StellarAssetClient::new(&env, &token_addr);
    admin_client.mint(&m1, &5_000);
    admin_client.mint(&m2, &5_000);

    let now = env.ledger().timestamp();
    let join_deadline = now + 1_000;
    let circle_id = client.create_circle(&creator, &token_addr, &2_000, &3, &join_deadline, &120);
    client.join_circle(&circle_id, &m1);
    client.join_circle(&circle_id, &m2);

    let token_client = token::TokenClient::new(&env, &token_addr);
    token_client.transfer(&m1, &client.address, &2_000);

    env.ledger().set_timestamp(join_deadline + 1);
    client.cancel_and_refund(&circle_id, &creator);

    assert_eq!(
        client.get_circle(&circle_id).status,
        CircleStatus::Cancelled
    );
    assert_eq!(token_client.balance(&m1), 5_000);
    assert_eq!(token_client.balance(&client.address), 0);
}

#[test]
fn rejects_premature_or_non_open_cancel_and_refund() {
    let (env, client, creator, token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);
    let m3 = Address::generate(&env);

    let now = env.ledger().timestamp();
    let join_deadline = now + 1_000;

    let open_circle = client.create_circle(&creator, &token, &1_000, &3, &join_deadline, &120);
    client.join_circle(&open_circle, &m1);

    let early_err = client
        .try_cancel_and_refund(&open_circle, &creator)
        .unwrap_err()
        .unwrap();
    assert_eq!(early_err, ContractError::DeadlineNotReached);

    let active_circle = client.create_circle(&creator, &token, &1_000, &3, &join_deadline, &120);
    client.join_circle(&active_circle, &m1);
    client.join_circle(&active_circle, &m2);
    client.join_circle(&active_circle, &m3);

    env.ledger().set_timestamp(join_deadline + 1);
    let active_err = client
        .try_cancel_and_refund(&active_circle, &creator)
        .unwrap_err()
        .unwrap();
    assert_eq!(active_err, ContractError::CircleNotOpen);
}

#[test]
fn settle_missed_records_debt_lowers_reliability_and_blocks_new_join() {
    let (env, client, creator, token) = setup_env();
    let m1 = Address::generate(&env);
    let m2 = Address::generate(&env);
    let m3 = Address::generate(&env);
    let caller = Address::generate(&env);

    let start_ts = env.ledger().timestamp();
    let join_deadline = start_ts + 1_000;
    let circle_id = client.create_circle(&creator, &token, &2_500, &3, &join_deadline, &120);
    client.join_circle(&circle_id, &m1);
    client.join_circle(&circle_id, &m2);
    client.join_circle(&circle_id, &m3);

    let circle = client.get_circle(&circle_id);
    assert_eq!(circle.round_deadline, env.ledger().timestamp() + 120);
    assert_eq!(circle.grace_period, 30);

    let cutoff = circle.round_deadline + circle.grace_period;
    env.ledger().set_timestamp(cutoff);
    let early_err = client
        .try_settle_missed(&circle_id, &caller, &m2)
        .unwrap_err()
        .unwrap();
    assert_eq!(early_err, ContractError::GracePeriodNotElapsed);

    env.ledger().set_timestamp(cutoff + 1);
    client.settle_missed(&circle_id, &caller, &m2);

    let m2_info = client.get_member(&circle_id, &m2);
    assert_eq!(m2_info.debt, 2_500);
    assert_eq!(m2_info.reliability_score, 85);

    let dup_err = client
        .try_settle_missed(&circle_id, &caller, &m2)
        .unwrap_err()
        .unwrap();
    assert_eq!(dup_err, ContractError::AlreadyContributedOrSettled);

    env.ledger().set_timestamp(cutoff + 50);
    let new_circle = client.create_circle(&creator, &token, &1_000, &3, &(cutoff + 5_000), &120);
    let debt_err = client
        .try_join_circle(&new_circle, &m2)
        .unwrap_err()
        .unwrap();
    assert_eq!(debt_err, ContractError::HasOutstandingDebt);
}
