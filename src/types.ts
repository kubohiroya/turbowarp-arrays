import {ArrayError} from './errors.js';

/** The kinds of numbers that blocks can read and write. */
export const KINDS = {
  f64: Float64Array, f32: Float32Array, i32: Int32Array, u32: Uint32Array,
  i16: Int16Array, u16: Uint16Array, i8: Int8Array, u8: Uint8Array, color: Uint8ClampedArray
} as const;
export type Kind = keyof typeof KINDS;

export type PlainArray =
  | Float64Array<ArrayBuffer> | Float32Array<ArrayBuffer> | Int32Array<ArrayBuffer> | Uint32Array<ArrayBuffer>
  | Int16Array<ArrayBuffer> | Uint16Array<ArrayBuffer> | Int8Array<ArrayBuffer> | Uint8Array<ArrayBuffer> | Uint8ClampedArray<ArrayBuffer>;
/** Other extensions can keep 64-bit integers, too. Blocks cannot read them, as their numbers would not be exact. */
export type NumberArray = PlainArray | BigInt64Array<ArrayBuffer> | BigUint64Array<ArrayBuffer>;

/** `[length]`, `[rows, columns]`, or `[height, width, 4]` for a picture. The numbers of a row are next to each other. */
export type Shape = readonly number[];

/** By tag and not by class, so that arrays of another window count as well. */
const NAMES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.entries(KINDS).map(([kind, {name}]) => [name, kind])), BigInt64Array: 'i64', BigUint64Array: 'u64'
};
const tagOf = (array: object) => Object.prototype.toString.call(array).slice(8, -1);

export const kindOf = (array: NumberArray): Kind | 'i64' | 'u64' => NAMES[tagOf(array)] as Kind | 'i64' | 'u64';
export const isNumberArray = (value: unknown): value is NumberArray => ArrayBuffer.isView(value) && Object.hasOwn(NAMES, tagOf(value));
export const isPlain = (array: NumberArray): array is PlainArray => Object.hasOwn(KINDS, kindOf(array));

/** Whether the array is all there is in its memory, so that the memory can be handed on with it. */
export const isWhole = ({buffer, byteLength}: NumberArray): boolean => tagOf(buffer) === 'ArrayBuffer' && buffer.byteLength === byteLength;

export function toKind(value: unknown): Kind {
  if (typeof value === 'string' && Object.hasOwn(KINDS, value)) return value as Kind;
  throw new ArrayError('INVALID_INPUT', `There is no type ${String(value)}. Use one of ${Object.keys(KINDS).join(', ')}.`);
}

export function checkShape(shape: Shape, length: number): Shape {
  const fits = shape.length >= 1 && shape.length <= 3 && shape.every((size) => Number.isSafeInteger(size) && size >= 0) &&
    shape.reduce((product, size) => product * size, 1) === length;
  if (!fits) throw new ArrayError('SHAPE', `${length} numbers do not have the shape ${shape.join(' x ')}.`);
  return Object.freeze([...shape]);
}

/** How many numbers a row has. In a one-dimensional array each number is a row. */
export const rowSize = (shape: Shape): number => shape.slice(1).reduce((product, size) => product * size, 1);
export const isPicture = (shape: Shape): boolean => shape.length === 3 && shape[2] === 4;
