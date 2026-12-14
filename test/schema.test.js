import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const sql = fs.readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
async function fresh() {
  const db = new PGlite(); await db.exec(sql); await db.exec(sql); // twice: must be re-runnable
  await db.query(`insert into sessions(id,join_code,teacher_id,lesson_id,title,spec) values ('s1','ABC234','00000000-0000-0000-0000-000000000001','01','t','{}')`);
  return db;
}

test('bump_counter increments atomically and rejects other columns', async () => {
  const db = await fresh();
  assert.equal((await db.query(`select bump_counter('s1','cmd_seq') v`)).rows[0].v, 1);
  assert.equal((await db.query(`select bump_counter('s1','cmd_seq') v`)).rows[0].v, 2);
  assert.equal((await db.query(`select bump_counter('s1','alias_n') v`)).rows[0].v, 1);
  await assert.rejects(db.query(`select bump_counter('s1','teacher_id')`));
});

test('add_nonce rejects replays', async () => {
  const db = await fresh();
  assert.equal((await db.query(`select add_nonce('n1') v`)).rows[0].v, true);
  assert.equal((await db.query(`select add_nonce('n1') v`)).rows[0].v, false);
});

test('rate_hit allows the limit then returns a wait time; dry does not count', async () => {
  const db = await fresh();
  for (let i = 0; i < 3; i++) assert.equal((await db.query(`select rate_hit('k',60,3) v`)).rows[0].v, 0);
  const wait = (await db.query(`select rate_hit('k',60,3) v`)).rows[0].v;
  assert.ok(wait > 0 && wait <= 60);
  assert.equal((await db.query(`select rate_hit('other',60,3,true) v`)).rows[0].v, 0);
  assert.equal((await db.query(`select n from rate_limits where key='other'`)).rows.length, 0);
});

test('take_ticket works once, only for the right user, and not after expiry', async () => {
  const db = await fresh();
  await db.query(`insert into tickets(ticket,session_id,user_id,alias,exp) values ('t1','s1',42,'Red Fox 1',now()+interval '60 s'),('t2','s1',42,'Red Fox 2',now()-interval '1 s')`);
  assert.equal((await db.query(`select * from take_ticket('t1',7)`)).rows.length, 0);
  assert.equal((await db.query(`select * from take_ticket('t1',42)`)).rows[0].alias, 'Red Fox 1');
  assert.equal((await db.query(`select * from take_ticket('t1',42)`)).rows.length, 0);
  assert.equal((await db.query(`select * from take_ticket('t2',42)`)).rows.length, 0);
});

test('purge_old removes only expired data', async () => {
  const db = await fresh();
  await db.query(`insert into nonces(nonce,at) values ('old',now()-interval '1 hour'),('new',now())`);
  await db.query(`insert into sessions(id,join_code,teacher_id,lesson_id,title,spec,created_at,ended_at) values ('s_old','OLD234','00000000-0000-0000-0000-000000000001','01','t','{}',now()-interval '40 days',now()-interval '39 days')`);
  await db.query(`select purge_old()`);
  assert.deepEqual((await db.query(`select nonce from nonces`)).rows.map((r) => r.nonce), ['new']);
  assert.deepEqual((await db.query(`select id from sessions`)).rows.map((r) => r.id), ['s1']);
});
