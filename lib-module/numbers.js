import { ArrayError } from './errors.js';
import { isPicture, isPlain, KINDS, rowSize } from './types.js';
/** More would stop the project for too long, as all of it becomes text. */
export const MAX_JSON = 100000;
export function plain({ array, shape }) {
    if (!isPlain(array))
        throw new ArrayError('INVALID_INPUT', 'Blocks cannot read 64-bit integers.');
    return { array, shape };
}
/** Empty text and other words are not taken for 0, as Scratch would do. */
export function toNumber(value, name) {
    const number = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN;
    if (Number.isNaN(number))
        throw new ArrayError('INVALID_INPUT', `${name} is not a number.`);
    return number;
}
/** Numbers that do not fit wrap around, and `color` stops at 0 and 255. It is how JavaScript fills typed arrays. */
export const convert = (numbers, kind) => KINDS[kind].from(numbers);
/** Reads `[1,2]`, rows such as `[[1,2],[3,4]]`, or rows of rows. */
export function fromJson(given, kind) {
    const shape = [];
    for (let level = given; Array.isArray(level); level = level[0])
        shape.push(level.length);
    if (!shape.length)
        throw new ArrayError('INVALID_INPUT', 'Give a list of numbers such as [1,2,3].');
    if (shape.length > 3)
        throw new ArrayError('SHAPE', 'Lists can be at most three levels deep.');
    const numbers = [];
    const visit = (value, level, where) => {
        if (level === shape.length)
            numbers.push(toNumber(value, `Item ${where}`));
        else if (!Array.isArray(value) || value.length !== shape[level])
            throw new ArrayError('SHAPE', `The list ${where} does not have ${shape[level]} items.`);
        else
            value.forEach((item, at) => visit(item, level + 1, where ? `${where},${at}` : String(at)));
    };
    visit(given, 0, '');
    return { array: convert(numbers, kind), shape };
}
export function toJson({ array, shape }) {
    if (array.length > MAX_JSON)
        throw new ArrayError('LIMIT', `${array.length} numbers are more than the ${MAX_JSON} that can become text.`);
    const wrong = array.findIndex((value) => !Number.isFinite(value));
    if (wrong >= 0)
        throw new ArrayError('INVALID_INPUT', `Number ${wrong} is ${array[wrong]}, which JSON does not have.`);
    const part = (from, level) => {
        const size = rowSize(shape.slice(level));
        return Array.from({ length: shape[level] }, (_, at) => level === shape.length - 1 ? array[from + at] : part(from + at * size, level + 1));
    };
    return JSON.stringify(part(0, 0));
}
export function copyRows({ array, shape }, from, count) {
    const size = rowSize(shape);
    if (from + count > shape[0])
        throw new ArrayError('INVALID_INPUT', `There are ${shape[0]} rows, so ${count} from row ${from} are too many.`);
    return { array: array.slice(from * size, (from + count) * size), shape: [count, ...shape.slice(1)] };
}
/** A one-dimensional source can fill several rows. */
export function writeRows(into, source, from) {
    const size = rowSize(into.shape);
    const fits = source.shape.length === 1 ? source.array.length % size === 0 : String(source.shape.slice(1)) === String(into.shape.slice(1));
    if (!fits)
        throw new ArrayError('SHAPE', `Rows of ${source.shape.join(' x ')} do not fit into ${into.shape.join(' x ')}.`);
    if (from * size + source.array.length > into.array.length) {
        throw new ArrayError('INVALID_INPUT', `There are ${into.shape[0]} rows, so ${source.array.length / size} from row ${from} are too many.`);
    }
    into.array.set(source.array, from * size);
}
/** Every fourth number of a picture is its opacity. Calculations leave it out, as a picture would vanish. */
const opacityOf = (shape) => isPicture(shape) ? 3 : -1;
/** Changes the array. Each operation has a loop of its own, as a function call for each number would be slow. */
export function apply({ array, shape }, operation, by) {
    const n = array.length;
    const skip = opacityOf(shape);
    if (typeof by === 'number') {
        switch (operation) {
            case 'add':
                for (let i = 0; i < n; i++)
                    if (i % 4 !== skip)
                        array[i] += by;
                break;
            case 'subtract':
                for (let i = 0; i < n; i++)
                    if (i % 4 !== skip)
                        array[i] -= by;
                break;
            case 'multiply':
                for (let i = 0; i < n; i++)
                    if (i % 4 !== skip)
                        array[i] *= by;
                break;
            case 'divide':
                for (let i = 0; i < n; i++)
                    if (i % 4 !== skip)
                        array[i] /= by;
                break;
            case 'min':
                for (let i = 0; i < n; i++)
                    if (i % 4 !== skip)
                        array[i] = Math.min(array[i], by);
                break;
            case 'max':
                for (let i = 0; i < n; i++)
                    if (i % 4 !== skip)
                        array[i] = Math.max(array[i], by);
                break;
            default: throw new ArrayError('INVALID_INPUT', `There is no operation ${String(operation)}.`);
        }
        return;
    }
    if (String(by.shape) !== String(shape)) {
        throw new ArrayError('SHAPE', `The shapes ${shape.join(' x ')} and ${by.shape.join(' x ')} are different.`);
    }
    const other = by.array;
    switch (operation) {
        case 'add':
            for (let i = 0; i < n; i++)
                if (i % 4 !== skip)
                    array[i] += other[i];
            break;
        case 'subtract':
            for (let i = 0; i < n; i++)
                if (i % 4 !== skip)
                    array[i] -= other[i];
            break;
        case 'multiply':
            for (let i = 0; i < n; i++)
                if (i % 4 !== skip)
                    array[i] *= other[i];
            break;
        case 'divide':
            for (let i = 0; i < n; i++)
                if (i % 4 !== skip)
                    array[i] /= other[i];
            break;
        case 'min':
            for (let i = 0; i < n; i++)
                if (i % 4 !== skip)
                    array[i] = Math.min(array[i], other[i]);
            break;
        case 'max':
            for (let i = 0; i < n; i++)
                if (i % 4 !== skip)
                    array[i] = Math.max(array[i], other[i]);
            break;
        default: throw new ArrayError('INVALID_INPUT', `There is no operation ${String(operation)}.`);
    }
}
/** The first of several equal numbers counts for the places. */
export function summarize({ array, shape }, what) {
    const skip = opacityOf(shape);
    if (what === 'sum' || what === 'mean') {
        let sum = 0;
        for (let i = 0; i < array.length; i++)
            if (i % 4 !== skip)
                sum += array[i];
        if (what === 'sum')
            return sum;
        if (array.length)
            return sum / (skip < 0 ? array.length : array.length / 4 * 3);
    }
    if (!array.length)
        throw new ArrayError('INVALID_INPUT', 'The array is empty.');
    const largest = what === 'max' || what === 'maxAt';
    let at = 0;
    for (let i = 1; i < array.length; i++)
        if (i % 4 !== skip && (largest ? array[i] > array[at] : array[i] < array[at]))
            at = i;
    return what === 'max' || what === 'min' ? array[at] : at;
}
export function same(a, b) {
    return a.array.constructor === b.array.constructor && String(a.shape) === String(b.shape) &&
        a.array.every((value, at) => value === b.array[at] || (Number.isNaN(value) && Number.isNaN(b.array[at])));
}
