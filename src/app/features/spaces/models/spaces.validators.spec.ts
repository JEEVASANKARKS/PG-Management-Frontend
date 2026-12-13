import { validateBed, validateFloor, validateRoom } from './spaces.validators';

describe('space validators', () => {
  it('validates floor and bed fields', () => {
    expect(validateFloor('', 0)['label']).toBeTruthy();
    expect(validateFloor('Floor 5', 5)).toEqual({});
    expect(validateBed('')['label']).toBeTruthy();
  });

  it('prevents more bed labels than room capacity', () => {
    expect(validateRoom('Room A', 2, ['A', 'B', 'C'])['bedLabels']).toBeTruthy();
  });
});
