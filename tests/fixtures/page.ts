// The blocks in the real VM and renderer. Bundled for the page by the test.
/* eslint-disable @typescript-eslint/no-explicit-any */
import {createExtension} from '../../src/bundle-module.js';
import {ARRAYS_PORT, type ArraysPort} from '../../src/port.js';

declare const EditorRuntime: any;

(globalThis as any).setup = async () => {
  const mount = document.getElementById('workspace')!;
  mount.style.cssText = 'position:absolute;left:0;top:0;width:900px;height:600px';
  const host = await EditorRuntime.start(mount, {locale: 'ja'});
  const {vm} = host, {runtime, renderer} = vm;
  const blocks: any = createExtension({
    ...EditorRuntime.vmModules.ScratchCommon, vm,
    translate: Object.assign((message: any) => message.default ?? message, {language: 'ja', setup: () => undefined}),
    extensions: {unsandboxed: true, register: () => undefined}
  });
  host.registerExtension(blocks);
  const arrays: ArraysPort = runtime[ARRAYS_PORT];
  const thread = {};
  const sprite = (name: string) => runtime.targets.find((target: any) => target.isOriginal && target.getName() === name);
  const skins = () => renderer._allSkins.filter(Boolean).length;
  const lab = {
    async load(bytes: number[], compiled: boolean) {
      await vm.loadProject(new Uint8Array(bytes).buffer);
      // The VM does not wait for the SVG costumes, which are drawn only once the browser has read them.
      while (renderer._allSkins.some((skin: any) => skin?._svgImageLoaded === false)) await new Promise((resolve) => setTimeout(resolve, 5));
      vm.setCompilerOptions({enabled: compiled});
    },
    flag: () => { vm.greenFlag(); },
    stop: () => { vm.stopAll(); },
    resize: (width: number, height: number) => { vm.setStageSize(width, height); },
    variable: (name: string) => (Object.values(runtime.getTargetForStage().variables) as any[]).find((found) => found.name === name)?.value,
    compiled: () => runtime.threads.map((found: any) => found.isCompiled),
    /** Runs a block as a script of the sprite would, and fails if the block does. */
    async run(opcode: string, args: any, name = 'Photo') {
      const result = await blocks[opcode](args, {thread, target: sprite(name)});
      const error = blocks.lastError({}, {thread});
      if (error) throw new Error(error);
      return result;
    },
    info: (value: string) => arrays.info(arrays.parse(value)),
    /** Changes a sprite by the methods that the blocks of the VM use. */
    change: (name: string, method: string, ...args: any[]) => { sprite(name)[method](...args); },
    touching: (name: string, other: string) => sprite(name).isTouchingSprite(other),
    save: () => JSON.parse(vm.toJSON()),
    skins,
    stamp(name: string) {
      const pen = renderer.createPenSkin(), drawable = renderer.createDrawable('pen');
      renderer.updateDrawableSkinId(drawable, pen);
      renderer.penStamp(pen, sprite(name).drawableID);
    },
    async clone(name: string) {
      const clone = sprite(name).makeClone();
      runtime.addTarget(clone);
      clone.setXY(0, -120);
      const wearing = renderer._allDrawables[clone.drawableID].skin === renderer._allDrawables[sprite(name).drawableID].skin;
      runtime.disposeTarget(clone);
      return wearing;
    },
    /** What an editor does when a costume is redrawn. */
    async redraw(name: string, svg: string) {
      vm.setEditingTarget(sprite(name).id);
      vm.updateSvg(0, svg, 20, 20);
      await new Promise((resolve) => setTimeout(resolve, 200));
    },
    async colours(...points: [number, number][]) {
      const image = new Image();
      image.src = await new Promise<string>((resolve) => { renderer.requestSnapshot(resolve); renderer.draw(); });
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), {width: image.width, height: image.height});
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const {stageWidth, stageHeight} = runtime;
      return points.map(([x, y]) => [...context.getImageData(Math.floor((x + stageWidth / 2 + 0.5) * image.width / stageWidth), Math.floor((stageHeight / 2 + 0.5 - y) * image.height / stageHeight), 1, 1).data.slice(0, 3)]);
    },
    /** In milliseconds, for a million numbers. */
    async speed() {
      const ARRAY = await lab.run('range', {START: 0, STEP: 1, COUNT: 1_000_000}), VALUE = await lab.run('copy', {ARRAY});
      const times: Record<string, number> = {};
      for (const [name, opcode, args] of [['by number', 'apply', {ARRAY, OPERATION: 'add', VALUE: 1}], ['by array', 'apply', {ARRAY, OPERATION: 'multiply', VALUE}],
        ['sum', 'summary', {ARRAY, SUMMARY: 'sum'}], ['place of largest', 'summary', {ARRAY, SUMMARY: 'maxAt'}]] as [string, string, any][]) {
        const from = performance.now();
        await lab.run(opcode, args);
        times[name] = performance.now() - from;
      }
      return times;
    }
  };
  (globalThis as any).lab = lab;
};
