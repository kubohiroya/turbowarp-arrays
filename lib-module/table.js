import { ArrayError } from './errors.js';
import { checkShape, isNumberArray, isWhole, kindOf } from './types.js';
export const MAX_BYTES = 256 * 1024 * 1024;
export const MAX_ARRAYS = 4096;
/** Arrays that were given away and still explain what became of them. */
const MAX_REMEMBERED = 256;
const PROBLEMS = {
    lent: ['LENT', 'is lent to a task'],
    moved: ['MOVED', 'was handed over to a task'],
    lost: ['LOST', 'was lost together with the task it was lent to']
};
/** An array has exactly one owner at a time: this table or whoever took or borrowed it. */
export class ArrayTable {
    constructor(maxBytes = MAX_BYTES) {
        this.maxBytes = maxBytes;
        this.version = 1;
        this.all = new Map();
        this.gone = new Set();
        /** Variables are saved with the project. So a reference of another visit must not name an array of this one. */
        this.visit = Math.random().toString(36).slice(2, 8).padEnd(6, '0');
        this.used = 0;
        this.nextId = 1;
    }
    /** Bytes of all arrays that are here or lent. */
    get bytes() {
        return this.used;
    }
    get count() {
        return this.all.size - this.gone.size;
    }
    adopt(given, { shape, owner = '', keep = 'run' } = {}) {
        if (!isNumberArray(given))
            throw new ArrayError('INVALID_INPUT', 'Only typed arrays can be kept.');
        if (this.count >= MAX_ARRAYS)
            throw new ArrayError('LIMIT', `There are ${MAX_ARRAYS} arrays already. Delete some of them.`);
        if (this.used + given.byteLength > this.maxBytes) {
            throw new ArrayError('LIMIT', `All arrays together can take ${this.maxBytes} bytes. Delete some of them.`);
        }
        const checked = checkShape(shape ?? [given.length], given.length);
        const id = `a${this.nextId++}-${this.visit}`;
        this.all.set(id, { owner, keep, state: 'ready', ...measured(given, checked) });
        this.used += given.byteLength;
        return Object.freeze({ $array: id });
    }
    read(ref) {
        const { array, shape } = this.ready(ref);
        return { array: array, shape };
    }
    edit(ref) {
        return this.read(ref);
    }
    reshape(ref, shape) {
        const entry = this.ready(ref);
        entry.shape = checkShape(shape, entry.length);
    }
    info(ref) {
        const entry = this.all.get(ref?.$array);
        if (!entry)
            return undefined;
        const { state, type, shape, length, byteLength } = entry;
        return { state, type, shape, length, byteLength };
    }
    take(ref) {
        const entry = this.ready(ref);
        const { array, shape } = entry;
        this.useUp(ref.$array, entry, 'moved');
        return { array: array, shape };
    }
    lend(ref) {
        const id = ref?.$array;
        const entry = this.ready(ref);
        const { array, shape } = entry;
        entry.array = undefined;
        entry.state = 'lent';
        let open = true;
        /** False if the loan has ended or the array was deleted in the meantime. */
        const end = () => {
            const was = open;
            open = false;
            return was && this.all.get(id) === entry;
        };
        return {
            array: array, shape,
            restore: (given, newShape) => {
                if (!isNumberArray(given))
                    throw new ArrayError('INVALID_INPUT', 'Only typed arrays can be given back.');
                const checked = checkShape(newShape ?? (given.length === entry.length ? shape : [given.length]), given.length);
                if (!end())
                    return;
                this.used += given.byteLength - entry.byteLength;
                Object.assign(entry, { state: 'ready' }, measured(given, checked));
            },
            lose: () => {
                if (end())
                    this.useUp(id, entry, 'lost');
            }
        };
    }
    release(ref) {
        return this.remove(ref?.$array);
    }
    parse(value) {
        let given = value;
        if (typeof value === 'string')
            try {
                given = JSON.parse(value);
            }
            catch { /* Reported below. */ }
        const id = typeof given === 'object' && given !== null ? given.$array : undefined;
        if (typeof id !== 'string')
            throw new ArrayError('INVALID_INPUT', `${value === '' ? 'An empty value' : 'The value'} is not an array.`);
        return { $array: id };
    }
    releaseOwner(owner) {
        for (const [id, entry] of this.all)
            if (entry.owner === owner)
                this.remove(id);
    }
    endRun() {
        for (const [id, { keep }] of this.all)
            if (keep === 'run')
                this.remove(id);
    }
    clear() {
        this.all.clear();
        this.gone.clear();
        this.used = 0;
    }
    ready(ref) {
        const entry = this.all.get(ref?.$array);
        if (!entry)
            throw new ArrayError('NOT_FOUND', `There is no array ${String(ref?.$array)}. It was deleted, or the project was stopped.`);
        if (entry.state !== 'ready') {
            const [code, text] = PROBLEMS[entry.state];
            throw new ArrayError(code, `The array ${ref.$array} ${text}.`);
        }
        return entry;
    }
    useUp(id, entry, state) {
        this.used -= entry.byteLength;
        entry.array = undefined;
        entry.state = state;
        this.gone.add(id);
        if (this.gone.size > MAX_REMEMBERED)
            this.remove(this.gone.values().next().value);
    }
    remove(id) {
        const entry = this.all.get(id);
        if (!entry)
            return false;
        if (!this.gone.delete(id))
            this.used -= entry.byteLength;
        return this.all.delete(id);
    }
}
function measured(given, shape) {
    const array = isWhole(given) ? given : given.slice();
    return { array, shape, type: kindOf(array), length: array.length, byteLength: array.byteLength };
}
