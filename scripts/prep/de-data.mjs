// Data Engineer prep workbook (PREP14, 2026-12-27): generates the synthetic
// SynfraMart practice files from a fixed seed. SynfraMart is a fictional
// e-commerce company: no real people, companies or addresses. Customers are
// ids plus example.com addresses and an Indian city; there are no names.
//
//   node scripts/prep/de-data.mjs --write   writes public/downloads/prep/data-engineer/
//   import { generate } from "./de-data.mjs" returns { file: Buffer } (pure,
//   deterministic: test-prep-data-engineer checks the downloads equal it).
//
// The two .zip files (the dbt project and the Airflow DAGs) are written by
// a tiny store-only zip writer with fixed timestamps, so they are
// byte-for-byte reproducible too.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const OUT_DIR = join(process.cwd(), "public/downloads/prep/data-engineer");

/** mulberry32: small, fast, deterministic. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n, w) => String(n).padStart(w, "0");
const csv = (cols, rows) => [cols.join(","), ...rows.map((r) => cols.map((c) => (r[c] === null || r[c] === undefined ? "" : String(r[c]))).join(","))].join("\n") + "\n";
const ist = (d) => {
  // d: Date in UTC; print as IST with offset.
  const t = new Date(d.getTime() + 330 * 60000);
  return `${t.toISOString().slice(0, 19)}+05:30`;
};
const utc = (d) => d.toISOString().slice(0, 19) + "Z";

const CITIES = [
  ["Bengaluru", "Karnataka"], ["Mumbai", "Maharashtra"], ["Pune", "Maharashtra"], ["Hyderabad", "Telangana"],
  ["Chennai", "Tamil Nadu"], ["Delhi", "Delhi"], ["Kolkata", "West Bengal"], ["Ahmedabad", "Gujarat"],
  ["Jaipur", "Rajasthan"], ["Kochi", "Kerala"], ["Lucknow", "Uttar Pradesh"], ["Indore", "Madhya Pradesh"],
];
const CATEGORIES = {
  Kitchen: ["Steel Bottle 1L", "Non-stick Pan 24cm", "Glass Jar Set", "Pressure Cooker 3L", "Chopping Board", "Spice Box", "Mixer Jar", "Tiffin Box"],
  Electronics: ["USB-C Cable 1m", "Power Bank 10000mAh", "Wireless Mouse", "Earbuds", "Smart Plug", "LED Desk Lamp", "Phone Stand", "Laptop Sleeve 14in"],
  Fashion: ["Cotton Kurta", "Running Shoes", "Denim Jeans", "Silk Dupatta", "Wool Socks Pack", "Leather Belt", "Rain Jacket", "Canvas Tote"],
  Books: ["SQL Pocket Notes", "Python Workbook", "Data Stories", "Mystery Novel", "Kids Atlas", "Cookbook", "Poetry Collection", "Exam Guide"],
  Grocery: ["Basmati Rice 5kg", "Toor Dal 1kg", "Filter Coffee 500g", "Green Tea 100", "Cold-pressed Oil 1L", "Jaggery 1kg", "Millet Mix", "Dry Fruits 250g"],
  Home: ["Bedsheet Double", "Cushion Covers", "Wall Clock", "Door Mat", "Storage Basket", "Table Runner", "Curtain Set", "Plant Pot"],
};
const PRICES = { Kitchen: [199, 2499], Electronics: [149, 3999], Fashion: [249, 2999], Books: [149, 799], Grocery: [99, 1299], Home: [179, 1999] };

/** The SynfraMart data, as plain objects (also used by the tests). */
export function buildData() {
  const r = rng(20261108);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

  // Products.
  const products = [];
  let pn = 1;
  for (const [cat, names] of Object.entries(CATEGORIES)) {
    for (const name of names) {
      const [lo, hi] = PRICES[cat];
      const price = Math.round((lo + r() * (hi - lo)) / 10) * 10 - 1;
      products.push({ product_id: `P${pad(pn, 3)}`, product_name: `SynfraMart ${name}`, category: cat, price_inr: price, is_active: pn % 23 === 0 ? "false" : "true" });
      pn++;
    }
  }
  const FLASH = "P017"; // the flash-sale product on 2026-11-06 (skew)

  // Customers.
  const customers = [];
  for (let i = 1; i <= 400; i++) {
    const [city, state] = pick(CITIES);
    const signup = new Date(Date.UTC(2024, 0, 1) + Math.floor(r() * 1035) * 86400000);
    const seg = r() < 0.12 ? "vip" : r() < 0.55 ? "regular" : "new";
    const d = signup.toISOString().slice(0, 10);
    customers.push({ customer_id: `C${pad(i, 4)}`, email: `c${pad(i, 4)}@example.com`, city, state, segment: seg, signup_date: d, updated_at: `${d}T00:00:00+05:30` });
  }
  // Customer changes for SCD type 2 (moves and segment upgrades).
  const customer_updates = [];
  const movers = new Set();
  while (movers.size < 27) movers.add(int(1, 400));
  const sortedMovers = [...movers].sort((a, b) => a - b);
  sortedMovers.forEach((n, k) => {
    const c = customers[n - 1];
    const day = 2 + (k % 4);
    let [city, state] = pick(CITIES);
    if (city === c.city) [city, state] = CITIES[(CITIES.findIndex((x) => x[0] === city) + 1) % CITIES.length];
    const seg = k % 3 === 0 ? (c.segment === "vip" ? "vip" : c.segment === "regular" ? "vip" : "regular") : c.segment;
    customer_updates.push({ customer_id: c.customer_id, city, state, segment: seg, updated_at: `2026-11-0${day}T${pad(9 + (k % 9), 2)}:${pad((k * 7) % 60, 2)}:00+05:30` });
    if (k % 9 === 0) customer_updates.push({ customer_id: c.customer_id, city, state, segment: "vip", updated_at: `2026-11-0${day + 1}T18:00:00+05:30` });
  });
  customer_updates.sort((a, b) => (a.updated_at < b.updated_at ? -1 : a.updated_at > b.updated_at ? 1 : a.customer_id < b.customer_id ? -1 : 1));

  // Orders, 2026-11-01 .. 2026-11-07 (IST). 2026-11-05 is a short day: an
  // upstream outage dropped most of the afternoon's orders.
  // Hours from order to its current status (capped at the export time).
  const HOURS_TO_UPDATE = { placed: 0, cancelled: 2, shipped: 20, delivered: 72, returned: 96 };
  const CUTOFF = Date.UTC(2026, 10, 7, 18, 29, 59); // 7 Nov 23:59:59 IST: the export time
  const perDay = { 1: 290, 2: 305, 3: 298, 4: 312, 5: 141, 6: 336, 7: 318 };
  const orders = [], order_items = [], payments = [];
  let on = 100001, pay = 500001;
  for (let day = 1; day <= 7; day++) {
    for (let k = 0; k < perDay[day]; k++) {
      // Orders between 08:00 and 23:59 IST.
      const minute = day === 5 ? int(8 * 60, 13 * 60) : r() < 0.1 ? int(15, 329) : int(8 * 60, 23 * 60 + 59);
      const ts = new Date(Date.UTC(2026, 10, day, 0, 0, int(0, 59)) + (minute - 330) * 60000);
      const order_id = `O${on++}`;
      const customer_id = `C${pad(int(1, 400), 4)}`;
      const channel = r() < 0.62 ? "app" : "web";
      const lines = int(1, 4);
      let total = 0;
      const used = new Set();
      for (let ln = 1; ln <= lines; ln++) {
        let p = day === 6 && r() < 0.42 ? products.find((x) => x.product_id === FLASH) : pick(products);
        if (used.has(p.product_id)) p = products[(products.indexOf(p) + 1) % products.length];
        used.add(p.product_id);
        const qty = r() < 0.8 ? 1 : int(2, 3);
        const unit = p.product_id === FLASH && day === 6 ? Math.round(p.price_inr * 0.6) : p.price_inr;
        order_items.push({ order_id, line_no: ln, product_id: p.product_id, quantity: qty, unit_price_inr: unit });
        total += qty * unit;
      }
      const age = 7 - day;
      const roll = r();
      const status = roll < 0.05 ? "cancelled" : age >= 3 ? (roll < 0.09 ? "returned" : "delivered") : age >= 1 ? "shipped" : "placed";
      orders.push({ order_id, customer_id, order_ts: ist(ts), channel, status, total_inr: total, updated_at: ist(new Date(Math.min(ts.getTime() + HOURS_TO_UPDATE[status] * 3600000, CUTOFF))) });
      const method = r() < 0.55 ? "upi" : r() < 0.6 ? "card" : r() < 0.4 ? "netbanking" : "cod";
      if (method !== "cod" && r() < 0.06) payments.push({ payment_id: `PAY${pay++}`, order_id, method, status: "failed", amount_inr: total, paid_ts: ist(new Date(ts.getTime() + 60000)) });
      const pstatus = status === "cancelled" ? (method === "cod" ? null : "refunded") : method === "cod" ? (status === "delivered" || status === "returned" ? "success" : "pending") : "success";
      if (pstatus) payments.push({ payment_id: `PAY${pay++}`, order_id, method, status: pstatus, amount_inr: total, paid_ts: method === "cod" && pstatus !== "pending" ? ist(new Date(ts.getTime() + 2 * 86400000)) : ist(new Date(ts.getTime() + 120000)) });
    }
  }
  // Data problems the workbook teaches with (counts are stated on the page
  // and re-counted by the tests):
  // (1) 5 orders whose header total does not match their lines.
  for (const i of [37, 411, 902, 1333, 1890]) orders[i].total_inr += 100;
  // (2) 3 orders for a customer id that does not exist.
  for (const i of [120, 777, 1500]) orders[i].customer_id = "C9999";
  // (3) the extract re-sent an older version of 40 orders: same order_id,
  //     status "placed" and the original updated_at.
  const extract = orders.map((o) => ({ ...o }));
  const resent = [];
  for (let i = 3; resent.length < 40; i += 37) if (orders[i].status !== "placed") resent.push({ ...orders[i], status: "placed", updated_at: orders[i].order_ts });
  // (4) 25 rows duplicated exactly (a retried page of the export).
  const dupes = [];
  for (let i = 11; dupes.length < 25; i += 79) dupes.push({ ...orders[i % orders.length] });
  const ordersFile = [...extract, ...resent, ...dupes].sort((a, b) => (a.order_ts < b.order_ts ? -1 : a.order_ts > b.order_ts ? 1 : a.order_id < b.order_id ? -1 : a.order_id > b.order_id ? 1 : a.updated_at < b.updated_at ? -1 : 1));

  // The next day's batch: 100 new orders and 30 status changes (MERGE).
  const batch = [];
  for (let k = 0; k < 100; k++) {
    const ts = new Date(Date.UTC(2026, 10, 8, 2, 30) + int(0, 15 * 60) * 60000);
    batch.push({ order_id: `O${on++}`, customer_id: `C${pad(int(1, 400), 4)}`, order_ts: ist(ts), channel: r() < 0.62 ? "app" : "web", status: "placed", total_inr: int(2, 120) * 50 - 1, updated_at: ist(ts) });
  }
  const shipped = orders.filter((o) => o.status === "shipped");
  for (let k = 0; k < 30; k++) {
    const o = shipped[(k * 13) % shipped.length];
    batch.push({ ...o, status: k % 10 === 9 ? "returned" : "delivered", updated_at: `2026-11-08T${pad(10 + (k % 8), 2)}:${pad((k * 11) % 60, 2)}:00+05:30` });
  }
  batch.sort((a, b) => (a.order_id < b.order_id ? -1 : 1));

  // Clickstream, 2026-11-07 (UTC), from the app and the website.
  const clicks = [];
  let ev = 1;
  const pages = ["/", "/search", "/category", "/product", "/cart", "/checkout", "/order-confirmed"];
  for (let s = 1; s <= 900; s++) {
    const session_id = `S${pad(s, 5)}`;
    const customer_id = r() < 0.6 ? `C${pad(int(1, 400), 4)}` : null;
    const device = r() < 0.62 ? "app" : r() < 0.7 ? "mobile-web" : "desktop-web";
    let t = new Date(Date.UTC(2026, 10, 7, 2, 30) + int(0, 16 * 3600) * 1000);
    const steps = [["page_view", "/"]];
    const views = int(1, 4);
    for (let v = 0; v < views; v++) steps.push(["page_view", pick(pages.slice(1, 4))]);
    const prod = pick(products).product_id;
    steps.push(["product_view", "/product"]);
    if (r() < 0.35) { steps.push(["add_to_cart", "/cart"]); if (r() < 0.55) { steps.push(["checkout_start", "/checkout"]); if (r() < 0.7) steps.push(["purchase", "/order-confirmed"]); } }
    for (const [event_type, page] of steps) {
      t = new Date(t.getTime() + int(5, 90) * 1000);
      const late = r() < 0.02;
      const received = new Date(t.getTime() + (late ? int(20, 90) * 60000 : int(1, 4) * 1000));
      clicks.push({ event_id: `E${pad(ev++, 6)}`, session_id, customer_id, event_type, page, product_id: ["product_view", "add_to_cart", "purchase"].includes(event_type) ? prod : null, device, event_ts: utc(t), received_ts: utc(received) });
    }
  }
  // 40 events delivered twice by the collector's retry (same event_id).
  const again = [];
  for (let i = 7; again.length < 40; i += 97) again.push({ ...clicks[i], received_ts: utc(new Date(new Date(clicks[i].received_ts).getTime() + 2000)) });
  const clickFile = [...clicks, ...again].sort((a, b) => (a.received_ts < b.received_ts ? -1 : a.received_ts > b.received_ts ? 1 : a.event_id < b.event_id ? -1 : 1));

  // CDC: change events for 12 orders from the orders database (Debezium-like
  // envelope: op r = snapshot read, c = create, u = update, d = delete),
  // with a log sequence number (lsn). The file is in ARRIVAL order, which is
  // not lsn order for every key: apply by lsn.
  const cdc = [];
  let lsn = 9000;
  const row = (id, status, total) => ({ order_id: id, status, total_inr: total });
  const cdcIds = Array.from({ length: 8 }, (_, k) => orders[1700 + k * 3]);
  for (const o of cdcIds) cdc.push({ op: "r", lsn: lsn += 10, ts_ms: 1794787200000, before: null, after: row(o.order_id, "placed", o.total_inr) });
  const newIds = ["O109001", "O109002", "O109003", "O109004"];
  newIds.forEach((id, k) => cdc.push({ op: "c", lsn: lsn += 10, ts_ms: 1794790800000 + k * 60000, before: null, after: row(id, "placed", 999 + k * 250) }));
  const flow = ["shipped", "delivered"];
  cdcIds.slice(0, 6).forEach((o, k) => flow.forEach((st, j) => cdc.push({ op: "u", lsn: lsn += 10, ts_ms: 1794794400000 + (k * 2 + j) * 600000, before: row(o.order_id, j === 0 ? "placed" : "shipped", o.total_inr), after: row(o.order_id, st, o.total_inr) })));
  cdc.push({ op: "u", lsn: lsn += 10, ts_ms: 1794801600000, before: row("O109002", "placed", 1249), after: row("O109002", "placed", 1149) });
  cdc.push({ op: "d", lsn: lsn += 10, ts_ms: 1794805200000, before: row(cdcIds[7].order_id, "placed", cdcIds[7].total_inr), after: null });
  cdc.push({ op: "d", lsn: lsn += 10, ts_ms: 1794808800000, before: row("O109004", "placed", 1749), after: null });
  // Arrival order: swap a few neighbours so lsn order != file order.
  const arrival = [...cdc];
  for (const i of [9, 14, 21]) [arrival[i], arrival[i + 1]] = [arrival[i + 1], arrival[i]];

  return { products, customers, customer_updates, orders: ordersFile, order_items, payments, batch, clicks: clickFile, cdc: arrival, FLASH };
}

