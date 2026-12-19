// Compares a live query result (node:sqlite rows) with a STORED result set
// from a real run on another engine (MariaDB). Pure. Used by
// scripts/test-prep-sql.mjs.
//
// Cells: "NULL" ↔ null; a stored cell that looks like a number matches a live
// number when they differ by less than half a unit of the stored cell's last
// decimal place (MariaDB prints DECIMAL as "58253400.00", SQLite returns
// 58253400); anything else is compared as text.
//
// Order: `keys` are the column indexes of the query's ORDER BY. Rows must
// come in the same key order; rows that tie on the keys may come in any order
// (engines order ties differently). With `limit`, the live query ran without
// its LIMIT, and the stored rows must be the first `limit` rows up to ties.

const NUM_RE = /^-?\d+(?:\.\d+)?$/;

export function cellMatches(stored, live) {
  if (stored === "NULL") return live === null;
  if (live === null || live === undefined) return false;
  if (NUM_RE.test(stored) && (typeof live === "number" || typeof live === "bigint" || NUM_RE.test(String(live)))) {
    const decimals = stored.includes(".") ? stored.split(".")[1].length : 0;
    return Math.abs(Number(stored) - Number(live)) < 0.5 * 10 ** -decimals + 1e-9;
  }
  return stored === String(live);
}

const rowMatches = (stored, live) => stored.length === live.length && stored.every((c, i) => cellMatches(c, live[i]));
const keyOf = (row, keys) => keys.map((k) => row[k]);
const keysMatch = (storedRow, liveRow, keys) => keys.every((k) => cellMatches(storedRow[k], liveRow[k]));

/** Problems ([] = match). `set` = { cols, rows, total }; `liveRows` = objects. */
export function compareResult(set, liveRows, { keys, limit } = {}) {
  const problems = [];
  const live = liveRows.map((r) => Object.values(r));
  const liveCols = liveRows.length ? Object.keys(liveRows[0]) : set.cols;
  if (liveCols.length !== set.cols.length) problems.push(`${liveCols.length} columns, stored ${set.cols.length}`);
  const want = limit === undefined ? set.total : Math.min(limit, live.length);
  if (limit === undefined && live.length !== set.total) problems.push(`${live.length} rows, stored total ${set.total}`);
  if (limit !== undefined && set.total !== want) problems.push(`stored ${set.total} rows, expected min(LIMIT ${limit}, ${live.length})`);
  if (problems.length) return problems;
  const k = keys ?? set.cols.map((_, i) => i);
  // Walk the stored rows in groups of equal keys.
  let i = 0;
  while (i < set.rows.length) {
    let j = i;
    while (j + 1 < set.rows.length && keyOf(set.rows[j + 1], k).join("\u0001") === keyOf(set.rows[i], k).join("\u0001")) j++;
    // Live rows of the same key group, starting at position i.
    const group = [];
    for (let x = i; x < live.length && keysMatch(set.rows[i], live[x], k); x++) group.push(live[x]);
    if (group.length < j - i + 1) { problems.push(`row ${i + 1}: key order differs (stored ${JSON.stringify(set.rows[i])}, live ${JSON.stringify(live[i] ?? null)})`); break; }
    const pool = [...group];
    for (let r = i; r <= j; r++) {
      const at = pool.findIndex((lr) => rowMatches(set.rows[r], lr));
      if (at < 0) { problems.push(`row ${r + 1}: ${JSON.stringify(set.rows[r])} not found in the live result`); break; }
      pool.splice(at, 1);
    }
    if (problems.length) break;
    // A key group cut off by the stored-row limit (14) or LIMIT is a subset;
    // a complete group must have the same size on both sides.
    const cut = j === set.rows.length - 1 && (set.rows.length < set.total || limit !== undefined);
    if (!cut && group.length !== j - i + 1) { problems.push(`row ${i + 1}: ${group.length} live rows tie on the order keys, stored ${j - i + 1}`); break; }
    i = j + 1;
  }
  return problems;
}
