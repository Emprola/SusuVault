use soroban_sdk::{contracttype, Address};

#[contracttype]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum CircleStatus {
    Open,
    Active,
    Completed,
    Cancelled,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CircleInfo {
    pub id: u64,
    pub creator: Address,
    pub token: Address,
    pub contribution_amount: i128,
    pub max_members: u32,
    pub member_count: u32,
    pub join_deadline: u64,
    pub round_duration: u64,
    pub current_round: u32,
    pub round_deadline: u64,
    pub grace_period: u64,
    pub pot_amount: i128,
    pub status: CircleStatus,
    pub order_locked: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MemberInfo {
    pub address: Address,
    pub payout_position: u32,
    pub confirmed_order: bool,
    pub contributed_current_round: bool,
    pub holdback_amount: i128,
    pub debt: i128,
    pub reliability_score: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    CircleCounter,
    Circle(u64),
    Member(u64, Address),
    CircleMembers(u64),
    MemberDebt(Address),
    MemberReliability(Address),
    RoundSettled(u64, u32, Address),
}
