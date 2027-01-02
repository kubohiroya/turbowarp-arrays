import { catchesErrors } from '@kubohiroya/turbowarp-runtime-adapter/ports';
import definitions from './block-definitions.json' with { type: 'json' };
import { extensionConfig } from './config.js';
import { ArrayError, textOf, whole } from './errors.js';
import { isJapanese, japaneseMenuTexts } from './japanese-labels.js';
import { apply, convert, copyRows, fromJson, plain, same, summarize, toJson, toNumber, writeRows } from './numbers.js';
import { MAX_SIDE, Pictures } from './pictures.js';
import { installArrays } from './port.js';
import { MAX_BYTES } from './table.js';
import { isPicture, KINDS, rowSize, toKind } from './types.js';
/** The palette has a gap before each of these. */
const GROUPS = new Set(['item', 'apply', 'toList', 'costume', 'lastError']);
const CHANNELS = ['red', 'green', 'blue', 'opacity'];
const MAX_LENGTH = MAX_BYTES / Uint8Array.BYTES_PER_ELEMENT;
/** Of the VM, unless the project has turned off such limits. */
const MAX_LIST = 200000;
/** Every public method but `getInfo` and the menus is a block. */
export class ArraysExtension {
    constructor(scratch) {
        this.scratch = scratch;
        this.errors = new WeakMap();
        /** Changes with each stop. What was begun before must not leave an array behind. */
        this.run = 0;
        this.runtime = scratch.vm?.runtime;
        if (!this.runtime)
            return;
        this.arrays = installArrays(this.runtime);
        this.pictures = new Pictures(this.runtime);
        for (const event of ['PROJECT_STOP_ALL', 'RUNTIME_DISPOSED'])
            this.runtime.on?.(event, () => { this.run++; });
    }
    getInfo() {
        const { scratch } = this;
        const japanese = isJapanese(scratch.translate);
        return {
            id: extensionConfig.id,
            name: japanese ? '配列データ' : scratch.translate(definitions.extensionName),
            docsURI: extensionConfig.docsURI,
            blockIconURI: extensionConfig.blockIconURI,
            color1: '#0B7A75', color2: '#096661', color3: '#07524E',
            blocks: definitions.blocks.flatMap((block) => [...(GROUPS.has(block.opcode) ? ['---'] : []), {
                    opcode: block.opcode,
                    blockType: scratch.BlockType[block.blockType],
                    text: japanese ? block.ja : scratch.translate(block.text),
                    // A monitor on the stage would read the error of another script.
                    ...(block.opcode === 'lastError' ? { disableMonitor: true } : {}),
                    arguments: Object.fromEntries(Object.entries(block.arguments).map(([name, argument]) => [name, { ...argument, type: scratch.ArgumentType[argument.type] }]))
                }]),
            menus: Object.fromEntries(Object.entries(definitions.menus).map(([name, { acceptReporters, items }]) => [name, {
                    acceptReporters, items: typeof items === 'string' ? items : items.map(({ text, value }) => ({ value, text: this.label(text) }))
                }]))
        };
    }
    listMenu() {
        const stage = this.runtime?.getTargetForStage?.();
        const lists = [this.scratch.vm?.editingTarget, stage].flatMap((target) => Object.values(target?.variables ?? {}))
            .filter(({ type }) => type === 'list').map(({ name }) => name);
        return this.choices([...new Set(lists)], '(no lists)');
    }
    costumeMenu() {
        return this.choices(this.scratch.vm?.editingTarget?.getCostumes().map(({ name }) => name) ?? [], '(no costumes)');
    }
    // Making arrays
    fromJson({ NUMBERS, TYPE }, util) {
        return this.attempt(util, '', () => {
            let given = NUMBERS;
            if (typeof given !== 'object')
                try {
                    given = JSON.parse(this.text(given));
                }
                catch { /* Reported below. */ }
            return this.keep(fromJson(given, toKind(TYPE)), util);
        });
    }
    filled({ ROWS, COLUMNS, TYPE, VALUE }, util) {
        return this.attempt(util, '', () => {
            const shape = [whole(ROWS, 1, MAX_LENGTH, 'The number of rows'), whole(COLUMNS, 1, MAX_LENGTH, 'The number of columns')];
            const array = this.empty(toKind(TYPE), shape[0] * shape[1]);
            const value = toNumber(VALUE, 'The value');
            if (value !== 0)
                array.fill(value);
            return this.keep({ array, shape }, util);
        });
    }
    range({ START, STEP, COUNT }, util) {
        return this.attempt(util, '', () => {
            const count = whole(COUNT, 1, MAX_LENGTH, 'The number of items');
            const [start, step] = [toNumber(START, 'The start'), toNumber(STEP, 'The step')];
            const array = this.empty('f64', count);
            for (let i = 0; i < count; i++)
                array[i] = start + i * step;
            return this.keep({ array, shape: [count] }, util);
        });
    }
    fromList({ LIST, TYPE }, util) {
        return this.attempt(util, '', () => {
            const kind = toKind(TYPE);
            const numbers = this.list(LIST, util).value.map((value, at) => toNumber(value, `Item ${at + 1} of the list`));
            return this.keep({ array: convert(numbers, kind), shape: [numbers.length] }, util);
        });
    }
    copy({ ARRAY }, util) {
        return this.attempt(util, '', () => {
            const { array, shape } = this.read(ARRAY);
            return this.keep({ array: array.slice(), shape }, util);
        });
    }
    copyRows({ ARRAY, FROM, COUNT }, util) {
        return this.attempt(util, '', () => {
            const given = this.read(ARRAY);
            const rows = given.shape[0];
            return this.keep(copyRows(given, whole(FROM, 0, Math.max(0, rows - 1), 'The row'), whole(COUNT, 1, Math.max(1, rows), 'The number of rows')), util);
        });
    }
    convert({ ARRAY, TYPE }, util) {
        return this.attempt(util, '', () => {
            const { array, shape } = this.read(ARRAY);
            return this.keep({ array: convert(array, toKind(TYPE)), shape }, util);
        });
    }
    // Single numbers
    item({ ARRAY, INDEX }, util) {
        return this.attempt(util, '', () => {
            const given = this.read(ARRAY);
            return given.array[this.place(given, INDEX)];
        });
    }
    at({ ARRAY, ROW, COLUMN }, util) {
        return this.attempt(util, '', () => {
            const given = this.read(ARRAY);
            return given.array[this.cell(given, ROW, COLUMN)];
        });
    }
    setItem({ ARRAY, INDEX, VALUE }, util) {
        this.attempt(util, undefined, () => {
            const given = this.edit(ARRAY);
            given.array[this.place(given, INDEX)] = toNumber(VALUE, 'The value');
        });
    }
    setAt({ ARRAY, ROW, COLUMN, VALUE }, util) {
        this.attempt(util, undefined, () => {
            const given = this.edit(ARRAY);
            given.array[this.cell(given, ROW, COLUMN)] = toNumber(VALUE, 'The value');
        });
    }
    info({ ARRAY, INFO }, util) {
        return this.attempt(util, '', () => {
            const arrays = this.needArrays();
            const info = arrays.info(arrays.parse(ARRAY));
            if (!info)
                throw new ArrayError('NOT_FOUND', 'There is no such array. It was deleted, or the project was stopped.');
            switch (INFO) {
                case 'length': return info.length;
                case 'rows': return info.shape[0];
                case 'columns': return info.shape[1] ?? 1;
                case 'type': return info.type;
                case 'state': return info.state;
                case 'bytes': return info.byteLength;
                default: throw new ArrayError('INVALID_INPUT', `There is no information ${this.text(INFO)}.`);
            }
        });
    }
    reshape({ ARRAY, ROWS, COLUMNS }, util) {
        this.attempt(util, undefined, () => {
            const arrays = this.needArrays();
            const ref = arrays.parse(ARRAY);
            const shape = [whole(ROWS, 1, MAX_LENGTH, 'The number of rows'), whole(COLUMNS, 1, MAX_LENGTH, 'The number of columns')];
            const { length } = arrays.read(ref).array;
            arrays.reshape(ref, length === shape[0] * shape[1] * 4 ? [...shape, 4] : shape);
        });
    }
    remove({ ARRAY }, util) {
        this.attempt(util, undefined, () => {
            const arrays = this.needArrays();
            arrays.release(arrays.parse(ARRAY));
        });
    }
    // All numbers
    apply({ ARRAY, OPERATION, VALUE }, util) {
        this.attempt(util, undefined, () => {
            const number = typeof VALUE === 'number' ? VALUE : typeof VALUE === 'string' && VALUE.trim() ? Number(VALUE) : NaN;
            apply(this.edit(ARRAY), OPERATION, Number.isNaN(number) ? this.read(VALUE) : number);
        });
    }
    writeRows({ SOURCE, ARRAY, FROM }, util) {
        this.attempt(util, undefined, () => {
            const into = this.edit(ARRAY);
            writeRows(into, this.read(SOURCE), whole(FROM, 0, Math.max(0, into.shape[0] - 1), 'The row'));
        });
    }
    summary({ ARRAY, SUMMARY }, util) {
        return this.attempt(util, '', () => summarize(this.read(ARRAY), SUMMARY));
    }
    same({ A, B }, util) {
        return this.attempt(util, false, () => same(this.read(A), this.read(B)));
    }
    // Lists and text
    toList({ ARRAY, LIST }, util) {
        this.attempt(util, undefined, () => {
            const { array } = this.read(ARRAY);
            const list = this.list(LIST, util);
            if (array.length > MAX_LIST && this.runtime?.runtimeOptions?.miscLimits !== false) {
                throw new ArrayError('LIMIT', `${array.length} numbers are more than the ${MAX_LIST} items that a list can have.`);
            }
            list.value = Array.from(array);
            list._monitorUpToDate = false;
        });
    }
    toJson({ ARRAY }, util) {
        return this.attempt(util, '', () => toJson(this.read(ARRAY)));
    }
    // Pictures
    async costume({ COSTUME, WIDTH }, util) {
        const { run } = this;
        this.errors.delete(util.thread);
        try {
            const name = this.text(COSTUME);
            const costume = util.target.getCostumes()[util.target.getCostumeIndexByName(name)];
            if (!costume)
                throw new ArrayError('NOT_FOUND', `There is no costume ${name || 'without a name'}.`);
            const picture = await this.needPictures().read(costume, whole(WIDTH, 1, MAX_SIDE, 'The width'));
            return run === this.run ? this.keep(picture, util) : '';
        }
        catch (error) {
            return this.failed(util.thread, error, '');
        }
    }
    pixel({ PICTURE, X, Y, CHANNEL }, util) {
        return this.attempt(util, '', () => {
            const { array, shape } = this.read(PICTURE);
            if (!isPicture(shape))
                throw new ArrayError('SHAPE', `An array of ${shape.join(' x ')} numbers is not a picture.`);
            const [height, width] = shape;
            const x = whole(X, 0, width - 1, 'x'), y = whole(Y, 0, height - 1, 'y');
            return array[(y * width + x) * 4 + CHANNELS.indexOf(this.text(CHANNEL))];
        });
    }
    wear({ PICTURE }, util) {
        this.attempt(util, undefined, () => this.needPictures().dress(util.target, this.read(PICTURE)));
    }
    show({ PICTURE, TOP }, util) {
        this.attempt(util, undefined, () => this.needPictures().show(this.read(PICTURE), whole(TOP, 0, 1000000, 'The row')));
    }
    lastError(_args, { thread }) {
        return this.errors.get(thread) ?? '';
    }
    // Helpers
    needArrays() {
        if (!this.arrays)
            throw new ArrayError('UNAVAILABLE', 'Arrays need the VM. Load the extension without the sandbox.');
        return this.arrays;
    }
    needPictures() {
        this.needArrays();
        return this.pictures;
    }
    read(value) {
        const arrays = this.needArrays();
        return plain(arrays.read(arrays.parse(value)));
    }
    edit(value) {
        const arrays = this.needArrays();
        return plain(arrays.edit(arrays.parse(value)));
    }
    keep({ array, shape }, { target }) {
        return JSON.stringify(this.needArrays().adopt(array, { shape, owner: target.id }));
    }
    /** Asks before taking the memory, as the browser would end the page or throw its own error. */
    empty(kind, length) {
        if (length * KINDS[kind].BYTES_PER_ELEMENT > MAX_BYTES)
            throw new ArrayError('LIMIT', `${length} numbers of the type ${kind} take more than ${MAX_BYTES} bytes.`);
        return new KINDS[kind](length);
    }
    place({ array }, index) {
        if (!array.length)
            throw new ArrayError('INVALID_INPUT', 'The array is empty.');
        return whole(index, 0, array.length - 1, 'The place');
    }
    cell({ shape }, row, column) {
        if (shape.length !== 2)
            throw new ArrayError('SHAPE', `An array of ${shape.join(' x ')} numbers does not have rows and columns.`);
        return whole(row, 0, shape[0] - 1, 'The row') * rowSize(shape) + whole(column, 0, shape[1] - 1, 'The column');
    }
    list(name, { target }) {
        const list = target.lookupVariableByNameAndType(this.text(name), 'list');
        if (!list)
            throw new ArrayError('NOT_FOUND', `There is no list ${this.text(name) || 'without a name'}.`);
        return list;
    }
    choices(names, none) {
        return names.length ? names.map((name) => ({ text: name, value: name })) : [{ text: this.label(none), value: '' }];
    }
    label(text) {
        return (isJapanese(this.scratch.translate) ? japaneseMenuTexts[text] : undefined) ?? this.scratch.translate(text);
    }
    text(value) {
        return this.scratch.Cast.toString(value);
    }
    attempt({ thread }, otherwise, work) {
        this.errors.delete(thread);
        try {
            return work();
        }
        catch (error) {
            return this.failed(thread, error, otherwise);
        }
    }
    /** In the `try` of Named Functions the error goes there, and is not kept here. */
    failed(thread, error, otherwise) {
        if (catchesErrors(this.runtime, thread))
            throw error;
        this.errors.set(thread, textOf(error));
        return otherwise;
    }
}
