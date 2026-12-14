export type User = {
  username: string;
  password: string;
};

const PASSWORD = 'secret_sauce';

/** Public demo accounts documented on the Sauce Demo login page. */
export const Users = {
  standard: { username: 'standard_user', password: PASSWORD },
  lockedOut: { username: 'locked_out_user', password: PASSWORD },
  problem: { username: 'problem_user', password: PASSWORD },
  performanceGlitch: { username: 'performance_glitch_user', password: PASSWORD },
  empty: { username: '', password: '' },
} as const satisfies Record<string, User>;
