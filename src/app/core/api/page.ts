/** One page of a list from the backend. The first page is number 0. */
export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

/** People read ?page=1 in the URL as the first page. A wrong number becomes 1. */
export function toPageNumber(value: unknown): number {
  return Math.max(1, Math.floor(Number(value)) || 1);
}