const ORDER_COLS = ["order_id", "customer_id", "order_ts", "channel", "status", "total_inr", "updated_at"];

// ---------- the dbt project (dbt-core 1.12 + dbt-duckdb 1.12) ----------
const DBT = {
  "synframart_dbt/dbt_project.yml": `name: synframart
version: "1.0.0"
profile: synframart

model-paths: ["models"]
snapshot-paths: ["snapshots"]
test-paths: ["tests"]

vars:
  as_of: "2026-11-07T23:59:59+05:30"   # which customer changes are visible (SCD2 demo)

models:
  synframart:
    staging:
      +materialized: view
    marts:
      +materialized: table
`,
  "synframart_dbt/profiles.yml": `# Local DuckDB file next to the project: nothing to install but pip packages.
synframart:
  target: dev
  outputs:
    dev:
      type: duckdb
      path: synframart.duckdb
      threads: 1
`,
  "synframart_dbt/models/sources.yml": `version: 2

sources:
  - name: raw
    description: The SynfraMart practice CSVs, one folder up from this project.
    config:
      external_location: "read_csv('../{name}.csv', header = true)"
    tables:
      - name: orders
      - name: order_items
      - name: customers
      - name: customer_updates
      - name: payments
      - name: products
      - name: clickstream
        description: App and website events (JSON Lines).
        config:
          external_location: "read_json('../clickstream.jsonl')"
`,
  "synframart_dbt/models/staging/stg_orders.sql": `-- One row per order: the extract re-sends old versions and duplicate rows,
-- so keep the latest version of each order_id.
select
    order_id,
    customer_id,
    cast(order_ts as timestamptz) as order_ts,
    channel,
    status,
    cast(total_inr as integer) as total_inr,
    cast(updated_at as timestamptz) as updated_at
from {{ source('raw', 'orders') }}
qualify row_number() over (partition by order_id order by updated_at desc) = 1
`,
  "synframart_dbt/models/staging/stg_order_items.sql": `select
    order_id,
    cast(line_no as integer) as line_no,
    product_id,
    cast(quantity as integer) as quantity,
    cast(unit_price_inr as integer) as unit_price_inr,
    cast(quantity as integer) * cast(unit_price_inr as integer) as line_total_inr
from {{ source('raw', 'order_items') }}
`,
  "synframart_dbt/models/staging/stg_customers.sql": `-- The customer list as it looked at var('as_of'): base rows plus the
-- latest change on or before that time (used by the snapshot).
with changes as (
    select * from {{ source('raw', 'customer_updates') }}
    where cast(updated_at as timestamptz) <= cast('{{ var("as_of") }}' as timestamptz)
    qualify row_number() over (partition by customer_id order by updated_at desc) = 1
)
select
    c.customer_id,
    c.email,
    coalesce(ch.city, c.city) as city,
    coalesce(ch.state, c.state) as state,
    coalesce(ch.segment, c.segment) as segment,
    cast(c.signup_date as date) as signup_date,
    cast(coalesce(ch.updated_at, c.updated_at) as timestamptz) as updated_at
from {{ source('raw', 'customers') }} as c
left join changes as ch using (customer_id)
`,
  "synframart_dbt/models/staging/stg_payments.sql": `select
    payment_id,
    order_id,
    method,
    status,
    cast(amount_inr as integer) as amount_inr,
    cast(paid_ts as timestamptz) as paid_ts
from {{ source('raw', 'payments') }}
`,
  "synframart_dbt/models/staging/stg_products.sql": `select
    product_id,
    product_name,
    category,
    cast(price_inr as integer) as price_inr,
    cast(is_active as boolean) as is_active
from {{ source('raw', 'products') }}
`,
  "synframart_dbt/models/marts/fct_orders.sql": `{{ config(materialized='incremental', unique_key='order_id', incremental_strategy='delete+insert') }}

-- One row per order with its line count. Incremental: a re-run only
-- reprocesses orders updated after the newest updated_at already loaded.
select
    o.order_id,
    o.customer_id,
    o.order_ts,
    cast(timezone('Asia/Kolkata', o.order_ts) as date) as order_date,
    o.channel,
    o.status,
    o.total_inr,
    count(i.line_no) as line_count,
    o.updated_at
from {{ ref('stg_orders') }} as o
left join {{ ref('stg_order_items') }} as i using (order_id)
{% if is_incremental() %}
where o.updated_at > (select max(updated_at) from {{ this }})
{% endif %}
group by all
`,
  "synframart_dbt/models/marts/funnel.sql": `-- Sessions reaching each step of the purchase funnel, per device.
-- Repeated events (same event_id) are dropped first.
with events as (
    select distinct event_id, session_id, device, event_type
    from {{ source('raw', 'clickstream') }}
), sessions as (
    select session_id, any_value(device) as device,
           bool_or(event_type = 'product_view') as viewed,
           bool_or(event_type = 'add_to_cart') as carted,
           bool_or(event_type = 'purchase') as purchased
    from events group by session_id
)
select device,
       count(*) as sessions,
       count(*) filter (where viewed) as viewed_product,
       count(*) filter (where carted) as added_to_cart,
       count(*) filter (where purchased) as purchased
from sessions
group by device
order by device
`,
  "synframart_dbt/models/marts/mart_daily_sales.sql": `-- Daily sales in IST for the dashboard: cancelled orders excluded.
select
    order_date,
    count(*) as orders,
    sum(total_inr) as revenue_inr,
    round(avg(total_inr), 2) as avg_order_inr
from {{ ref('fct_orders') }}
where status <> 'cancelled'
group by order_date
order by order_date
`,
  "synframart_dbt/models/schema.yml": `version: 2

models:
  - name: stg_orders
    columns:
      - name: order_id
        data_tests: [unique, not_null]
      - name: status
        data_tests:
          - accepted_values:
              arguments:
                values: ["placed", "shipped", "delivered", "cancelled", "returned"]
      - name: customer_id
        data_tests:
          - relationships:
              arguments:
                to: ref('stg_customers')
                field: customer_id
              config:
                severity: warn   # 3 orders point at a customer id that does not exist
  - name: fct_orders
    columns:
      - name: order_id
        data_tests: [unique, not_null]
  - name: mart_daily_sales
    columns:
      - name: order_date
        data_tests: [unique, not_null]
`,
  "synframart_dbt/tests/assert_order_totals_match_lines.sql": `-- Singular test: an order's header total must equal the sum of its lines.
-- It returns the failing rows; dbt fails (or warns) when any come back.
{{ config(severity='warn') }}
select o.order_id, o.total_inr, sum(i.line_total_inr) as lines_inr
from {{ ref('stg_orders') }} as o
join {{ ref('stg_order_items') }} as i using (order_id)
group by o.order_id, o.total_inr
having o.total_inr <> sum(i.line_total_inr)
`,
  "synframart_dbt/snapshots/customers_snapshot.yml": `snapshots:
  - name: customers_snapshot
    relation: ref('stg_customers')
    config:
      unique_key: customer_id
      strategy: timestamp
      updated_at: updated_at
`,
  "synframart_dbt/README.md": `# SynfraMart dbt project (practice)

Fictional data. Unzip this folder next to the SynfraMart CSV files, so
that \`../orders.csv\` is the practice file, then:

    pip install dbt-core dbt-duckdb
    cd synframart_dbt
    dbt build --profiles-dir .

Models read the CSVs through DuckDB's read_csv (see models/sources.yml) and
write a local file, synframart.duckdb. No server, no cloud account.
`,
};

