use soroban_sdk::contracterror;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum ContractError {
    InvalidMemberCount = 1,
    InvalidAmount = 2,
    InvalidDeadline = 3,
    InvalidDuration = 4,
    CircleNotFound = 5,
    CircleNotOpen = 6,
    DeadlinePassed = 7,
    CircleFull = 8,
    AlreadyMember = 9,
    HasOutstandingDebt = 10,
    NotAMember = 11,
    CircleNotActive = 12,
    AlreadyContributed = 13,
    RoundDeadlinePassed = 14,
    RecipientNotFound = 15,
    InvalidCircleState = 16,
    AlreadyConfirmed = 17,
    DeadlineNotReached = 18,
    GracePeriodNotElapsed = 19,
    AlreadyContributedOrSettled = 20,
}
