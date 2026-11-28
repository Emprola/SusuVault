#![no_std]

mod circle;
mod errors;
mod storage;
mod types;

use soroban_sdk::{contract, contractimpl, Address, Env};

pub use errors::ContractError;
pub use types::{CircleInfo, CircleStatus, MemberInfo};

#[contract]
pub struct Contract;

#[contractimpl]
impl Contract {
    pub fn create_circle(
        env: Env,
        creator: Address,
        token: Address,
        contribution: i128,
        max_members: u32,
        join_deadline: u64,
        round_duration: u64,
    ) -> Result<u64, ContractError> {
        circle::create_circle(
            &env,
            creator,
            token,
            contribution,
            max_members,
            join_deadline,
            round_duration,
        )
    }

    pub fn join_circle(env: Env, circle_id: u64, member: Address) -> Result<bool, ContractError> {
        circle::join_circle(&env, circle_id, member)
    }

    pub fn get_circle(env: Env, circle_id: u64) -> Result<CircleInfo, ContractError> {
        circle::get_circle(&env, circle_id)
    }

    pub fn get_member(
        env: Env,
        circle_id: u64,
        member: Address,
    ) -> Result<MemberInfo, ContractError> {
        circle::get_member(&env, circle_id, member)
    }

    pub fn contribute(env: Env, circle_id: u64, member: Address) -> Result<bool, ContractError> {
        circle::contribute(&env, circle_id, member)
    }

    pub fn confirm_order(env: Env, circle_id: u64, member: Address) -> Result<bool, ContractError> {
        circle::confirm_order(&env, circle_id, member)
    }

    pub fn cancel_and_refund(
        env: Env,
        circle_id: u64,
        caller: Address,
    ) -> Result<(), ContractError> {
        circle::cancel_and_refund(&env, circle_id, caller)
    }

    pub fn settle_missed(
        env: Env,
        circle_id: u64,
        caller: Address,
        defaulter: Address,
    ) -> Result<(), ContractError> {
        circle::settle_missed(&env, circle_id, caller, defaulter)
    }
}

#[cfg(test)]
mod test;
