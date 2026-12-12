import { ListQuery } from '@core/http';
import { Page, paginate } from '@core/utils';

export interface ListOptions<T> {
  search?: (item: T) => string;
  filters?: Record<string, (item: T, value: string) => boolean>;
  propertyId?: (item: T) => string | undefined;
  sorters?: Record<string, (left: T, right: T) => number>;
}

export function applyListQuery<T>(items: readonly T[], query: ListQuery, options: ListOptions<T> = {}): Page<T> {
  let result = [...items];
  if (query.q && options.search) {
    const search = query.q.toLocaleLowerCase();
    result = result.filter((item) => options.search?.(item).toLocaleLowerCase().includes(search));
  }
  if (query.propertyId && options.propertyId) {
    result = result.filter((item) => options.propertyId?.(item) === query.propertyId);
  }
  for (const [key, value] of Object.entries(query.filters)) {
    const filter = options.filters?.[key];
    if (filter) result = result.filter((item) => filter(item, value));
  }
  if (query.sort && options.sorters) {
    const descending = query.sort.startsWith('-');
    const key = descending ? query.sort.slice(1) : query.sort;
    const sorter = options.sorters[key];
    if (sorter) result.sort((left, right) => (descending ? -1 : 1) * sorter(left, right));
  }
  return paginate(result, query.page, query.pageSize);
}
