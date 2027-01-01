import { type Kind, type NumberArray, type PlainArray, type Shape } from './types.js';
export interface Plain {
    readonly array: PlainArray;
    readonly shape: Shape;
}
export type Operation = 'add' | 'subtract' | 'multiply' | 'divide' | 'min' | 'max';
export type Summary = 'sum' | 'mean' | 'max' | 'min' | 'maxAt' | 'minAt';
/** More would stop the project for too long, as all of it becomes text. */
export declare const MAX_JSON = 100000;
export declare function plain({ array, shape }: {
    array: NumberArray;
    shape: Shape;
}): Plain;
/** Empty text and other words are not taken for 0, as Scratch would do. */
export declare function toNumber(value: unknown, name: string): number;
/** Numbers that do not fit wrap around, and `color` stops at 0 and 255. It is how JavaScript fills typed arrays. */
export declare const convert: (numbers: ArrayLike<number>, kind: Kind) => PlainArray;
/** Reads `[1,2]`, rows such as `[[1,2],[3,4]]`, or rows of rows. */
export declare function fromJson(given: unknown, kind: Kind): Plain;
export declare function toJson({ array, shape }: Plain): string;
export declare function copyRows({ array, shape }: Plain, from: number, count: number): Plain;
/** A one-dimensional source can fill several rows. */
export declare function writeRows(into: Plain, source: Plain, from: number): void;
/** Changes the array. Each operation has a loop of its own, as a function call for each number would be slow. */
export declare function apply({ array, shape }: Plain, operation: Operation, by: number | Plain): void;
/** The first of several equal numbers counts for the places. */
export declare function summarize({ array, shape }: Plain, what: Summary): number;
export declare function same(a: Plain, b: Plain): boolean;
