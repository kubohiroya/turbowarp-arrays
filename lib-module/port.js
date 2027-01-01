import { ArrayTable } from './table.js';
/** Other extensions find the arrays under this key of the VM's runtime. */
export const ARRAYS_PORT = Symbol.for('@kubohiroya/turbowarp-arrays/arrays/v1');
/**
 * Gives the one table of this VM, and makes it if there is none. Each extension that uses arrays carries this function
 * and calls it, so the order in which they are loaded does not matter. Whoever makes the table also cleans it up.
 */
export function installArrays(runtime) {
    const existing = Reflect.get(runtime, ARRAYS_PORT);
    if (existing)
        return existing;
    const table = new ArrayTable();
    Object.defineProperty(runtime, ARRAYS_PORT, { value: table, configurable: true });
    // The green flag stops everything first, too.
    runtime.on?.('PROJECT_STOP_ALL', () => table.endRun());
    // The VM goes on with another project and the same extensions. So the table stays.
    runtime.on?.('RUNTIME_DISPOSED', () => table.clear());
    runtime.on?.('targetWasRemoved', (target) => { if (target)
        table.releaseOwner(target.id); });
    return table;
}
export { ArrayError } from './errors.js';
