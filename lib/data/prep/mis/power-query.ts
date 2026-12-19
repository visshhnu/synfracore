// MIS — "Power Query (M)" (4 reading notes).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/content_pq.py (PQ_INTRO);
// this file is now the source (the build/*.py files are history).
import type { PrepSection } from "../types";
import { notExecuted, authorReviewed, msPowerQueryDocs } from "./sources";

export const powerQuery: PrepSection = {
  slug: "power-query",
  title: "Power Query (M)",
  intro: "The data-preparation engine inside Excel and Power BI: how M code is built, query folding, and the six merge kinds.",
  items: [
    {
      id: "pq-what",
      type: "note",
      level: "Basic",
      tags: ["power-query"],
      title: "What Power Query is, and what a senior interview expects",
      body: [
        {
          md: "Power Query is the data-preparation engine inside **both Excel and Power BI** (and Dataflows in Fabric). Every click you make becomes a step written in the **M language**. An interviewer for a senior MIS role expects you to (1) clean messy files without manual work, (2) understand **query folding** and performance, (3) read and edit M code, and (4) build refreshable, parameter-driven solutions.",
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "pq-m-code",
      type: "note",
      level: "Basic",
      tags: ["power-query", "m"],
      title: "How M code is structured",
      body: [
        {
          code: {
            label: "M (structure)",
            lang: "powerquery",
            code: `let
    Source   = Excel.Workbook(File.Contents(FilePath), null, true),   // each line = one Applied Step
    Data     = Source{[Item="Dump", Kind="Sheet"]}[Data],
    Filtered = Table.SelectRows(Data, each [Status] <> null)          // each step uses the previous one
in
    Filtered                                                           // the step that is returned`,
          },
        },
        {
          md: `- M is **case-sensitive**: \`Table.SelectRows\` works, \`table.selectrows\` does not; \`"Settled" <> "SETTLED"\`.
- \`each [Column]\` is shorthand for a function of the current row: \`each [Amt] > 0\` = \`(row) => row[Amt] > 0\`. \`_\` means "the current value" (e.g. \`each Text.Trim(_)\`).
- Step names with spaces are written \`#"Removed Columns"\`.
- \`if … then … else\` must always have an else. Logical operators are \`and\`, \`or\`, \`not\`; text joins with \`&\`.`,
        },
      ],
      sources: [msPowerQueryDocs],
      verification: notExecuted("M structure written from Microsoft's Power Query M documentation"),
    },
    {
      id: "pq-query-folding",
      type: "note",
      level: "Intermediate",
      tags: ["power-query", "folding"],
      title: "Query folding (a core senior-level topic)",
      body: [
        {
          md: "**Folding** = Power Query translates your steps into the source's own language (SQL) so the database does the filtering/grouping and only the result travels to Power BI. Folding happens with databases (SQL Server, MySQL, Oracle, etc.), not with Excel/CSV files.",
        },
        {
          md: `- **Check it:** right-click a step → *View Native Query* (enabled = folding). In Power BI Desktop the step indicators in Applied Steps also show folded / not folded.
- **Steps that usually fold:** remove/select columns, filter rows, rename, change type, group by, merge with another table *from the same source*, sort, basic text/date transformations the source supports.
- **Steps that often break folding:** Add Index column, Table.Buffer, custom M functions the source can't translate, merging queries from different sources, some text transformations (e.g. Text.Proper on some sources), pivot/unpivot on some sources. After folding breaks, every later step runs in the Power Query engine.
- **Rule:** put filters and column removal **first**, and non-foldable steps **as late as possible**. Incremental refresh depends on folding of the RangeStart/RangeEnd filter.`,
        },
      ],
      sources: [msPowerQueryDocs],
      verification: authorReviewed("Written from Microsoft's query folding documentation; behaviour depends on the connector."),
    },
    {
      id: "pq-merge-kinds",
      type: "note",
      level: "Basic",
      tags: ["power-query", "merge"],
      title: "Merge (join) kinds: all six",
      body: [
        {
          table: {
            columns: ["Join kind", "Keeps", "MIS use"],
            rows: [
              ["Left Outer", "All left + matching right", "Add hospital name to every claim (lookup)"],
              ["Right Outer", "All right + matching left", "Rare — swap tables instead"],
              ["Full Outer", "Everything from both", "Reconciliation: system vs bank file"],
              ["Inner", "Only matches", "Claims that have a valid policy"],
              ["Left Anti", "Left rows with NO match", "Claims missing in the insurer's file"],
              ["Right Anti", "Right rows with NO match", "Payments with no claim in system"],
            ],
          },
        },
        {
          md: "Fuzzy matching (similarity threshold, ignore case, transformation table) handles hospital names spelled differently — but always review fuzzy results before using them in a report.",
        },
      ],
      sources: [msPowerQueryDocs],
      verification: authorReviewed(),
    },
  ],
};
