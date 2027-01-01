import { ArrayError } from './errors.js';
/** The kinds of numbers that blocks can read and write. */
export const KINDS = {
    f64: Float64Array, f32: Float32Array, i32: Int32Array, u32: Uint32Array,
    i16: Int16Array, u16: Uint16Array, i8: Int8Array, u8: Uint8Array, color: Uint8ClampedArray
};
/** By tag and not by class, so that arrays of another window count as well. */
const NAMES = {
    ...Object.fromEntries(Object.entries(KINDS).map(([kind, { name }]) => [name, kind])), BigInt64Array: 'i64', BigUint64Array: 'u64'
};
const tagOf = (array) => Object.prototype.toString.call(array).slice(8, -1);
export const kindOf = (array) => NAMES[tagOf(array)];
export const isNumberArray = (value) => ArrayBuffer.isView(value) && Object.hasOwn(NAMES, tagOf(value));
export const isPlain = (array) => Object.hasOwn(KINDS, kindOf(array));
/** Whether the array is all there is in its memory, so that the memory can be handed on with it. */
export const isWhole = ({ buffer, byteLength }) => tagOf(buffer) === 'ArrayBuffer' && buffer.byteLength === byteLength;
export function toKind(value) {
    if (typeof value === 'string' && Object.hasOwn(KINDS, value))
        return value;
    throw new ArrayError('INVALID_INPUT', `There is no type ${String(value)}. Use one of ${Object.keys(KINDS).join(', ')}.`);
}
export function checkShape(shape, length) {
    const fits = shape.length >= 1 && shape.length <= 3 && shape.every((size) => Number.isSafeInteger(size) && size >= 0) &&
        shape.reduce((product, size) => product * size, 1) === length;
    if (!fits)
        throw new ArrayError('SHAPE', `${length} numbers do not have the shape ${shape.join(' x ')}.`);
    return Object.freeze([...shape]);
}
/** How many numbers a row has. In a one-dimensional array each number is a row. */
export const rowSize = (shape) => shape.slice(1).reduce((product, size) => product * size, 1);
export const isPicture = (shape) => shape.length === 3 && shape[2] === 4;
