export interface ListQuery {
  page: number;
  pageSize: number;
  q?: string;
  sort?: string;
  filters: Record<string, string>;
  propertyId?: string;
}

export const DEFAULT_LIST_QUERY: ListQuery = {
  filters: {},
  page: 1,
  pageSize: 10,
};
