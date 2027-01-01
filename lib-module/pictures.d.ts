import type { Plain } from './numbers.js';
import type { Costume, Runtime, Target } from './runtime-api.js';
export declare const MAX_SIDE = 4096;
export declare function toImage({ array, shape }: Plain): ImageData;
/** Pictures on sprites and behind them. All of them are gone after a stop, and nothing is saved. */
export declare class Pictures {
    private readonly runtime;
    private readonly worn;
    private behind;
    constructor(runtime: Runtime);
    /** The costume in the given width. Its height follows. */
    read(costume: Costume, width: number): Promise<{
        array: Uint8ClampedArray<ArrayBuffer>;
        shape: [number, number, number];
    }>;
    /** One pixel is as large as one unit of the stage. The sprite turns around the middle. */
    dress(target: Target, picture: Plain): void;
    /** As wide as the stage. The rows of a picture can arrive in parts. Rows below the stage are kept, as it can become higher. */
    show(picture: Plain, top: number): void;
    clear(): void;
    /** How many rows of a picture of this width the stage shows. */
    private rows;
    /** Row 0 is at the upper edge of the stage, whatever its size. */
    private fit;
    private needRenderer;
    /** The VM has put the costume back by itself when one was chosen. */
    private wears;
    private undress;
    private clearBehind;
}
