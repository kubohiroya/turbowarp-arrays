import type { ArraysRuntime } from './port.js';
/** Structural host contract. Only what this extension uses. */
export interface TurboWarpExtension {
    getInfo(): Record<string, unknown>;
}
export interface ScratchTranslate {
    (text: string): string;
    (message: {
        default: string;
        description?: string;
    }, placeholders?: Record<string, string | number>): string;
    readonly language?: string;
}
export interface Renderer {
    createBitmapSkin(image: ImageData | HTMLCanvasElement, resolution: number, centre?: [number, number]): number;
    updateBitmapSkin(skin: number, image: ImageData | HTMLCanvasElement, resolution: number, centre?: [number, number]): void;
    destroySkin(skin: number): void;
    createDrawable(group: string): number;
    updateDrawableSkinId(drawable: number, skin: number): void;
    updateDrawableScale(drawable: number, scale: [number, number]): void;
    destroyDrawable(drawable: number, group: string): void;
    /** Not public. Used with care, as nothing else tells which skin a sprite shows or has an SVG with its fonts inside. */
    readonly _allSkins?: readonly ({
        readonly _svgImage?: HTMLImageElement;
    } | null | undefined)[];
    readonly _allDrawables?: readonly ({
        readonly skin?: unknown;
    } | null | undefined)[];
}
export interface Costume {
    readonly name: string;
    readonly dataFormat: string;
    readonly skinId: number;
    readonly asset?: {
        readonly data: Uint8Array<ArrayBuffer>;
    } | null;
}
export interface ListVariable {
    readonly name: string;
    readonly type: string;
    value: unknown[];
    _monitorUpToDate?: boolean;
}
export interface Target {
    readonly id: string;
    readonly drawableID: number;
    readonly isStage: boolean;
    readonly variables: Readonly<Record<string, ListVariable>>;
    getCostumes(): readonly Costume[];
    getCostumeIndexByName(name: string): number;
    lookupVariableByNameAndType(name: string, type: string): ListVariable | null | undefined;
    updateAllDrawableProperties(): void;
    emitVisualChange(): void;
}
export interface Runtime extends ArraysRuntime {
    readonly renderer?: Renderer | undefined;
    readonly stageWidth?: number;
    readonly stageHeight?: number;
    readonly runtimeOptions?: {
        readonly miscLimits?: boolean;
    };
    requestRedraw?(): void;
    getTargetForStage?(): Target | undefined;
}
export interface VirtualMachine {
    readonly runtime: Runtime;
    readonly editingTarget?: Target | null;
}
export interface ScratchApi {
    extensions: {
        unsandboxed: boolean;
        register(extension: TurboWarpExtension): void;
    };
    BlockType: Record<'COMMAND' | 'REPORTER' | 'BOOLEAN' | 'HAT', string>;
    ArgumentType: Record<'STRING' | 'NUMBER' | 'BOOLEAN', string>;
    Cast: {
        toString(value: unknown): string;
        toNumber(value: unknown): number;
        toBoolean(value: unknown): boolean;
    };
    translate: ScratchTranslate;
    vm?: VirtualMachine;
}
export interface ExtensionModuleMetadata {
    readonly formatVersion: 1;
    readonly id: string;
    readonly unsandboxed: 'required' | 'optional' | 'not-needed';
}
