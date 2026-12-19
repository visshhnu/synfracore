// Excel & VBA prep workbook — the 30-question mock test (Phase 4, 2026-12-19).
// Converted from docs/source-material/prep-workbooks/excel-vba/build/content_vba.py
// (QUIZ): the founder's own original questions (written with Claude), not
// real exam questions, not from any vendor/course material or exam dump.
// Domains: Excel 5, Setup 3, Basics 9, Labs 10, Advanced 3.
//
// RAW keeps the source option order so a reviewer can compare it with the
// source (source answer positions A/B/C/D: 1/28/1/0); the exported set
// is balanced by balanceAnswerPositions (owner decision 2026-12-18:
// deterministic shuffle, ≤40% per position). Text is unchanged from the
// source. Facts that change were read against the sources below on
// 2026-12-19: Q7 internet macros blocked / Unblock, Q30 where VBA runs
// (Microsoft Learn), Q3 XLOOKUP versions, Q10 Integer range.
// Premium option B (owner, 2026-12-18): labelled "Premium · Free during
// launch" on its page; label only, no gating.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const RAW: PracticeQuestion[] = [
  {"id":"prep-excel-vba-mock-01","domain":"Excel","question":"Which formula sums Settled Amt (K) only for PSU rows (C)?","options":["=SUMIF(C:C,K:K,\"PSU\")","=SUMIFS(K:K,C:C,\"PSU\")","=SUM(IF(C:C=\"PSU\"))","=COUNTIFS(K:K,\"PSU\")"],"correct":1,"explanation":"SUMIFS(sum_range, criteria_range, criteria)."},
  {"id":"prep-excel-vba-mock-02","domain":"Excel","question":"VLOOKUP returns a wrong value instead of #N/A. Most likely cause?","options":["Workbook is .xlsm","Last argument missing/TRUE (approximate match)","Column too wide","Data is a Table"],"correct":1,"explanation":"Always use FALSE (exact match) for codes and names."},
  {"id":"prep-excel-vba-mock-03","domain":"Excel","question":"XLOOKUP is not available on Excel 2016. Best replacement?","options":["HLOOKUP","INDEX + MATCH","SUMPRODUCT only","TEXTJOIN"],"correct":1,"explanation":"INDEX/MATCH works in all versions and can look left."},
  {"id":"prep-excel-vba-mock-04","domain":"Excel","question":"SUBTOTAL(9, J2:J100) differs from SUM because it:","options":["Rounds values","Ignores rows hidden by a filter","Counts text","Works only in Tables"],"correct":1,"explanation":"Lab 2 uses it so totals follow filters."},
  {"id":"prep-excel-vba-mock-05","domain":"Excel","question":"Indian financial year Q3 covers:","options":["Jul–Sep","Oct–Dec","Jan–Mar","Apr–Jun"],"correct":1,"explanation":"Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec, Q4 Jan–Mar."},
  {"id":"prep-excel-vba-mock-06","domain":"Setup","question":"You save a workbook with macros as .xlsx. What happens?","options":["Macros are kept","Macros are removed","File becomes read-only","Macros move to PERSONAL.XLSB"],"correct":1,"explanation":"Use .xlsm, .xlsb or .xlam to keep VBA."},
  {"id":"prep-excel-vba-mock-07","domain":"Setup","question":"A macro file downloaded from email shows a red 'Security risk' bar. Safe way to allow a trusted file?","options":["Turn off all macro security","File Properties → Unblock, or keep it in a Trusted Location","Rename to .xlsx","Copy the code into Word"],"correct":1,"explanation":"Office blocks internet-downloaded macros (Mark of the Web)."},
  {"id":"prep-excel-vba-mock-08","domain":"Setup","question":"Shortcut to open the VBA editor:","options":["Alt+F8","Alt+F11","Ctrl+F11","F5"],"correct":1,"explanation":"Alt+F8 lists macros; Alt+F11 opens the editor."},
  {"id":"prep-excel-vba-mock-09","domain":"Basics","question":"Best way to find the last used row in column A:","options":["Range(\"A1\").End(xlDown).Row","ws.UsedRange.Rows.Count","ws.Cells(ws.Rows.Count,\"A\").End(xlUp).Row","ws.Rows.Count"],"correct":2,"explanation":"Bottom-up End(xlUp) skips blank gaps."},
  {"id":"prep-excel-vba-mock-10","domain":"Basics","question":"Why Dim rowNum As Long instead of Integer?","options":["Long is text","Integer overflows above 32,767","Integer is slower to type","Long allows decimals"],"correct":1,"explanation":"Excel has 10,48,576 rows."},
  {"id":"prep-excel-vba-mock-11","domain":"Basics","question":"Object variables are assigned with:","options":["Let","Set","Dim only","Call"],"correct":1,"explanation":"Set ws = Worksheets(\"Claims_Data\")."},
  {"id":"prep-excel-vba-mock-12","domain":"Basics","question":"Deleting rows inside a loop should go:","options":["Top to bottom","Bottom to top (Step -1)","Random order","Only with For Each"],"correct":1,"explanation":"Rows shift up after a delete."},
  {"id":"prep-excel-vba-mock-13","domain":"Basics","question":"What does Option Explicit do?","options":["Makes code run faster","Forces variables to be declared","Protects the code","Enables macros"],"correct":1,"explanation":"Catches typing mistakes in variable names."},
  {"id":"prep-excel-vba-mock-14","domain":"Basics","question":"ThisWorkbook refers to:","options":["The workbook in front","The workbook containing the running code","PERSONAL.XLSB always","The last opened file"],"correct":1,"explanation":"ActiveWorkbook can change; ThisWorkbook does not."},
  {"id":"prep-excel-vba-mock-15","domain":"Basics","question":"\"settled\" = \"Settled\" in VBA (default settings) is:","options":["True","False","Error","Empty"],"correct":1,"explanation":"Binary compare is case-sensitive; use UCase or Option Compare Text."},
  {"id":"prep-excel-vba-mock-16","domain":"Basics","question":"Error 91 'Object variable not set' usually means:","options":["Sheet protected","You forgot Set / object is Nothing","Division by zero","File not found"],"correct":1,"explanation":"e.g. Find returned Nothing and you used it."},
  {"id":"prep-excel-vba-mock-17","domain":"Basics","question":"Error 9 'Subscript out of range' usually means:","options":["Wrong sheet or workbook name","Type mismatch","Out of memory","Macro disabled"],"correct":0,"explanation":"Worksheets(\"Claim_Data\") with a typo."},
  {"id":"prep-excel-vba-mock-18","domain":"Labs","question":"Fastest way to update 1 lakh cells:","options":["Loop with Cells(r,c).Value","Read into array, process, write back once","Select each cell","Use Integer variables"],"correct":1,"explanation":"One read + one write instead of lakhs of calls (Lab 4)."},
  {"id":"prep-excel-vba-mock-19","domain":"Labs","question":"Why never use CDate on the text '05-10-2026'?","options":["CDate doesn't exist","Result depends on the PC's regional date setting","It's too slow","It returns text"],"correct":1,"explanation":"Split the text and use DateSerial (Lab 3)."},
  {"id":"prep-excel-vba-mock-20","domain":"Labs","question":"Inside Worksheet_Change you write to another cell. To avoid an endless loop:","options":["Use Select","Application.EnableEvents = False then True","ScreenUpdating = False","Option Explicit"],"correct":1,"explanation":"And restore it in the error handler."},
  {"id":"prep-excel-vba-mock-21","domain":"Labs","question":"Getting the next file in a Dir() loop:","options":["f = Dir(folder)","f = Dir()","f = NextFile()","f = Dir + 1"],"correct":1,"explanation":"Dir with no arguments continues the previous search."},
  {"id":"prep-excel-vba-mock-22","domain":"Labs","question":"Late binding for Outlook looks like:","options":["Dim o As Outlook.Application","Set o = CreateObject(\"Outlook.Application\")","Tools → References only","Workbooks.Open(\"Outlook\")"],"correct":1,"explanation":"No library reference needed."},
  {"id":"prep-excel-vba-mock-23","domain":"Labs","question":"Before .Send in an email macro you should first use:","options":[".Close",".Display",".Save",".Print"],"correct":1,"explanation":"Check the drafts, then switch to .Send."},
  {"id":"prep-excel-vba-mock-24","domain":"Labs","question":"A Function can be used in a cell (UDF) but cannot:","options":["Return text","Change other cells or formats","Use If","Take arguments"],"correct":1,"explanation":"UDFs only return a value."},
  {"id":"prep-excel-vba-mock-25","domain":"Labs","question":"After a macro error, formulas stopped calculating. Why?","options":["Excel bug","Macro set Calculation to Manual and never restored it","File is .xlsm","UDF limit"],"correct":1,"explanation":"Restore settings in a CleanUp section."},
  {"id":"prep-excel-vba-mock-26","domain":"Labs","question":"Count items per key quickly in VBA:","options":["COUNTIF inside a loop","Scripting.Dictionary","Select Case","MsgBox"],"correct":1,"explanation":"dict(key) = dict(key) + 1 (Lab 13)."},
  {"id":"prep-excel-vba-mock-27","domain":"Labs","question":"Sheet names in Excel can have at most:","options":["15 characters","31 characters","64 characters","Unlimited"],"correct":1,"explanation":"Also no \\ / ? * [ ] :."},
  {"id":"prep-excel-vba-mock-28","domain":"Advanced","question":"Run a macro every day at 9 AM while Excel is open:","options":["Application.Wait","Application.OnTime","Workbook_Open","DoEvents"],"correct":1,"explanation":"For fully unattended runs use Task Scheduler."},
  {"id":"prep-excel-vba-mock-29","domain":"Advanced","question":"Pull SQL Server data into Excel with VBA using:","options":["Scripting.Dictionary","ADODB Connection + CopyFromRecordset","Outlook.Application","FileSystemObject"],"correct":1,"explanation":"Power Query is the no-code alternative."},
  {"id":"prep-excel-vba-mock-30","domain":"Advanced","question":"VBA macros run in:","options":["Excel for the web","Desktop Excel (Windows/Mac)","Google Sheets","Excel mobile"],"correct":1,"explanation":"Excel for the web uses Office Scripts instead."},
];

export const prepExcelVbaMock: PracticeSet = {
  slug: "prep-excel-vba-mock",
  title: "Excel & VBA Interview Mock Test (Prep Workbook)",
  academy: "data",
  technology: "excel",
  level: "Intermediate",
  premiumLabel: true,
  lastVerified: "2026-12-19",
  sources: [
    { label: "Microsoft Learn: Macros from the internet are blocked by default in Office (checked 2026-12-19)", url: "https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked" },
    { label: "Microsoft Learn: Differences between Office Scripts and VBA macros (checked 2026-12-19)", url: "https://learn.microsoft.com/en-us/office/dev/scripts/resources/vba-differences" },
    { label: "Microsoft Support: XLOOKUP function (checked 2026-12-19)", url: "https://support.microsoft.com/en-us/office/xlookup-function-b7fd680e-6d10-43e6-84f9-88eae8bf5929" },
    { label: "Microsoft Learn (VBA): Integer data type (checked 2026-12-19)", url: "https://learn.microsoft.com/en-us/office/vba/language/reference/user-interface-help/integer-data-type" },
    { label: "Microsoft Learn: Excel VBA reference", url: "https://learn.microsoft.com/en-us/office/vba/api/overview/excel" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-excel-vba-mock"),
};
