// Owner-side account administration. Teacher accounts exist only by invitation:
//   node server/cli.js invite teacher@school.example   -> prints a single-use link
//   node server/cli.js list
//   node server/cli.js disable teacher@school.example  (also signs them out)
//   node server/cli.js enable teacher@school.example
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';
import { createPortal } from './portal.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const store = createStore({ file: process.env.DATA_FILE || path.join(root, 'data', 'portal.json') });
const portal = createPortal({ store });
const base = process.env.BASE_URL || `http://127.0.0.1:${process.env.PORT || 4193}`;
const [cmd, arg] = process.argv.slice(2);

try {
  if (cmd === 'invite') {
    const { token, email } = portal.createInvite(arg);
    console.log(`Invitation for ${email} (single use, valid 7 days):\n${base}/teachers/invite/${token}`);
  } else if (cmd === 'list') {
    for (const t of store.all('teachers')) console.log(`${t.email}\t${t.name}\t${t.disabled ? 'disabled' : 'active'}`);
  } else if (cmd === 'disable' || cmd === 'enable') {
    portal.setTeacherDisabled(arg, cmd === 'disable');
    console.log(`${arg}: ${cmd}d`);
  } else {
    console.log('Usage: node server/cli.js invite|disable|enable <email>  |  list');
    process.exitCode = 1;
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
