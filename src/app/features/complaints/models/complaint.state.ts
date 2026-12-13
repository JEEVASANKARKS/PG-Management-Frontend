import { ComplaintStatus } from '@core/models';

export function canTransitionComplaint(from: ComplaintStatus, to: ComplaintStatus): boolean {
  if (from === 'open') return to === 'in_progress';
  if (from === 'in_progress') return to === 'resolved';
  if (from === 'resolved') return to === 'closed';
  return false;
}

export function canReopenComplaint(status: ComplaintStatus, reopenedCount: number): boolean {
  return status === 'resolved' && reopenedCount < 1;
}
