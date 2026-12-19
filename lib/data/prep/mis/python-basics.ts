// MIS — "Python for MIS" (2 notes).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/content_rest.py (PY_INTRO);
// this file is now the source (the build/*.py files are history).
import type { PrepSection } from "../types";
import { authorReviewed, sourceChecked, pandas3, V } from "./sources";

export const pythonBasics: PrepSection = {
  slug: "python-basics",
  title: "Python for MIS",
  intro: "How Python is tested in an MIS round, and a SQL → pandas translation table.",
  items: [
    {
      id: "py-what",
      type: "note",
      level: "Basic",
      tags: ["python", "pandas"],
      title: "How Python is tested in an MIS round",
      body: [
        {
          md: "In MIS interviews Python is tested as an **automation and analysis tool**, not as software engineering. Expect: pandas (read, clean, merge, group, pivot, dates), writing Excel output, automating a daily report, connecting to SQL, and explaining when Python is better than Excel/SQL. Since **pandas 3.0 (January 2026)**, Copy-on-Write is always on and text columns use a dedicated `str` dtype — mention this to show your knowledge is current.",
        },
      ],
      sources: [pandas3],
      volatile: V,
      verification: sourceChecked("pandas 3.0.0 release date (21 January 2026), Copy-on-Write and the str dtype read on the pandas 3.0.0 release notes."),
    },
    {
      id: "sql-to-pandas",
      type: "note",
      level: "Intermediate",
      tags: ["python", "pandas", "sql"],
      title: "SQL → pandas translation table",
      body: [
        {
          table: {
            columns: ["SQL", "pandas"],
            rows: [
              ["`SELECT a, b`", "`df[[\"a\",\"b\"]]`"],
              [
                "`WHERE x > 5 AND y = 'A'`",
                "`df[(df.x > 5) & (df.y == \"A\")] or df.query(\"x > 5 and y == 'A'\")`",
              ],
              ["`WHERE y IN ('A','B')`", "`df[df.y.isin([\"A\",\"B\"])]`"],
              ["`IS NULL`", "`df[df.col.isna()]`"],
              ["`GROUP BY + COUNT/SUM`", "`df.groupby(\"k\").agg(n=(\"id\",\"count\"), amt=(\"amt\",\"sum\"))`"],
              ["`HAVING COUNT(*) > 10`", "`g[g.n > 10] (filter after agg)`"],
              ["`JOIN … ON`", "`a.merge(b, on=\"key\", how=\"left\", validate=\"many_to_one\")`"],
              ["`UNION ALL`", "`pd.concat([a, b], ignore_index=True)`"],
              ["`CASE WHEN`", "`np.where / np.select / pd.cut`"],
              [
                "`ORDER BY x DESC LIMIT 5`",
                "`df.nlargest(5, \"x\") or df.sort_values(\"x\", ascending=False).head(5)`",
              ],
              [
                "`ROW_NUMBER() OVER (PARTITION BY k ORDER BY d)`",
                "`df.sort_values(\"d\").groupby(\"k\").cumcount() + 1`",
              ],
              ["`DENSE_RANK`", "`groupby(\"k\")[\"v\"].rank(method=\"dense\", ascending=False)`"],
              ["`LAG / LEAD`", "`groupby(\"k\")[\"v\"].shift(1) / shift(-1)`"],
              ["`SUM() OVER (ORDER BY …)`", "`cumsum()`"],
              ["`AVG over 3 rows`", "`rolling(3).mean()`"],
              ["`SUM() OVER (PARTITION BY k)`", "`groupby(\"k\")[\"v\"].transform(\"sum\")`"],
              [
                "`Pivot (conditional aggregation)`",
                "`pivot_table(index, columns, values, aggfunc, margins=True)`",
              ],
              ["`DISTINCT`", "`drop_duplicates()`"],
            ],
          },
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
  ],
};
