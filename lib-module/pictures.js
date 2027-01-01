import { ArrayError } from './errors.js';
import { isPicture } from './types.js';
/** Above the backdrop, and below the pen and the sprites. */
const LAYER = 'video';
export const MAX_SIDE = 4096;
const BITMAP_TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp' };
export function toImage({ array, shape }) {
    if (!isPicture(shape) || !(array instanceof Uint8ClampedArray || array instanceof Uint8Array)) {
        throw new ArrayError('SHAPE', `An array of ${shape.join(' x ')} numbers is not a picture. A picture has the type color or u8 and four numbers for each pixel.`);
    }
    const [height, width] = shape;
    if (!width || !height || width > MAX_SIDE || height > MAX_SIDE)
        throw new ArrayError('LIMIT', `A picture can have 1 to ${MAX_SIDE} pixels on each side.`);
    // The renderer can read it again later, when the numbers of the array have changed. So it gets its own.
    return new ImageData(new Uint8ClampedArray(array), width, height);
}
/** Pictures on sprites and behind them. All of them are gone after a stop, and nothing is saved. */
export class Pictures {
    constructor(runtime) {
        this.runtime = runtime;
        this.worn = new Map();
        for (const event of ['PROJECT_STOP_ALL', 'RUNTIME_DISPOSED'])
            runtime.on?.(event, () => this.clear());
        runtime.on?.('targetWasRemoved', (target) => { if (target)
            this.undress(target); });
        runtime.on?.('STAGE_SIZE_CHANGED', () => this.fit());
    }
    /** The costume in the given width. Its height follows. */
    async read(costume, width) {
        const svg = costume.dataFormat === 'svg';
        // The renderer has put the fonts into its image of an SVG. The file alone would be drawn with other fonts.
        const drawn = svg ? this.runtime.renderer?._allSkins?.[costume.skinId]?._svgImage : undefined;
        const image = drawn ?? new Image();
        let url;
        try {
            if (!drawn) {
                if (!costume.asset?.data)
                    throw new ArrayError('NOT_FOUND', `The costume ${costume.name} has no picture.`);
                url = URL.createObjectURL(new Blob([costume.asset.data], { type: svg ? 'image/svg+xml' : BITMAP_TYPES[costume.dataFormat] ?? 'image/png' }));
                image.src = url;
            }
            await image.decode().catch(() => { throw new ArrayError('INVALID_INPUT', `The costume ${costume.name} cannot be read.`); });
            if (!image.naturalWidth || !image.naturalHeight)
                throw new ArrayError('INVALID_INPUT', `The costume ${costume.name} is empty.`);
            const height = Math.max(1, Math.round(width * image.naturalHeight / image.naturalWidth));
            if (height > MAX_SIDE)
                throw new ArrayError('LIMIT', `The picture would be ${height} pixels high. At most ${MAX_SIDE} are possible.`);
            const canvas = Object.assign(document.createElement('canvas'), { width, height });
            const context = canvas.getContext('2d', { willReadFrequently: true });
            context.drawImage(image, 0, 0, width, height);
            return { array: context.getImageData(0, 0, width, height).data, shape: [height, width, 4] };
        }
        finally {
            if (url)
                URL.revokeObjectURL(url);
        }
    }
    /** One pixel is as large as one unit of the stage. The sprite turns around the middle. */
    dress(target, picture) {
        const image = toImage(picture);
        const renderer = this.needRenderer();
        for (const other of [...this.worn.keys()])
            if (!this.wears(other))
                this.undress(other);
        const centre = [image.width / 2, image.height / 2];
        let skin = this.worn.get(target);
        if (skin === undefined)
            this.worn.set(target, skin = renderer.createBitmapSkin(image, 1, centre));
        else
            renderer.updateBitmapSkin(skin, image, 1, centre);
        renderer.updateDrawableSkinId(target.drawableID, skin);
        target.emitVisualChange();
        this.runtime.requestRedraw?.();
    }
    /** As wide as the stage. The rows of a picture can arrive in parts. Rows below the stage are kept, as it can become higher. */
    show(picture, top) {
        const image = toImage(picture);
        const renderer = this.needRenderer();
        const { width } = image;
        if (this.behind?.canvas.width !== width)
            this.clearBehind();
        const old = this.behind?.canvas;
        const needed = Math.min(MAX_SIDE, Math.max(top + image.height, Math.ceil(this.rows(width))));
        // Twice as high at least, so that many small parts do not copy the picture each time.
        const canvas = old && old.height >= needed ? old
            : Object.assign(document.createElement('canvas'), { width, height: Math.min(MAX_SIDE, Math.max(needed, 2 * (old?.height ?? 0))) });
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (old && old !== canvas)
            context.drawImage(old, 0, 0);
        context.putImageData(image, 0, top);
        if (this.behind)
            this.behind.canvas = canvas;
        else {
            const skin = renderer.createBitmapSkin(canvas, 1);
            const drawable = renderer.createDrawable(LAYER);
            renderer.updateDrawableSkinId(drawable, skin);
            this.behind = { canvas, skin, drawable };
        }
        this.fit();
    }
    clear() {
        for (const target of [...this.worn.keys()])
            this.undress(target);
        this.clearBehind();
    }
    /** How many rows of a picture of this width the stage shows. */
    rows(width) {
        const { stageWidth = 480, stageHeight = 360 } = this.runtime;
        return width * stageHeight / stageWidth;
    }
    /** Row 0 is at the upper edge of the stage, whatever its size. */
    fit() {
        if (!this.behind)
            return;
        const { canvas, skin, drawable } = this.behind;
        const renderer = this.needRenderer();
        const scale = 100 * (this.runtime.stageWidth ?? 480) / canvas.width;
        renderer.updateBitmapSkin(skin, canvas, 1, [canvas.width / 2, this.rows(canvas.width) / 2]);
        renderer.updateDrawableScale(drawable, [scale, scale]);
        this.runtime.requestRedraw?.();
    }
    needRenderer() {
        const { renderer } = this.runtime;
        if (!renderer)
            throw new ArrayError('UNAVAILABLE', 'There is no stage to draw on.');
        return renderer;
    }
    /** The VM has put the costume back by itself when one was chosen. */
    wears(target) {
        const { _allDrawables: drawables, _allSkins: skins } = this.needRenderer();
        const skin = this.worn.get(target);
        return skin !== undefined && drawables?.[target.drawableID]?.skin === skins?.[skin];
    }
    undress(target) {
        const skin = this.worn.get(target);
        if (skin === undefined)
            return;
        if (this.wears(target))
            target.updateAllDrawableProperties();
        this.worn.delete(target);
        this.runtime.renderer?.destroySkin(skin);
    }
    clearBehind() {
        if (!this.behind)
            return;
        const { drawable, skin } = this.behind;
        this.behind = undefined;
        this.runtime.renderer?.destroyDrawable(drawable, LAYER);
        this.runtime.renderer?.destroySkin(skin);
    }
}
