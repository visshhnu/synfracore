from h import qa, code, note
SQL_INTRO = f"""
<p>MIS interviews test SQL in three layers: <b>(1) can you write it</b> (joins, group by, CASE), <b>(2) do you avoid wrong numbers</b> (NULLs, fan-out, date filters, duplicates) and <b>(3) can you make it fast and repeatable</b> (indexes, views, procedures, point-in-time logic). A senior MIS candidate is judged mostly on layer 2 and 3.</p>
<h3>The order SQL actually runs (memorise this)</h3>
{code('''FROM / JOIN  →  WHERE  →  GROUP BY  →  HAVING  →  SELECT (window functions run here)  →  DISTINCT  →  ORDER BY  →  LIMIT / TOP''','text')}
<p>This order explains most "why doesn't this work" questions: you cannot use a SELECT alias in WHERE (WHERE runs first), you cannot put a window function in WHERE (it is calculated later — wrap it in a CTE), and HAVING can filter on aggregates because it runs after GROUP BY.</p>
<h3>MySQL vs SQL Server — differences interviewers ask</h3>
<table class="t"><tr><th>Task</th><th>MySQL 8</th><th>SQL Server (T-SQL)</th></tr>
<tr><td>First N rows</td><td>LIMIT 10</td><td>SELECT TOP 10 … / OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY</td></tr>
<tr><td>Days between dates</td><td>DATEDIFF(end, start)</td><td>DATEDIFF(day, start, end)</td></tr>
<tr><td>Add days</td><td>DATE_ADD(d, INTERVAL 7 DAY)</td><td>DATEADD(day, 7, d)</td></tr>
<tr><td>Today</td><td>CURDATE()</td><td>CAST(GETDATE() AS date)</td></tr>
<tr><td>Month text</td><td>DATE_FORMAT(d,'%Y-%m')</td><td>FORMAT(d,'yyyy-MM') or CONVERT(char(7), d, 120)</td></tr>
<tr><td>dd/mm/yyyy text</td><td>DATE_FORMAT(d,'%d/%m/%Y')</td><td>CONVERT(varchar(10), d, 103)</td></tr>
<tr><td>Null replace</td><td>IFNULL(x,0) / COALESCE</td><td>ISNULL(x,0) / COALESCE</td></tr>
<tr><td>Trap</td><td colspan="2">In MySQL <code>ISNULL(x)</code> returns 1/0 (is it null?) — it is NOT a replace function. COALESCE works in both: use it.</td></tr>
<tr><td>Concatenate</td><td>CONCAT(a,b)</td><td>CONCAT(a,b) or a + b (+ gives NULL if any part is NULL)</td></tr>
<tr><td>Subtotals</td><td>GROUP BY a, b WITH ROLLUP</td><td>GROUP BY ROLLUP(a, b)</td></tr>
<tr><td>Upsert</td><td>INSERT … ON DUPLICATE KEY UPDATE</td><td>MERGE … WHEN MATCHED / NOT MATCHED</td></tr>
<tr><td>Recursive CTE</td><td>WITH RECURSIVE</td><td>WITH (no keyword)</td></tr>
<tr><td>Auto number</td><td>AUTO_INCREMENT</td><td>IDENTITY(1,1)</td></tr>
<tr><td>Group by alias</td><td>Allowed</td><td>Not allowed — repeat expression or use sub-query</td></tr>
</table>
"""

