/** Writes the blocks of a project.json from nested blocks. */
const ID = 'kubohiroyaarrays';

/** An input is text, a block, or a list of blocks for a branch. A field is the text of a menu or `[text, id]`. */
export const block = (opcode, inputs = {}, fields = {}) => ({opcode, inputs, fields});
/** `[[hat, ...blocks], ...]` as the `blocks` of a target. */
export function scripts(...all) {
  const blocks = {};
  const add = ({opcode, inputs, fields}, parent, shadow = false) => {
    const id = `b${Object.keys(blocks).length + 1}`;
    const made = blocks[id] = {opcode, next: null, parent, inputs: {}, fields: {}, shadow, topLevel: parent === null};
    for (const [name, value] of Object.entries(fields)) made.fields[name] = Array.isArray(value) ? value : [value, null];
    for (const [name, value] of Object.entries(inputs)) {
      if (value?.shadow) made.inputs[name] = [1, add(value.shadow, id, true)];
      else if (value?.opcode) made.inputs[name] = [3, add(value, id), [10, '']];
      else made.inputs[name] = [1, [10, String(value)]];
    }
    return id;
  };
  all.forEach((script, index) => {
    let last = null;
    for (const item of script) {
      const id = add(item, last);
      if (last) blocks[last].next = id;
      else Object.assign(blocks[id], {x: 40, y: 40 + 420 * index});
      last = id;
    }
  });
  return blocks;
}

/** Menus that take blocks are shadow blocks, the others are fields. */
const MENUS = {TYPE: 'types', LIST: 'lists', COSTUME: 'costumes'};
const FIELDS = new Set(['INFO', 'OPERATION', 'SUMMARY', 'CHANNEL']);
export const arrays = (opcode, args = {}) => {
  const inputs = {}, fields = {};
  for (const [name, value] of Object.entries(args)) {
    if (FIELDS.has(name)) fields[name] = value;
    else inputs[name] = MENUS[name] && !value?.opcode ? {shadow: block(`${ID}_menu_${MENUS[name]}`, {}, {[MENUS[name]]: value})} : value;
  }
  return block(`${ID}_${opcode}`, inputs, fields);
};
export const flag = block('event_whenflagclicked');
export const variable = (name) => block('data_variable', {}, {VARIABLE: [name, `var-${name}`]});
export const set = (name, value) => block('data_setvariableto', {VALUE: value}, {VARIABLE: [name, `var-${name}`]});
export const lastError = arrays('lastError');
