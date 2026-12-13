import { canReopenComplaint, canTransitionComplaint } from './complaint.state';

describe('complaint state machine', () => {
  it('allows only the linear status transitions', () => {
    expect(canTransitionComplaint('open', 'in_progress')).toBe(true);
    expect(canTransitionComplaint('in_progress', 'resolved')).toBe(true);
    expect(canTransitionComplaint('resolved', 'closed')).toBe(true);
    expect(canTransitionComplaint('open', 'resolved')).toBe(false);
  });

  it('allows reopen once after resolved', () => {
    expect(canReopenComplaint('resolved', 0)).toBe(true);
    expect(canReopenComplaint('resolved', 1)).toBe(false);
    expect(canReopenComplaint('open', 0)).toBe(false);
    expect(canTransitionComplaint('closed', 'open')).toBe(false);
  });
});
