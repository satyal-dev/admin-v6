export type SortDirection = 'asc' | 'desc';

export interface SortState {
  column: string | null;
  direction: SortDirection | null;
}

export const cycleSortState = (current: SortState, column: string): SortState => {
  if (current.column !== column) {
    return { column, direction: 'asc' };
  }
  if (current.direction === 'asc') {
    return { column, direction: 'desc' };
  }
  return { column: null, direction: null };
};

const normalizeValue = (value: string | number | null | undefined) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return value.toLowerCase();
  return '';
};

export const sortByColumn = <T>(
  items: T[],
  state: SortState,
  accessors: Record<string, (item: T) => string | number | null | undefined>
) => {
  if (!state.column || !state.direction) return items;
  const accessor = accessors[state.column];
  if (!accessor) return items;

  const multiplier = state.direction === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    const aValue = normalizeValue(accessor(a));
    const bValue = normalizeValue(accessor(b));

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return (aValue - bValue) * multiplier;
    }
    const aString = String(aValue).toLowerCase();
    const bString = String(bValue).toLowerCase();
    if (aString < bString) return -1 * multiplier;
    if (aString > bString) return 1 * multiplier;
    return 0;
  });
};
