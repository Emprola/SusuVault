#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, Ledger},
    Address, Env,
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
