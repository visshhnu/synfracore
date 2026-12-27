// SQLite upsert (INSERT ... ON CONFLICT), the pattern behind many
// "load the latest state" jobs. Runs with Node.js's built-in node:sqlite.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

const rows = (file) => {
  const [head, ...lines] = readFileSync(file, "utf8").trim().split("\n");
  const cols = head.split(",");
  return lines.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], v])));
};
const db = new DatabaseSync(":memory:");
db.exec(`create table orders (order_id text primary key, status text, updated_at text)`);
const upsert = db.prepare(`
  insert into orders (order_id, status, updated_at) values (?, ?, ?)
  on conflict (order_id) do update set status = excluded.status, updated_at = excluded.updated_at
  where excluded.updated_at > orders.updated_at`);
const load = (file) => { db.exec("begin"); for (const r of rows(file)) upsert.run(r.order_id, r.status, r.updated_at); db.exec("commit"); };

load("orders.csv");
console.log("after orders.csv:", db.prepare("select count(*) as n from orders").get().n, "orders");
load("orders_2026-11-08.csv");
console.log("after the 8 Nov batch:", db.prepare("select count(*) as n from orders").get().n, "orders");
load("orders_2026-11-08.csv");
console.log("after loading it again:", db.prepare("select count(*) as n from orders").get().n, "orders");
for (const r of db.prepare(`select status, count(*) as n from orders group by status order by status`).all()) console.log(`  ${r.status}: ${r.n}`);
