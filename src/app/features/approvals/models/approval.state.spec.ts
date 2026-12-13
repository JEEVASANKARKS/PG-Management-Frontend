import { canManagerWithdraw, canTransitionApproval } from './approval.state';

describe('approval state machine', () => {
  it('allows all decisions only from pending', () => {
    expect(canTransitionApproval('pending', 'approved')).toBe(true);
    expect(canTransitionApproval('pending', 'rejected')).toBe(true);
    expect(canTransitionApproval('pending', 'withdrawn')).toBe(true);
    expect(canTransitionApproval('approved', 'rejected')).toBe(false);
  });

  it('allows only the requesting manager to withdraw', () => {
    expect(canManagerWithdraw('pending', 'usr_manager_a', 'usr_manager_a')).toBe(true);
    expect(canManagerWithdraw('pending', 'usr_manager_a', 'usr_manager_b')).toBe(false);
  });
});
