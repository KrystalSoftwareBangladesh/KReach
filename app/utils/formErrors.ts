/**
 * Splits an API failure into messages for the fields a form shows and one
 * general message, so no error is silently dropped.
 */
export function formErrors(failure: unknown, shown: string[]) {
  const error = toApiError(failure);
  const fields: Record<string, string> = {};
  const rest: string[] = [];
  for (const [name, message] of Object.entries(error.fieldErrors)) {
    if (shown.includes(name)) fields[name] = message;
    else rest.push(message);
  }
  const hasFields = Object.keys(fields).length > 0;
  return { fields, message: rest.join(' ') || (hasFields ? '' : error.message) };
}
