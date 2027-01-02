import type { ScratchApi, Target, TurboWarpExtension } from './runtime-api.js';
type Args = Readonly<Record<string, unknown>>;
interface Util {
    readonly thread: object;
    readonly target: Target;
}
/** Every public method but `getInfo` and the menus is a block. */
export declare class ArraysExtension implements TurboWarpExtension {
    private readonly scratch;
    private readonly runtime;
    private readonly arrays;
    private readonly pictures;
    private readonly errors;
    /** Changes with each stop. What was begun before must not leave an array behind. */
    private run;
    constructor(scratch: ScratchApi);
    getInfo(): Record<string, unknown>;
    listMenu(): {
        text: string;
        value: string;
    }[];
    costumeMenu(): {
        text: string;
        value: string;
    }[];
    fromJson({ NUMBERS, TYPE }: Args, util: Util): string;
    filled({ ROWS, COLUMNS, TYPE, VALUE }: Args, util: Util): string;
    range({ START, STEP, COUNT }: Args, util: Util): string;
    fromList({ LIST, TYPE }: Args, util: Util): string;
    copy({ ARRAY }: Args, util: Util): string;
    copyRows({ ARRAY, FROM, COUNT }: Args, util: Util): string;
    convert({ ARRAY, TYPE }: Args, util: Util): string;
    item({ ARRAY, INDEX }: Args, util: Util): number | '';
    at({ ARRAY, ROW, COLUMN }: Args, util: Util): number | '';
    setItem({ ARRAY, INDEX, VALUE }: Args, util: Util): void;
    setAt({ ARRAY, ROW, COLUMN, VALUE }: Args, util: Util): void;
    info({ ARRAY, INFO }: Args, util: Util): string | number;
    reshape({ ARRAY, ROWS, COLUMNS }: Args, util: Util): void;
    remove({ ARRAY }: Args, util: Util): void;
    apply({ ARRAY, OPERATION, VALUE }: Args, util: Util): void;
    writeRows({ SOURCE, ARRAY, FROM }: Args, util: Util): void;
    summary({ ARRAY, SUMMARY }: Args, util: Util): number | '';
    same({ A, B }: Args, util: Util): boolean;
    toList({ ARRAY, LIST }: Args, util: Util): void;
    toJson({ ARRAY }: Args, util: Util): string;
    costume({ COSTUME, WIDTH }: Args, util: Util): Promise<string>;
    pixel({ PICTURE, X, Y, CHANNEL }: Args, util: Util): number | '';
    wear({ PICTURE }: Args, util: Util): void;
    show({ PICTURE, TOP }: Args, util: Util): void;
    lastError(_args: Args, { thread }: Util): string;
    private needArrays;
    private needPictures;
    private read;
    private edit;
    private keep;
    /** Asks before taking the memory, as the browser would end the page or throw its own error. */
    private empty;
    private place;
    private cell;
    private list;
    private choices;
    private label;
    private text;
    private attempt;
    /** In the `try` of Named Functions the error goes there, and is not kept here. */
    private failed;
}
export {};