// ---------- Airflow 3 DAG files (parsed and imported, not scheduled) ----------
const DAGS = {
  "synframart_dags/daily_sales.py": `"""SynfraMart: load yesterday's orders and rebuild the daily sales mart.

Airflow 3 style: DAG from airflow.sdk, operators from the standard provider.
Idempotent: each run replaces only its own day (the data interval), so a
retry or a backfill never doubles the rows.

Airflow 3 runs a bare cron string on CronTriggerTimetable: a zero-width data
interval, so {{ ds }} would be the run's own date. CronDataIntervalTimetable
gives the "run at the end of the day it covers" behaviour: the 02:30 UTC run
on 8 Nov has data interval 7 Nov 02:30 to 8 Nov 02:30 and ds = 2026-11-07.
"""
from datetime import datetime, timedelta

from airflow.providers.standard.operators.bash import BashOperator
from airflow.providers.standard.operators.python import PythonOperator
from airflow.providers.standard.sensors.filesystem import FileSensor
from airflow.sdk import DAG
from airflow.timetables.interval import CronDataIntervalTimetable

DATA = "/data/synframart"  # where the export lands; change for your machine


def load_orders(ds: str) -> None:
    """Replace the run's day in the orders table (delete, then insert)."""
    import duckdb

    con = duckdb.connect(f"{DATA}/warehouse.duckdb")
    con.execute("set TimeZone = 'Asia/Kolkata'")  # SynfraMart reports by IST date
    con.execute("create table if not exists orders as select * from read_csv(?) limit 0", [f"{DATA}/orders.csv"])
    con.execute("begin")
    con.execute("delete from orders where cast(order_ts as date) = ?", [ds])
    con.execute("insert into orders select * from read_csv(?) where cast(order_ts as date) = ?", [f"{DATA}/orders.csv", ds])
    con.execute("commit")


with DAG(
    dag_id="synframart_daily_sales",
    start_date=datetime(2026, 11, 1),
    schedule=CronDataIntervalTimetable("30 2 * * *", timezone="UTC"),  # 08:00 IST
    catchup=False,
    max_active_runs=1,
    default_args={"retries": 2, "retry_delay": timedelta(minutes=5)},
    tags=["synframart", "daily"],
) as dag:
    wait_for_export = FileSensor(
        task_id="wait_for_export",
        filepath=f"{DATA}/orders.csv",
        mode="reschedule",  # frees the worker slot between checks
        poke_interval=300,
        timeout=2 * 60 * 60,
    )
    load = PythonOperator(task_id="load_orders", python_callable=load_orders, op_kwargs={"ds": "{{ ds }}"})
    build_mart = BashOperator(task_id="dbt_build_mart", bash_command="cd /opt/synframart_dbt && dbt build --select +mart_daily_sales")

    wait_for_export >> load >> build_mart
`,
  "synframart_dags/clickstream_hourly.py": `"""SynfraMart: hourly clickstream counts, written with the TaskFlow API.

Publishes an asset when done, so the funnel DAG can run on data, not on
the clock. The schedule is a data-interval timetable: a bare "@hourly" in
Airflow 3 gives a zero-width interval (start == end), and this query would
select nothing.
"""
from datetime import datetime

from airflow.sdk import Asset, dag, task
from airflow.timetables.interval import CronDataIntervalTimetable

HOURLY = Asset("file:///data/synframart/clicks_hourly.parquet")


@dag(start_date=datetime(2026, 11, 1), schedule=CronDataIntervalTimetable("0 * * * *", timezone="UTC"), catchup=False, max_active_runs=1, tags=["synframart", "clickstream"])
def synframart_clickstream_hourly():
    @task
    def extract(data_interval_start=None, data_interval_end=None) -> dict:
        # Only the run's own hour: re-running an hour gives the same result.
        return {"start": str(data_interval_start), "end": str(data_interval_end)}

    @task(outlets=[HOURLY])
    def aggregate(window: dict) -> int:
        import duckdb

        sql = """
            copy (
              select date_trunc('hour', cast(event_ts as timestamptz)) as hour, event_type, count(distinct event_id) as events
              from read_json('/data/synframart/clickstream.jsonl')
              where cast(event_ts as timestamptz) >= cast(? as timestamptz) and cast(event_ts as timestamptz) < cast(? as timestamptz)
              group by all
            ) to '/data/synframart/clicks_hourly.parquet' (format parquet)
        """
        duckdb.execute(sql, [window["start"], window["end"]])
        return 1

    aggregate(extract())


clickstream_dag = synframart_clickstream_hourly()
`,
  "synframart_dags/funnel_on_asset.py": `"""SynfraMart: rebuild the funnel table whenever the hourly clicks asset updates."""
from datetime import datetime

from airflow.providers.standard.operators.bash import BashOperator
from airflow.sdk import DAG, Asset

with DAG(
    dag_id="synframart_funnel",
    start_date=datetime(2026, 11, 1),
    schedule=[Asset("file:///data/synframart/clicks_hourly.parquet")],
    catchup=False,
    tags=["synframart", "clickstream"],
) as dag:
    BashOperator(task_id="dbt_build_funnel", bash_command="cd /opt/synframart_dbt && dbt build --select funnel")
`,
  "synframart_dags/README.md": `# SynfraMart Airflow DAGs (practice)

Three Airflow 3 DAG files. They were parsed and imported with
apache-airflow 3.4.1 to list their tasks; they were not scheduled or run.
Paths such as /data/synframart are placeholders for your machine.
`,
};

