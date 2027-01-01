/** The codes stay the same in later versions, so that projects can compare them. */
export type ArrayErrorCode = 'INVALID_INPUT' | 'NOT_FOUND' | 'SHAPE' | 'LENT' | 'MOVED' | 'LOST' | 'LIMIT' | 'UNAVAILABLE';
export declare class ArrayError extends Error {
    readonly code: ArrayErrorCode;
    constructor(code: ArrayErrorCode, message: string);
}
export declare const textOf: (error: unknown) => string;
/** Reads an argument that has to be a whole number in a range. */
export declare function whole(value: unknown, least: number, most: number, name: string): number;
