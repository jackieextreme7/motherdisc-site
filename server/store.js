// Small data store. In memory, with optional JSON-file persistence so a local
// run survives a restart. A production deployment would replace this module
// with a real database behind the same functions (see docs/PLAN_AND_STATUS.md).
import fs from 'node:fs';
import path from 'node:path';

const COLLECTIONS = ['teachers', 'invites', 'sessions', 'classrooms', 'participants'];

export function createStore({ file = null } = {}) {
  const data = Object.fromEntries(COLLECTIONS.map((c) => [c, []]));

  if (file && fs.existsSync(file)) {
    const loaded = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const c of COLLECTIONS) if (Array.isArray(loaded[c])) data[c] = loaded[c];
  }

  function save() {
    if (!file) return;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 });
    fs.renameSync(tmp, file);
  }

  return {
    all: (c) => data[c],
    find: (c, pred) => data[c].find(pred),
    filter: (c, pred) => data[c].filter(pred),
    insert(c, row) {
      data[c].push(row);
      save();
      return row;
    },
    update(row, patch) {
      Object.assign(row, patch);
      save();
      return row;
    },
    remove(c, pred) {
      const before = data[c].length;
      data[c] = data[c].filter((r) => !pred(r));
      if (data[c].length !== before) save();
      return before - data[c].length;
    },
    save,
  };
}
