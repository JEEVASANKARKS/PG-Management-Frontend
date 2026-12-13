import { ChangeRequestStatus } from '@core/models';

export function canTransitionApproval(from: ChangeRequestStatus, to: ChangeRequestStatus): boolean {
  if (from !== 'pending') return false;
  return to === 'approved' || to === 'rejected' || to === 'withdrawn';
}

export function canManagerWithdraw(status: ChangeRequestStatus, requesterId: string, userId: string): boolean {
  return status === 'pending' && requesterId === userId;
}
