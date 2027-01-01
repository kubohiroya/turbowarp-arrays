export class ArrayError extends Error {
    constructor(code, message) {
        super(message);
        this.code = code;
        this.name = 'ArrayError';
    }
}
export const textOf = (error) => error instanceof ArrayError ? `${error.code}: ${error.message}` : `UNAVAILABLE: ${error instanceof Error ? error.message : String(error)}`;
/** Reads an argument that has to be a whole number in a range. */
export function whole(value, least, most, name) {
    const number = typeof value === 'string' && !value.trim() ? NaN : Number(value);
    if (!Number.isInteger(number) || number < least || number > most) {
        throw new ArrayError('INVALID_INPUT', `${name} must be a whole number from ${least} to ${most}, not ${String(value) || 'empty'}.`);
    }
    return number;
}