SQL_QA = [
qa("Basic","What is the difference between WHERE and HAVING?",
"WHERE filters individual rows <i>before</i> grouping; HAVING filters groups <i>after</i> aggregation, so it can use COUNT/SUM. Put every condition that does not need an aggregate in WHERE — fewer rows reach GROUP BY, so it is faster. Example: <code>WHERE claim_status='Pending' … HAVING COUNT(*) &gt; 10</code>."),
qa("Basic","Explain INNER, LEFT, RIGHT, FULL and CROSS JOIN with an MIS example.",
"INNER = only matching rows (claims that have a valid hospital). LEFT = all rows from the left + matches (all hospitals, with claim counts, including 0). RIGHT = mirror of LEFT (rarely used; rewrite as LEFT). FULL OUTER = everything from both sides — used in reconciliation (records in system A only, B only, both). MySQL has no FULL JOIN: use LEFT JOIN UNION RIGHT JOIN. CROSS JOIN = every combination — used to build a 'month × insurer' grid so months with zero claims still appear."),
qa("Basic","COUNT(*) vs COUNT(column) vs COUNT(DISTINCT column)?",
"COUNT(*) counts rows. COUNT(col) counts non-NULL values of that column. COUNT(DISTINCT col) counts unique non-NULL values. Example: <code>COUNT(closed_date)</code> = number of closed claims; <code>COUNT(DISTINCT member_id)</code> = unique members who claimed. After a LEFT JOIN use COUNT(right_table.id) so unmatched rows count as 0."),
qa("Basic","Why does <code>WHERE rejection_reason = NULL</code> return nothing?",
"NULL means unknown, and any comparison with NULL (=, &lt;&gt;, &gt;) returns UNKNOWN, which WHERE treats as false. Use <code>IS NULL</code> / <code>IS NOT NULL</code>. Related traps: <code>NOT IN (sub-query)</code> returns no rows if the sub-query has a NULL; <code>SUM</code>/<code>AVG</code> ignore NULLs (AVG of 100, NULL, 200 = 150, not 100); <code>col &lt;&gt; 'X'</code> silently excludes NULL rows."),
qa("Basic","UNION vs UNION ALL?",
"UNION removes duplicate rows (it sorts/hashes, so it is slower). UNION ALL keeps everything. For MIS stacking (monthly tables, reconciliation sections) use UNION ALL unless you really need de-duplication. Both need the same number of columns with compatible types; column names come from the first query."),
qa("Basic","DELETE vs TRUNCATE vs DROP?",
"DELETE removes chosen rows (WHERE), is fully logged, fires triggers, can be rolled back. TRUNCATE removes all rows quickly, resets IDENTITY/AUTO_INCREMENT, does not fire DELETE triggers, cannot be used on a table referenced by a foreign key. DROP removes the table itself. SQL Server: TRUNCATE can be rolled back inside a transaction. MySQL: TRUNCATE causes an implicit commit, so it cannot be rolled back."),
qa("Basic","Primary key vs unique key vs foreign key?",
"Primary key: unique + NOT NULL, one per table (claim_id). Unique key: no duplicates but allows NULL (SQL Server allows one NULL, MySQL allows many), can have several. Foreign key: column that must exist in the parent table's key (claims.policy_id → policies.policy_id) — it protects referential integrity (no orphan claims)."),
qa("Intermediate","What are window functions? Name the ones you use in MIS.",
"They calculate across a set of related rows without collapsing them (unlike GROUP BY). Syntax: <code>FUNC() OVER (PARTITION BY … ORDER BY … ROWS BETWEEN …)</code>. MIS uses: ROW_NUMBER (de-duplication, latest record), RANK/DENSE_RANK (top-N per group, leaderboards), LAG/LEAD (MoM change, gap between events), SUM() OVER (running total / YTD, % of total), AVG() OVER with ROWS frame (moving average), NTILE (quartiles), FIRST_VALUE/LAST_VALUE."),
qa("Intermediate","ROW_NUMBER vs RANK vs DENSE_RANK — values for scores 90, 90, 80?",
"ROW_NUMBER: 1, 2, 3 (unique even for ties — order between ties is random unless you add a tie-breaker). RANK: 1, 1, 3 (gap after a tie). DENSE_RANK: 1, 1, 2 (no gap). Use ROW_NUMBER to pick exactly one row, DENSE_RANK for 'top 3 values'."),
qa("Intermediate","CTE vs sub-query vs temp table vs table variable?",
"CTE (WITH …): named query for that one statement — improves readability, allows recursion; not stored. Sub-query: same idea inline. Temp table (#t in SQL Server / CREATE TEMPORARY TABLE in MySQL): physically stored for the session, can be indexed, reused across many statements, has statistics — best for large multi-step processing. Table variable (@t, SQL Server): lighter, limited statistics, fine for small row counts. Senior answer: 'I use CTEs for readability, and switch to a temp table when the same intermediate result is used several times or is large.'"),
qa("Intermediate","How do you find and delete duplicate records?",
"Find: <code>GROUP BY key columns HAVING COUNT(*) &gt; 1</code>. Delete but keep one: <code>ROW_NUMBER() OVER (PARTITION BY key columns ORDER BY id)</code> and delete rows where rn &gt; 1 (see practice S17). Steps in real life: back up the table, run SELECT first, delete inside a transaction, re-check counts, then COMMIT. Also fix the root cause (add a UNIQUE constraint or fix the upload)."),
qa("Intermediate","Stored procedure vs function vs view?",
"View: saved SELECT, behaves like a table; no parameters. Function: returns a value (scalar) or table (table-valued function); can be used inside SELECT; cannot change data (in SQL Server). Stored procedure: can take parameters, run many statements, insert/update/delete, use transactions and error handling; called with EXEC/CALL. For a daily MIS with a report-date parameter, use a procedure; for a reusable source of a dashboard, use a view."),
qa("Intermediate","What is an index? Clustered vs non-clustered?",
"An index is a sorted structure (B-tree) that lets the database find rows without scanning the whole table — like a book index. Clustered index = the table data itself is stored in that order; only one per table (in SQL Server usually the primary key; in MySQL InnoDB it is always the primary key). Non-clustered index = separate structure with the key + pointer to the row; many allowed. Covering index = includes all columns a query needs (SQL Server INCLUDE clause), so the table is not touched at all. Trade-off: indexes speed up reads but slow down inserts/updates and use storage."),
qa("Intermediate","What does SARGable mean? Give a bad and good example.",
"Search-ARGument-able: a filter that can use an index seek. Bad: <code>WHERE YEAR(received_date) = 2026</code>, <code>WHERE CONVERT(varchar, d, 103) = '01/10/2026'</code>, <code>WHERE UPPER(name) = 'X'</code>, <code>WHERE amount * 1.18 &gt; 1000</code>. Good: <code>WHERE received_date &gt;= '2026-01-01' AND received_date &lt; '2027-01-01'</code>. Rule: never wrap the indexed column in a function; move the calculation to the other side. (Verified in practice S26: 'index' full scan vs 'range' seek.)"),
qa("Intermediate","How do you write a correct date-range filter on a DATETIME column?",
"Use <code>&gt;= start AND &lt; next_day</code>. <code>BETWEEN '2026-10-01' AND '2026-10-31'</code> on a DATETIME misses everything after 00:00:00 on 31 October. The half-open range works for DATE and DATETIME and stays SARGable."),
qa("Intermediate","Normalisation (1NF, 2NF, 3NF) and why reporting databases are often de-normalised?",
"1NF: atomic values, no repeating groups. 2NF: every non-key column depends on the whole key. 3NF: no column depends on another non-key column (hospital city belongs in hospitals, not repeated in claims). Normalised design is right for transaction systems (no update anomalies). For reporting we often build a star schema — facts (claims) + dimensions (date, hospital, insurer) — slightly de-normalised so queries need fewer joins and BI tools like Power BI work best."),
qa("Advanced","What is the 'fan-out' problem and how do you prevent it?",
"When you join a 'one' table to a 'many' table, values from the one side repeat for every matching row. Summing them then multiplies the total (practice S11b: premium became hundreds of times larger). Prevention: aggregate the many side to the grain of the one side in a CTE first, then join (S11); check row counts before/after each join; know the grain of every table ('one row per claim', 'one row per payment')."),
qa("Advanced","Cohort view vs point-in-time ('as on') view — why does a report give different numbers when re-run?",
"If a report uses the CURRENT status column, re-running last month's report today shows claims that were pending then as settled now. Point-in-time logic rebuilds status from dates: open as on D = received ≤ D AND (closed IS NULL OR closed &gt; D) (practice S25). Regulators, PSU clients and auditors expect point-in-time numbers that do not change. Alternative: store daily snapshots in a history table."),
qa("Advanced","Explain transactions and ACID. What isolation level issues do you know?",
"Transaction = group of statements that succeed or fail together (BEGIN / COMMIT / ROLLBACK). ACID: Atomicity (all or nothing), Consistency (rules/constraints hold), Isolation (concurrent transactions don't see each other's half work), Durability (committed data survives a crash). Issues: dirty read (reading uncommitted data), non-repeatable read, phantom read. SQL Server default READ COMMITTED; MySQL InnoDB default REPEATABLE READ. <code>WITH (NOLOCK)</code> / READ UNCOMMITTED avoids blocking but can return uncommitted, duplicated or missing rows — not acceptable for financial MIS; prefer READ COMMITTED SNAPSHOT."),
qa("Advanced","A query that ran in 5 seconds now takes 5 minutes. How do you troubleshoot?",
"1) Check what changed: data volume, new filter, new join, schema change. 2) Look at the actual execution plan (SSMS Ctrl+M / MySQL EXPLAIN ANALYZE): table scans, key lookups, huge row-estimate vs actual differences, sorts/spills. 3) Check indexes on join and filter columns; SARGability. 4) Outdated statistics → UPDATE STATISTICS / ANALYZE TABLE. 5) Parameter sniffing in procedures (plan built for an unusual parameter) → OPTION (RECOMPILE) or OPTIMIZE FOR. 6) Blocking — check running sessions (sp_who2 / sys.dm_exec_requests, SHOW PROCESSLIST). 7) Reduce data early: select only needed columns, filter before joins, avoid SELECT *, DISTINCT used to hide fan-out, and functions on columns."),
qa("Advanced","How would you generate a report that must show every month even when there are zero claims?",
"Create (or generate) a calendar/month table — recursive CTE or a permanent Date dimension — then LEFT JOIN claims to it and use COALESCE(count,0). For 'every month × every insurer' CROSS JOIN months with insurers first, then LEFT JOIN the facts. Never rely on the fact table alone to provide the list of months."),
qa("Advanced","MERGE / upsert — how do you load a daily file into a master table?",
"Load the file into a staging table, validate it (duplicates, nulls, data types), then upsert. SQL Server: <code>MERGE dbo.claims AS t USING stg AS s ON t.claim_id = s.claim_id WHEN MATCHED THEN UPDATE SET … WHEN NOT MATCHED BY TARGET THEN INSERT …;</code>. MySQL: <code>INSERT INTO claims (…) SELECT … FROM stg ON DUPLICATE KEY UPDATE claim_status = VALUES(claim_status) …</code> (newer MySQL prefers an alias: <code>AS new … UPDATE claim_status = new.claim_status</code>). Log inserted/updated counts for audit."),
qa("Advanced","How do you make SQL output reliable for a PSU / audit report?",
"Fixed definitions documented in a data dictionary (what is 'settled', TAT start/stop); point-in-time logic with an 'as on' parameter; control totals that tie back to the source (row counts, amount totals); reconciliation with finance/payments; version-controlled scripts; peer review (maker-checker); no manual edits after export; and an output footer with run date, data cut-off and filters used."),
qa("Advanced","Triggers — when would you use or avoid them?",
"A trigger runs automatically on INSERT/UPDATE/DELETE — useful for audit logs (who changed claim status and when). Avoid business logic in triggers: they are hidden, slow bulk loads, and are hard to debug. For MIS, prefer audit columns (created_at, updated_by) or system-versioned temporal tables (SQL Server)."),
]