// ---------- a tiny deterministic store-only zip writer ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
/** Store-only zip; every entry dated 2026-11-08 00:00 (DOS time), sorted by name. */
export function zip(files) {
  const DOS_TIME = 0, DOS_DATE = ((2026 - 1980) << 9) | (11 << 5) | 8;
  const locals = [], centrals = [];
  let offset = 0;
  for (const name of Object.keys(files).sort()) {
    const data = Buffer.from(files[name].replace(/\r\n/g, "\n"), "utf8");
    const nm = Buffer.from(name, "utf8");
    const crc = crc32(data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(0, 8);
    lh.writeUInt16LE(DOS_TIME, 10); lh.writeUInt16LE(DOS_DATE, 12); lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(nm.length, 26); lh.writeUInt16LE(0, 28);
    locals.push(lh, nm, data);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(0, 10);
    ch.writeUInt16LE(DOS_TIME, 12); ch.writeUInt16LE(DOS_DATE, 14); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(data.length, 20);
    ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(nm.length, 28); ch.writeUInt32LE(0, 30); ch.writeUInt32LE(0, 34);
    ch.writeUInt32LE(0, 38); ch.writeUInt32LE(offset, 42);
    centrals.push(ch, nm);
    offset += 30 + nm.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  const n = Object.keys(files).length;
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(n, 8); end.writeUInt16LE(n, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}
export const DBT_FILES = DBT;
export const DAG_FILES = DAGS;

const README = `# SynfraMart practice files (Data Engineer workbook)

SynfraMart is a fictional Indian e-commerce company. Every row is
synthetic, made from a fixed seed by scripts/prep/de-data.mjs: no real
people, customers or companies. Customer e-mail addresses use example.com.
Order times are IST (+05:30); clickstream times are UTC (Z).

| File | What it is |
|---|---|
| orders.csv | Orders 1–7 Nov 2026 as the source system exported them, with re-sent old versions and duplicate rows |
| order_items.csv | Order lines: product, quantity, unit price |
| customers.csv | 400 customers: city, state, segment, sign-up date |
| customer_updates.csv | Customer moves and segment changes, 2–6 Nov (SCD type 2) |
| products.csv | 48 products in 6 categories |
| payments.csv | Payment attempts: UPI, card, net banking, cash on delivery |
| orders_2026-11-08.csv | The next day's batch: new orders and status changes (MERGE) |
| clickstream.jsonl | App and website events for 7 Nov, with late and repeated events |
| cdc_orders.jsonl | Change events from the orders database, in arrival order |
| synframart_dbt.zip | A small dbt project (dbt-core + dbt-duckdb) on these files |
| synframart_dags.zip | Three Airflow 3 DAG files |

Put every file in one folder and unzip the two zips there.
`;

/** Every download: file name -> Buffer. */
export function generate() {
  const d = buildData();
  const files = {
    "orders.csv": csv(ORDER_COLS, d.orders),
    "order_items.csv": csv(["order_id", "line_no", "product_id", "quantity", "unit_price_inr"], d.order_items),
    "customers.csv": csv(["customer_id", "email", "city", "state", "segment", "signup_date", "updated_at"], d.customers),
    "customer_updates.csv": csv(["customer_id", "city", "state", "segment", "updated_at"], d.customer_updates),
    "products.csv": csv(["product_id", "product_name", "category", "price_inr", "is_active"], d.products),
    "payments.csv": csv(["payment_id", "order_id", "method", "status", "amount_inr", "paid_ts"], d.payments),
    "orders_2026-11-08.csv": csv(ORDER_COLS, d.batch),
    "clickstream.jsonl": d.clicks.map((e) => JSON.stringify(e)).join("\n") + "\n",
    "cdc_orders.jsonl": d.cdc.map((e) => JSON.stringify(e)).join("\n") + "\n",
    "README.md": README,
  };
  const out = Object.fromEntries(Object.entries(files).map(([k, v]) => [k, Buffer.from(v, "utf8")]));
  out["synframart_dbt.zip"] = zip(DBT);
  out["synframart_dags.zip"] = zip(DAGS);
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href && process.argv.includes("--write")) {
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  for (const [name, buf] of Object.entries(generate())) writeFileSync(join(OUT_DIR, name), buf);
  for (const f of readdirSync(OUT_DIR).sort()) console.log(f);
}
