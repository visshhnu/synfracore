// Excel & VBA — "Setup" (Developer tab, file types, macro security, editor tour, import .bas).
// Converted once on 2026-12-19 from docs/source-material/prep-workbooks/excel-vba/build/content_vba.py (SETUP);
// this file is now the source. The build/*.py files are history: they read
// hard-coded /home/claude/vba paths and this site never runs them.
import type { PrepSection } from "../types";
import { authorReviewed, msMacrosBlocked, sourceChecked, V } from "./sources";

export const vbaSetup: PrepSection = {
  slug: "setup",
  title: "Set up Excel for macros",
  intro: "One-time setup before the first macro: the Developer tab, the right file type, macro security, a tour of the VBA editor, and importing all the lab macros at once.",
  items: [
    {
      id: "setup-developer-tab",
      type: "note",
      level: "Basic",
      tags: ["vba", "setup"],
      title: "1. Show the Developer tab (one time)",
      body: [{ md: "File → Options → Customize Ribbon → tick **Developer** on the right → OK. You now see Developer → Visual Basic, Macros, Record Macro, Insert (buttons)." }],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "setup-file-types",
      type: "note",
      level: "Basic",
      tags: ["vba", "setup"],
      title: "2. Save as macro-enabled",
      body: [
        { md: "Macros are lost if you save as .xlsx. Use File → Save As → **Excel Macro-Enabled Workbook (\\*.xlsm)**. Save `VBA_Practice_Workbook` as `VBA_Practice_Workbook.xlsm` in `C:\\MIS\\VBA\\`, next to the `Monthly_Files` folder." },
        {
          table: {
            columns: ["Extension", "Meaning"],
            rows: [
              [".xlsx", "Normal workbook — cannot keep macros"],
              [".xlsm", "Macro-enabled workbook"],
              [".xlsb", "Binary workbook — keeps macros, smaller and faster for big files"],
              [".xlam", "Add-in — your macros available in every workbook"],
              ["PERSONAL.XLSB", "Personal Macro Workbook — hidden, opens with Excel; store your own utility macros here"],
            ],
          },
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "setup-macro-security",
      type: "note",
      level: "Basic",
      tags: ["vba", "setup", "security"],
      title: "3. Macro security (asked in every interview)",
      body: [
        {
          md: `- File → Options → Trust Center → Trust Center Settings → Macro Settings. Keep the default **"Disable VBA macros with notification"**: Excel shows a yellow bar with *Enable Content*.
- Better for daily work: **Trusted Locations** → add \`C:\\MIS\\\`. Files there open with macros enabled, without a prompt.
- **Files from the internet or email are blocked:** since 2022 Office on Windows blocks macros in files downloaded from the internet (the "Mark of the Web"; a red "Security risk" bar). To allow a file you trust: right-click it → Properties → tick **Unblock** → OK, or keep it in a Trusted Location.
- Never enable macros in unknown files — macros can run any code on the PC.`,
        },
      ],
      sources: [msMacrosBlocked],
      volatile: V,
      verification: sourceChecked("Read on Microsoft Learn: Office blocks macros in files from the internet by default (rolled out from April 2022, Windows only); the Unblock checkbox on the file's Properties → General tab; Trusted Locations skip the check; the default macro setting is \"disable with notification\"."),
    },
    {
      id: "setup-vba-editor",
      type: "note",
      level: "Basic",
      tags: ["vba", "setup"],
      title: "4. Tour of the VBA editor (Alt + F11)",
      body: [
        {
          md: `- **Project Explorer** (Ctrl+R): every open workbook, its sheets, ThisWorkbook, Modules, UserForms.
- **Module**: Insert → Module. Normal macros go here. Sheet modules and ThisWorkbook are for *event* code (Lab 14).
- **Immediate window** (Ctrl+G): type \`?Range("A2").Value\` and press Enter to test anything instantly.
- **Run** F5 · **step line by line** F8 · **breakpoint** F9 · **Locals window** to see variable values.
- Tools → Options → tick **Require Variable Declaration**. This adds \`Option Explicit\` to every new module, so typing mistakes in variable names are caught.`,
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "setup-import-bas",
      type: "note",
      level: "Basic",
      tags: ["vba", "setup"],
      title: "5. Import all the lab macros at once (optional)",
      body: [{ md: "Alt+F11 → File → **Import File…** → choose [All_VBA_Macros.bas](/downloads/prep/excel-vba/All_VBA_Macros.bas). A module named *modMISMacros* appears with every lab. Learning tip: type the first 3–4 labs yourself, then use the imported code to compare." }],
      sources: [],
      verification: authorReviewed(),
    },
  ],
};
