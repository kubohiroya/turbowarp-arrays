import { kindOf, type NumberArray, type Shape } from './types.js';
/** Stands for an array in variables, events and results. Two equal references are the same array. */
export type ArrayRef = Readonly<{
    $array: string;
}>;
export type ArrayState = 'ready' | 'lent' | 'moved' | 'lost';
export interface ArrayInfo {
    readonly state: ArrayState;
    readonly type: ReturnType<typeof kindOf>;
    readonly shape: Shape;
    readonly length: number;
    readonly byteLength: number;
}
export interface ShapedArray {
    readonly array: NumberArray;
    readonly shape: Shape;
}
export interface AdoptOptions {
    /** One dimension if left out. */
    readonly shape?: Shape | undefined;
    /** The id of a sprite or clone. The array goes together with it. */
    readonly owner?: string | undefined;
    /** `run`, the default, ends with the stop button and the green flag. `project` stays until another project is loaded. */
    readonly keep?: 'run' | 'project' | undefined;
}
/** Only who has borrowed an array can give it back, and only once. */
export interface Loan extends ShapedArray {
    /** Another array can come back. Without a shape it keeps the old one if the length is the same. */
    restore(array: NumberArray, shape?: Shape): void;
    /** The array will not come back. */
    lose(): void;
}
/** What other extensions use. Later versions only add to it. */
export interface ArraysPort {
    readonly version: 1;
    /** Takes the array over: the caller must not use it any more. A part of a larger memory is copied. */
    adopt(array: NumberArray, options?: AdoptOptions): ArrayRef;
    /** For reading at once. Do not change or keep it. */
    read(ref: ArrayRef): ShapedArray;
    /** For changing the numbers at once. Do not keep it. */
    edit(ref: ArrayRef): ShapedArray;
    reshape(ref: ArrayRef, shape: Shape): void;
    /** Undefined if there is no such array. Says what became of one that was given away. */
    info(ref: ArrayRef): ArrayInfo | undefined;
    /** Gives the array away for good. */
    take(ref: ArrayRef): ShapedArray;
    /** Gives the array away until the loan is ended. */
    lend(ref: ArrayRef): Loan;
    release(ref: ArrayRef): boolean;
    /** Reads what a block was given. */
    parse(value: unknown): ArrayRef;
}
export declare const MAX_BYTES: number;
export declare const MAX_ARRAYS = 4096;
/** An array has exactly one owner at a time: this table or whoever took or borrowed it. */
export declare class ArrayTable implements ArraysPort {
    private readonly maxBytes;
    readonly version = 1;
    private readonly all;
    private readonly gone;
    /** Variables are saved with the project. So a reference of another visit must not name an array of this one. */
    private readonly visit;
    private used;
    private nextId;
    constructor(maxBytes?: number);
    /** Bytes of all arrays that are here or lent. */
    get bytes(): number;
    get count(): number;
    adopt(given: NumberArray, { shape, owner, keep }?: AdoptOptions): ArrayRef;
    read(ref: ArrayRef): ShapedArray;
    edit(ref: ArrayRef): ShapedArray;
    reshape(ref: ArrayRef, shape: Shape): void;
    info(ref: ArrayRef): ArrayInfo | undefined;
    take(ref: ArrayRef): ShapedArray;
    lend(ref: ArrayRef): Loan;
    release(ref: ArrayRef): boolean;
    parse(value: unknown): ArrayRef;
    releaseOwner(owner: string): void;
    endRun(): void;
    clear(): void;
    private ready;
    private useUp;
    private remove;
}
