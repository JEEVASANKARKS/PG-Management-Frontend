export interface Page<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): Page<T> {
  const safePage = Math.max(1, page);
  const safePageSize = Math.max(1, pageSize);
  const start = (safePage - 1) * safePageSize;
  return {
    data: items.slice(start, start + safePageSize),
    meta: { page: safePage, pageSize: safePageSize, total: items.length },
  };
}

export function sortBy<T>(items: readonly T[], selector: (item: T) => string | number): T[] {
  return [...items].sort((left, right) => {
    const leftValue = selector(left);
    const rightValue = selector(right);
    return leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
  });
}

export function groupBy<T, K extends string | number>(items: readonly T[], selector: (item: T) => K): Map<K, T[]> {
  return items.reduce((groups, item) => {
    const key = selector(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
    return groups;
  }, new Map<K, T[]>());
}
