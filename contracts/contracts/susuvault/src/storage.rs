use soroban_sdk::{Address, Env, Vec};

use crate::errors::ContractError;
use crate::types::{CircleInfo, DataKey, MemberInfo};

const DEFAULT_RELIABILITY: u32 = 100;

pub(crate) fn next_circle_id(env: &Env) -> u64 {
    let current: u64 = env
        .storage()
        .instance()
        .get(&DataKey::CircleCounter)
        .unwrap_or(0);
    let next = current + 1;
    env.storage().instance().set(&DataKey::CircleCounter, &next);
    next
}

pub(crate) fn save_circle(env: &Env, circle: &CircleInfo) {
    env.storage()
        .persistent()
        .set(&DataKey::Circle(circle.id), circle);
}

pub(crate) fn load_circle(env: &Env, circle_id: u64) -> Result<CircleInfo, ContractError> {
    env.storage()
        .persistent()
        .get(&DataKey::Circle(circle_id))
        .ok_or(ContractError::CircleNotFound)
}

pub(crate) fn has_member(env: &Env, circle_id: u64, member: &Address) -> bool {
    env.storage()
        .persistent()
        .has(&DataKey::Member(circle_id, member.clone()))
}

pub(crate) fn save_member(env: &Env, circle_id: u64, member_info: &MemberInfo) {
    env.storage().persistent().set(
        &DataKey::Member(circle_id, member_info.address.clone()),
        member_info,
    );
}

pub(crate) fn load_member(
    env: &Env,
    circle_id: u64,
    member: &Address,
) -> Result<MemberInfo, ContractError> {
    env.storage()
        .persistent()
        .get(&DataKey::Member(circle_id, member.clone()))
        .ok_or(ContractError::NotAMember)
}

pub(crate) fn get_member_debt(env: &Env, member: &Address) -> i128 {
    env.storage()
        .persistent()
        .get(&DataKey::MemberDebt(member.clone()))
        .unwrap_or(0)
}

pub(crate) fn get_member_reliability(env: &Env, member: &Address) -> u32 {
    env.storage()
        .persistent()
        .get(&DataKey::MemberReliability(member.clone()))
        .unwrap_or(DEFAULT_RELIABILITY)
}

pub(crate) fn load_circle_members(env: &Env, circle_id: u64) -> Vec<Address> {
    env.storage()
        .persistent()
        .get(&DataKey::CircleMembers(circle_id))
        .unwrap_or_else(|| Vec::new(env))
}

pub(crate) fn add_circle_member(env: &Env, circle_id: u64, member: &Address) {
    let mut members = load_circle_members(env, circle_id);
    members.push_back(member.clone());
    env.storage()
        .persistent()
        .set(&DataKey::CircleMembers(circle_id), &members);
}

pub(crate) fn set_member_debt(env: &Env, member: &Address, debt: i128) {
    env.storage()
        .persistent()
        .set(&DataKey::MemberDebt(member.clone()), &debt);
}

pub(crate) fn set_member_reliability(env: &Env, member: &Address, reliability_score: u32) {
    env.storage().persistent().set(
        &DataKey::MemberReliability(member.clone()),
        &reliability_score,
    );
}

pub(crate) fn is_round_settled(env: &Env, circle_id: u64, round: u32, member: &Address) -> bool {
    env.storage()
        .persistent()
        .has(&DataKey::RoundSettled(circle_id, round, member.clone()))
}

pub(crate) fn mark_round_settled(env: &Env, circle_id: u64, round: u32, member: &Address) {
    env.storage().persistent().set(
        &DataKey::RoundSettled(circle_id, round, member.clone()),
        &true,
    );
}
