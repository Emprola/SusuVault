import type { SusuState } from "./types";

export const INITIAL_STATE: SusuState = {
  user: {
    name: "",
    email: "",
    phone: "",
    walletAddress: "",
  },
  walletBalance: 0,
  pendingBalance: 0,
  totalActiveSavings: 0,
  lockedFunds: [],
  circles: [],
  transactions: [],
  notifications: [],
};