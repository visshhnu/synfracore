// Excel & VBA — "Macro recorder and VBA basics".
// Converted once on 2026-12-19 from docs/source-material/prep-workbooks/excel-vba/build/content_vba.py (RECORDER, BASICS);
// this file is now the source. The build/*.py files are history: they read
// hard-coded /home/claude/vba paths and this site never runs them.
import type { PrepSection } from "../types";
import { msIntegerType, vbaReviewed } from "./sources";

export const vbaBasics: PrepSection = {
  slug: "vba-basics",
  title: "Macro recorder and VBA basics",
  intro: "Record your first macro, read the code Excel writes, then learn the 8 basics every lab uses: Sub, variables, ranges, the last row, If/Select Case, loops, With, and error handling.",
  items: [
    {
      id: "r01",
      type: "task",
      level: "Basic",
      tags: ["vba", "recorder", "lesson"],
      title: "Record your first macro (no coding)",
      task: "Record a macro that makes the header row bold with a blue fill, then look at the code Excel wrote.",
      stepsLabel: "Steps",
      steps: ["Developer → **Record Macro** → name `MyFirstMacro` (no spaces), shortcut Ctrl+Shift+H, store in *This Workbook* → OK.","Click A1, select A1:L1, press Ctrl+B, choose a blue fill colour, and select white font.","Developer → **Stop Recording**.","Go to another sheet, select a cell, press Ctrl+Shift+H — the header formatting repeats.","Alt+F11 → Modules → Module1 to see the code."],
      solution: [{ label: "What the recorder writes", lang: "vba", code: `Sub MyFirstMacro()
'
' MyFirstMacro Macro
' Keyboard Shortcut: Ctrl+Shift+H
'
    Range("A1:L1").Select
    Selection.Font.Bold = True
    With Selection.Interior
        .Pattern = xlSolid
        .Color = 12611584
    End With
    Selection.Font.ThemeColor = xlThemeColorDark1
End Sub` }],
      expected: "Ctrl+Shift+H repeats the header formatting on any sheet, and Module1 holds code like the block above.",
      whyItMatters: "The recorder writes **Select** and **Selection** everywhere and fixed addresses (A1:L1). That's fine for learning, but slow and fragile. The professional version works on the range directly: `Range(\"A1:L1\").Font.Bold = True`. **Relative References** (button under Record Macro) records moves from the active cell instead of fixed addresses. Interview question: \"What are the limitations of the macro recorder?\" → it can't do loops, conditions, variables, error handling or user input, and records unnecessary steps.",
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "v01",
      type: "note",
      level: "Basic",
      tags: ["vba", "basics"],
      title: "Sub, MsgBox, InputBox",
      body: [
        { code: { label: "Example", lang: "vba", code: `Sub Hello()
    Dim userName As String
    userName = InputBox("Enter your name")
    MsgBox "Namaste " & userName & "! Today is " & Format(Date, "dd-mm-yyyy"), vbInformation, "MIS"
End Sub` } },
        { md: "**Remember:** Sub … End Sub = a macro. & joins text. Format(Date, \"dd-mm-yyyy\") gives Indian date style. MsgBox shows a message; MsgBox with vbYesNo returns the user's choice: `If MsgBox(\"Continue?\", vbYesNo) = vbNo Then Exit Sub`." },
      ],
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "v02",
      type: "note",
      level: "Basic",
      tags: ["vba", "basics"],
      title: "Variables and data types",
      body: [
        { code: { label: "Example", lang: "vba", code: `Dim claimNo As String        ' text
Dim rowNum As Long           ' whole numbers (use Long, not Integer: Integer max is 32,767)
Dim amount As Double         ' decimals
Dim amt2 As Currency         ' money, 4 fixed decimals, no rounding surprises
Dim recdDate As Date         ' dates
Dim isOpen As Boolean        ' True / False
Dim anything As Variant      ' any type (slower, used for arrays from ranges)
Dim ws As Worksheet          ' objects need Set:
Set ws = ThisWorkbook.Worksheets("Claims_Data")` } },
        { md: "**Remember:** Interview: \"Why Long instead of Integer?\" → Excel has 10,48,576 rows, and Integer overflows at 32,767. \"Why Set?\" → objects (Worksheet, Range, Workbook) must be assigned with Set. Variables without Dim become Variant — Option Explicit forces you to declare them." },
      ],
      sources: [msIntegerType],
      verification: vbaReviewed("Integer range (−32,768 to 32,767) read on Microsoft Learn."),
    },
    {
      id: "v03",
      type: "note",
      level: "Basic",
      tags: ["vba", "basics"],
      title: "Range, Cells, Value",
      body: [
        { code: { label: "Example", lang: "vba", code: `Range("A2").Value                  ' one cell
Range("A2:L2").Font.Bold = True     ' a block
Cells(2, 1).Value                   ' row 2, column 1 (= A2) - easy to use in loops
Cells(2, "J").Value                 ' column by letter
Range("J2:J" & lastRow)             ' dynamic range
Range("A1").CurrentRegion           ' whole connected data block
Range("M2").Resize(10, 2)           ' 10 rows x 2 columns starting at M2
Range("A2").Offset(0, 1)            ' one cell to the right (B2)` } },
        { md: "**Remember:** Always say WHICH sheet: `ws.Range(\"A2\")`. A bare Range() means the ACTIVE sheet — the most common cause of macros changing the wrong sheet." },
      ],
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "v04",
      type: "note",
      level: "Basic",
      tags: ["vba", "basics"],
      title: "Find the last row (asked in almost every interview)",
      body: [
        { code: { label: "Example", lang: "vba", code: `lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row          ' best: from bottom up
lastCol = ws.Cells(1, ws.Columns.Count).End(xlToLeft).Column    ' last column in row 1
lastRow = ws.UsedRange.Rows.Count                               ' risky: counts formatted empty rows
lastRow = ws.Range("A1").End(xlDown).Row                        ' risky: stops at the first blank cell` } },
        { md: "**Remember:** End(xlUp) from the very bottom is like pressing Ctrl+Up from row 10,48,576 — it finds the last filled cell even if there are blank cells in between. Explain why the other two fail." },
      ],
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "v05",
      type: "note",
      level: "Basic",
      tags: ["vba", "basics"],
      title: "If, ElseIf, Select Case",
      body: [
        { code: { label: "Example", lang: "vba", code: `If ws.Cells(r, "I").Value = "Settled" Then
    ws.Cells(r, "O").Value = "Closed"
ElseIf ws.Cells(r, "I").Value = "Rejected" Then
    ws.Cells(r, "O").Value = "Closed"
Else
    ws.Cells(r, "O").Value = "Open"
End If

Select Case ws.Cells(r, "J").Value          ' cleaner for many conditions
    Case Is <= 50000:  band = "Up to 50K"
    Case Is <= 100000: band = "50K - 1L"
    Case Is <= 200000: band = "1L - 2L"
    Case Else:         band = "Above 2L"
End Select` } },
        { md: "**Remember:** Select Case stops at the first matching Case, so order matters (like the CASE in SQL). Text comparison is case-sensitive by default: \"settled\" ≠ \"Settled\". Use UCase() on both sides or Option Compare Text." },
      ],
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "v06",
      type: "note",
      level: "Basic",
      tags: ["vba", "basics"],
      title: "Loops: For, For Each, Do While",
      body: [
        { code: { label: "Example", lang: "vba", code: `For r = 2 To lastRow                    ' row by row
    ...
Next r

For r = lastRow To 2 Step -1            ' BACKWARDS when deleting rows
    If ws.Cells(r, "A").Value = "" Then ws.Rows(r).Delete
Next r

For Each ws In ThisWorkbook.Worksheets  ' every sheet
    Debug.Print ws.Name
Next ws

f = Dir("C:\\MIS\\VBA\\Monthly_Files\\*.xlsx")    ' every file in a folder
Do While f <> ""
    Debug.Print f
    f = Dir()
Loop` } },
        { md: "**Remember:** Classic question: \"Why loop backwards when deleting rows?\" → when you delete row 5, row 6 moves up to 5; a forward loop jumps to 6 and skips it. Exit For / Exit Do leave a loop early." },
      ],
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "v07",
      type: "note",
      level: "Intermediate",
      tags: ["vba", "basics"],
      title: "With … End With, ThisWorkbook vs ActiveWorkbook",
      body: [
        { code: { label: "Example", lang: "vba", code: `With ws.Range("A1:L1")
    .Font.Bold = True
    .Interior.Color = RGB(31, 56, 100)
    .Font.Color = vbWhite
End With

ThisWorkbook    ' the workbook that CONTAINS this code (safe)
ActiveWorkbook  ' whichever workbook is in front right now (changes when you open another file)` } },
        { md: "**Remember:** With saves typing and is slightly faster. In Labs 6 and 7 other workbooks are opened, so ThisWorkbook is used to stay pointed at the practice file." },
      ],
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "v08",
      type: "note",
      level: "Intermediate",
      tags: ["vba", "basics"],
      title: "Error handling and debugging",
      body: [
        { code: { label: "Example", lang: "vba", code: `Sub SafeMacro()
    On Error GoTo Failed
    ' ... work ...
    Exit Sub                 ' important: don't fall into the error section
Failed:
    MsgBox "Error " & Err.Number & ": " & Err.Description, vbCritical
End Sub

On Error Resume Next    ' ignore the next error (use for ONE line only)
Set ws = Worksheets("Missing")
On Error GoTo 0         ' switch normal error handling back on` } },
        { md: "**Remember:** Debug with F8 (step), F9 (breakpoint), Debug.Print + Immediate window, Watch window, and Locals window. Common errors: 9 Subscript out of range (wrong sheet name), 13 Type mismatch, 91 Object variable not set (forgot Set), 1004 Application-defined error (bad range / sheet protected)." },
      ],
      sources: [],
      verification: vbaReviewed(),
    },
  ],
};
