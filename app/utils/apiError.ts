const UNREACHABLE = 'Cannot reach the server. Check your connection and try again.';
const UNEXPECTED = 'Something went wrong. Please try again.';

/** An API failure, from the shape `{success, message, errors}`. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status; 0 when the server could not be reached. */
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  const { status, data } = (error ?? {}) as {
    status?: number;
    data?: { message?: string; errors?: Record<string, unknown> };
  };
  if (!status) return new ApiError(UNREACHABLE, 0);

  const fields: Record<string, string> = {};
  flatten(data?.errors ?? {}, '', fields);
  return new ApiError(data?.message || UNEXPECTED, status, fields);
}

/** Nested errors become `consent.source`; a list keeps its first message. */
function flatten(errors: object, prefix: string, into: Record<string, string>) {
  for (const [name, value] of Object.entries(errors)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (first && typeof first === 'object') flatten(first, `${prefix}${name}.`, into);
    else into[`${prefix}${name}`] = String(first);
  }
}
