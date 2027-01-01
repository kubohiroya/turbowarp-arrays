import { type ArraysPort } from './table.js';
/** Other extensions find the arrays under this key of the VM's runtime. */
export declare const ARRAYS_PORT: unique symbol;
export interface ArraysRuntime {
    on?(event: string, listener: (target?: {
        id: string;
    }) => void): unknown;
}
/**
 * Gives the one table of this VM, and makes it if there is none. Each extension that uses arrays carries this function
 * and calls it, so the order in which they are loaded does not matter. Whoever makes the table also cleans it up.
 */
export declare function installArrays(runtime: ArraysRuntime): ArraysPort;
export { ArrayError, type ArrayErrorCode } from './errors.js';
export type { AdoptOptions, ArrayInfo, ArrayRef, ArraysPort, ArrayState, Loan, ShapedArray } from './table.js';
export type { Kind, NumberArray, PlainArray, Shape } from './types.js';
