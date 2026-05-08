/**
 * Pagination utilities for handling paginated queries
 */

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;

/**
 * Validate and normalize pagination parameters
 */
export function normalizePaginationParams(
  page?: number,
  limit?: number
): { page: number; limit: number; offset: number } {
  const normalizedPage = Math.max(1, Math.floor(page ?? 1));
  const normalizedLimit = Math.min(
    Math.max(1, Math.floor(limit ?? DEFAULT_PAGE_LIMIT)),
    MAX_PAGE_LIMIT
  );
  const offset = (normalizedPage - 1) * normalizedLimit;

  return {
    page: normalizedPage,
    limit: normalizedLimit,
    offset,
  };
}

/**
 * Calculate pagination metadata
 */
export function calculatePaginationMetadata(
  page: number,
  limit: number,
  total: number
) {
  const totalPages = Math.ceil(total / limit);
  const hasMore = page < totalPages;

  return {
    page,
    limit,
    total,
    totalPages,
    hasMore,
  };
}

/**
 * Create a paginated result
 */
export function createPaginatedResult<T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): PaginatedResult<T> {
  return {
    data,
    pagination: calculatePaginationMetadata(page, limit, total),
  };
}
