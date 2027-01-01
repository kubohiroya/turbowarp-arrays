/** The codes stay the same in later versions, so that projects can compare them. */
export type ArrayErrorCode = 'INVALID_INPUT' | 'NOT_FOUND' | 'SHAPE' | 'LENT' | 'MOVED' | 'LOST' | 'LIMIT' | 'UNAVAILABLE';

export class ArrayError extends Error {
  public constructor(public readonly code: ArrayErrorCode, message: string) {
    super(message);
    this.name = 'ArrayError';
  }
}

export const textOf = (error: unknown): string =>
  error instanceof ArrayError ? `${error.code}: ${error.message}` : `UNAVAILABLE: ${error instanceof Error ? error.message : String(error)}`;

/** Reads an argument that has to be a whole number in a range. */
export function whole(value: unknown, least: number, most: number, name: string): number {
  const number = typeof value === 'string' && !value.trim() ? NaN : Number(value);
  if (!Number.isInteger(number) || number < least || number > most) {
    throw new ArrayError('INVALID_INPUT', `${name} must be a whole number from ${least} to ${most}, not ${String(value) || 'empty'}.`);
  }
  return number;
}
