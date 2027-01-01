/** The kinds of numbers that blocks can read and write. */
export declare const KINDS: {
    readonly f64: Float64ArrayConstructor;
    readonly f32: Float32ArrayConstructor;
    readonly i32: Int32ArrayConstructor;
    readonly u32: Uint32ArrayConstructor;
    readonly i16: Int16ArrayConstructor;
    readonly u16: Uint16ArrayConstructor;
    readonly i8: Int8ArrayConstructor;
    readonly u8: Uint8ArrayConstructor;
    readonly color: Uint8ClampedArrayConstructor;
};
export type Kind = keyof typeof KINDS;
export type PlainArray = Float64Array<ArrayBuffer> | Float32Array<ArrayBuffer> | Int32Array<ArrayBuffer> | Uint32Array<ArrayBuffer> | Int16Array<ArrayBuffer> | Uint16Array<ArrayBuffer> | Int8Array<ArrayBuffer> | Uint8Array<ArrayBuffer> | Uint8ClampedArray<ArrayBuffer>;
/** Other extensions can keep 64-bit integers, too. Blocks cannot read them, as their numbers would not be exact. */
export type NumberArray = PlainArray | BigInt64Array<ArrayBuffer> | BigUint64Array<ArrayBuffer>;
/** `[length]`, `[rows, columns]`, or `[height, width, 4]` for a picture. The numbers of a row are next to each other. */
export type Shape = readonly number[];
export declare const kindOf: (array: NumberArray) => Kind | "i64" | "u64";
export declare const isNumberArray: (value: unknown) => value is NumberArray;
export declare const isPlain: (array: NumberArray) => array is PlainArray;
/** Whether the array is all there is in its memory, so that the memory can be handed on with it. */
export declare const isWhole: ({ buffer, byteLength }: NumberArray) => boolean;
export declare function toKind(value: unknown): Kind;
export declare function checkShape(shape: Shape, length: number): Shape;
/** How many numbers a row has. In a one-dimensional array each number is a row. */
export declare const rowSize: (shape: Shape) => number;
export declare const isPicture: (shape: Shape) => boolean;
