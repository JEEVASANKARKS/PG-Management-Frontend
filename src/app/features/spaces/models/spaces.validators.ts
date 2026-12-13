export function validateFloor(label: string, level: number): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!label.trim()) errors['label'] = 'Floor label is required.';
  if (!Number.isInteger(level) || level < 1) errors['level'] = 'Level must be a positive number.';
  return errors;
}

export function validateRoom(name: string, capacity: number, bedLabels: string[]): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!name.trim()) errors['name'] = 'Room name is required.';
  if (!Number.isInteger(capacity) || capacity < 1) errors['capacity'] = 'Capacity must be a positive number.';
  if (bedLabels.length > capacity) errors['bedLabels'] = 'Bed labels cannot exceed room capacity.';
  return errors;
}

export function validateBed(label: string): Record<string, string> {
  return label.trim() ? {} : { label: 'Bed label is required.' };
}
