import { ID } from '@core/models';

export const ID_PREFIXES = [
  'prop',
  'flr',
  'room',
  'bed',
  'pkg',
  'ten',
  'alloc',
  'bill',
  'usr',
  'req',
  'notif',
  'audit',
] as const;
export type IdPrefix = (typeof ID_PREFIXES)[number];

export function createId(prefix: IdPrefix, randomSource: () => string = () => crypto.randomUUID()): ID {
  return `${prefix}_${randomSource()}`;
}
