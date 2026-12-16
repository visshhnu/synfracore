import json
from h import qa, code, note
B = json.load(open('/home/claude/vba/build/vba_blocks.json'))
def vb(*names): return code('\n\n'.join(B[n] for n in names), 'vbnet')

# ------------------------------------------------------------------ EXCEL FIRST
EXCEL_INTRO = f"""
<p><b>Yes, Excel is mandatory before VBA.</b> VBA only automates what you already do in Excel. If you can't do a task by hand, you can't automate it. Interviewers also test Excel first: if the Excel round goes badly, the VBA round often doesn't happen. Spend 3–4 days here even if you use Excel daily.</p>
<p><b>Set up:</b> open <code>VBA_Practice_Workbook.xlsx</code> → right-click the <b>Claims_Data</b> tab → <i>Move or Copy</i> → tick <i>Create a copy</i> → rename the copy <b>Excel_Practice</b>. Do these tasks on the copy, so the VBA labs later get clean data. Data: 1,342 claims received Apr–Nov 2026 (FY 2026-27), columns A–L.</p>
<h3>Shortcuts every MIS person is expected to know</h3>
<div class="scroll"><table class="t"><tr><th>Shortcut</th><th>What it does</th><th>Shortcut</th><th>What it does</th></tr>
<tr><td>Ctrl + T</td><td>Make an Excel Table</td><td>Ctrl + Shift + L</td><td>Filter on/off</td></tr>
<tr><td>Ctrl + Arrow</td><td>Jump to end of data</td><td>Ctrl + Shift + Arrow</td><td>Select to end of data</td></tr>
<tr><td>Ctrl + 1</td><td>Format Cells box</td><td>F4</td><td>Fix reference $A$1 (in formula) / repeat last action</td></tr>
<tr><td>Alt + =</td><td>AutoSum</td><td>Ctrl + ;</td><td>Today's date</td></tr>
<tr><td>Ctrl + D</td><td>Fill down</td><td>Alt + E, S, V</td><td>Paste Special → Values</td></tr>
<tr><td>Alt + F8</td><td>Run a macro</td><td>Alt + F11</td><td>Open VBA editor</td></tr>
<tr><td>Ctrl + Shift + Enter</td><td>Old array formula (not needed in Excel 365)</td><td>F9</td><td>Recalculate / check a part of a formula</td></tr></table></div>
<div class="note"><b>Which Excel version?</b> XLOOKUP, UNIQUE, FILTER and SORT work in Excel 2021 and Microsoft 365 only. Many Indian companies still use Excel 2016/2019, so for each task learn the older formula too (VLOOKUP / INDEX-MATCH / SUMPRODUCT). Interviewers often ask: "What if XLOOKUP is not available?"</div>
"""

EXCEL_TASKS = [
dict(id="E01", level="Basic", topic="SUMIFS – PSU settled amount",
q="Total settled amount for PSU insurers.",
ans=code('=SUMIFS(K:K, C:C, "PSU")', 'vbnet'),
exp="85676200 → in Indian format <b>8,56,76,200</b> (₹856.76 lakh).",
why="SUMIFS = sum with one or more conditions. Order: what to add first, then pairs of (range, condition). The most used formula in MIS."),
dict(id="E02", level="Basic", topic="COUNTIFS – open claims",
q="How many claims are open (Status = Pending or Query Raised)?",
ans=code('=COUNTIFS(I:I, "Pending") + COUNTIFS(I:I, "Query Raised")\n\n\' shorter, same answer:\n=SUM(COUNTIFS(I:I, {"Pending","Query Raised"}))', 'vbnet'),
exp="<b>65</b>",
why="COUNTIFS conditions are AND. For OR (Pending OR Query Raised) add two COUNTIFS, or use an array {…} inside SUM."),
dict(id="E03", level="Intermediate", topic="SUMIFS with a date range",
q="Settled amount of Cashless claims received in October 2026.",
ans=code('=SUMIFS(K:K, F:F, "Cashless", G:G, ">="&DATE(2026,10,1), G:G, "<="&DATE(2026,10,31))', 'vbnet'),
exp="10051700 → <b>1,00,51,700</b>",
why="Join the operator and the date with &amp;. Use DATE() rather than typing \"01-10-2026\", because typed dates depend on the PC's date setting (dd-mm vs mm-dd)."),
dict(id="E04", level="Basic", topic="Lookup – XLOOKUP and VLOOKUP",
q="In M2 bring the Network flag (Y/N) of the hospital in D2 from the Hospitals sheet. Fill down.",
ans=code('=XLOOKUP(D2, Hospitals!A:A, Hospitals!D:D, "Not found")\n\n\' Excel 2016/2019:\n=IFERROR(VLOOKUP(D2, Hospitals!A:E, 4, FALSE), "Not found")\n\' or\n=INDEX(Hospitals!D:D, MATCH(D2, Hospitals!A:A, 0))', 'vbnet'),
exp="M2 = <b>Y</b> (D2 is \"SynfraCore City Hospital 23\").",
why="VLOOKUP: the lookup column must be the FIRST column, and FALSE = exact match (forgetting FALSE gives wrong answers silently). INDEX-MATCH and XLOOKUP can look left and don't break when columns are inserted. Interview favourite: \"Difference between VLOOKUP and XLOOKUP / INDEX-MATCH?\""),
dict(id="E05", level="Basic", topic="TAT column and average",
q="In N2 calculate TAT days (Closed − Received). Leave it blank for open claims. Then find the average TAT.",
ans=code('N2:  =IF(H2="", "", H2-G2)          (format the column as General / Number)\nAverage:  =AVERAGE(N2:N1343)', 'vbnet'),
exp="Average TAT = <b>9.39 days</b>",
why="Dates in Excel are numbers (days since 1900), so subtracting gives days. AVERAGE ignores text, so the \"\" of open claims doesn't spoil the average."),
dict(id="E06", level="Intermediate", topic="Nested IF – SLA flag and SLA %",
q="In O2 show Open / Within SLA / SLA Breach (Cashless limit 10 days, Reimbursement 21). Then calculate SLA %.",
ans=code('O2:  =IF(H2="", "Open", IF(N2 <= IF(F2="Cashless", 10, 21), "Within SLA", "SLA Breach"))\n\nSLA %:  =COUNTIF(O:O,"Within SLA") / (COUNTIF(O:O,"Within SLA") + COUNTIF(O:O,"SLA Breach"))', 'vbnet'),
exp="Within SLA <b>1,012</b> · SLA Breach <b>265</b> · Open <b>65</b> · SLA % = <b>79.2%</b>",
why="SLA % is calculated on CLOSED claims only. Open claims are not failures yet — they go to the ageing report. Lab 4 does exactly this with VBA, and the counts must match."),
dict(id="E07", level="Basic", topic="Pivot table – insurer × status",
q="Make a pivot: Rows = Insurer, Columns = Status, Values = Count of Claim No.",
ans="<ol><li>Click any cell in the data → Insert → PivotTable → New Worksheet.</li><li>Drag Insurer to Rows, Status to Columns, Claim No to Values (it shows Count because it is text).</li><li>Design → Report Layout → Show in Tabular Form.</li><li>Add Insurer Type as a Filter and choose PSU — this is the PSU report.</li></ol>",
exp="SynfraCore Assurance 01: Settled <b>373</b>, Rejected <b>52</b>, Pending <b>12</b>, Query Raised <b>10</b> (total 447).",
why="Know: refresh (Alt+F5), change data source, Show Values As → % of Row Total, Group dates by month, Slicers, and \"GETPIVOTDATA\". Lab 8 builds the same pivot with VBA."),
dict(id="E08", level="Intermediate", topic="Count unique values",
q="How many different hospitals appear in the data?",
ans=code('=COUNTA(UNIQUE(D2:D1343))                    \' Excel 365 / 2021\n=SUMPRODUCT(1/COUNTIF(D2:D1343, D2:D1343))   \' any version', 'vbnet'),
exp="<b>30</b>",
why="The SUMPRODUCT trick: each hospital appearing n times adds 1/n, n times = 1. Interviewers like it because it works in old versions."),
dict(id="E09", level="Intermediate", topic="Highest claim and its claim number",
q="Find the highest Claimed Amt and the Claim No that has it.",
ans=code('=MAX(J:J)\n=XLOOKUP(MAX(J:J), J:J, A:A)\n=INDEX(A:A, MATCH(MAX(J:J), J:J, 0))     \' older versions', 'vbnet'),
exp="<b>9,40,700</b> — claim <b>CLM104538</b>",
why="MATCH(…, 0) = exact position. INDEX returns the value at that position. Together they replace VLOOKUP when the answer column is to the left."),
dict(id="E10", level="Basic", topic="Month text and monthly count",
q="Count claims received in August 2026 — once with a helper column and once without.",
ans=code('Helper P2:  =TEXT(G2, "mmm-yy")      then  =COUNTIF(P:P, "Aug-26")\nNo helper:  =COUNTIFS(G:G, ">="&DATE(2026,8,1), G:G, "<"&DATE(2026,9,1))', 'vbnet'),
exp="<b>178</b>",
why="TEXT turns a date into words for display or grouping, but the result is text and can't be used for date maths. The date-range COUNTIFS is the safer method."),
dict(id="E11", level="Intermediate", topic="Financial-year formula (Apr–Mar)",
q="In Q2 show the financial year like FY2026-27.",
ans=code('="FY" & IF(MONTH(G2)>=4, YEAR(G2), YEAR(G2)-1) & "-" & RIGHT(IF(MONTH(G2)>=4, YEAR(G2)+1, YEAR(G2)), 2)', 'vbnet'),
exp="<b>FY2026-27</b> on every row (all claims are Apr–Nov 2026). Try changing G2 to 15-02-2027 — it still says FY2026-27.",
why="Indian PSU and government reports run April to March. Lab 16 turns this into a VBA function =FinYear(G2) — shorter and reusable."),
dict(id="E12", level="Basic", topic="Conditional formatting",
q="Make every SLA Breach in column O red.",
ans="Select O2:O1343 → Home → Conditional Formatting → Highlight Cells Rules → Text that Contains → <i>Breach</i> → Light Red Fill. For whole-row highlight: select A2:O1343 → New Rule → Use a formula → <code>=$O2=\"SLA Breach\"</code>.",
exp="<b>265</b> cells turn red.",
why="The $ before O locks the column, so every cell in the row checks column O. This $-logic is asked often."),
dict(id="E13", level="Basic", topic="Data validation drop-down",
q="On the Entry_Log sheet make column C accept only Cashless or Reimbursement.",
ans="Select C2:C500 → Data → Data Validation → Allow: List → Source: <code>Cashless,Reimbursement</code> → Error Alert tab: Stop, message \"Choose from the list\".",
exp="Typing anything else is rejected.",
why="Validation stops bad data at entry — cheaper than cleaning later. Lab 12's UserForm does the same check in VBA."),
dict(id="E14", level="Basic", topic="Indian number format (lakh/crore commas)",
q="Show 85676200 as 8,56,76,200.",
ans=code('Ctrl+1 → Number → Custom → Type:\n[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0', 'vbnet'),
exp="85676200 → <b>8,56,76,200</b> · 940700 → <b>9,40,700</b>",
why="If the Windows region is English (India), the normal #,##0 format already shows Indian commas. The custom format works on any PC, but only for positive numbers. Lab 1 applies it with VBA."),
dict(id="E15", level="Intermediate", topic="Excel Tables and structured references",
q="Convert the data to a Table (Ctrl+T), name it tblClaims, and redo E01 with structured references.",
ans=code('Table Design → Table Name: tblClaims\n=SUMIFS(tblClaims[Settled Amt], tblClaims[Insurer Type], "PSU")', 'vbnet'),
exp="Same answer: <b>8,56,76,200</b>",
why="Tables grow automatically when new rows are added, so formulas, pivots and charts never miss new data. In VBA: ListObjects(\"tblClaims\").DataBodyRange. Best practice for every MIS template."),
]

# ------------------------------------------------------------------ SETUP
SETUP = f"""
<h3>1. Show the Developer tab (one time)</h3>
<p>File → Options → Customize Ribbon → tick <b>Developer</b> on the right → OK. You now see Developer → Visual Basic, Macros, Record Macro, Insert (buttons).</p>
<h3>2. Save as macro-enabled</h3>
<p>Macros are lost if you save as .xlsx. Use File → Save As → <b>Excel Macro-Enabled Workbook (*.xlsm)</b>. Save <code>VBA_Practice_Workbook</code> as <code>VBA_Practice_Workbook.xlsm</code> in <code>C:\\MIS\\VBA\\</code>, next to the <code>Monthly_Files</code> folder.</p>
<div class="scroll"><table class="t"><tr><th>Extension</th><th>Meaning</th></tr>
<tr><td>.xlsx</td><td>Normal workbook — cannot keep macros</td></tr>
<tr><td>.xlsm</td><td>Macro-enabled workbook</td></tr>
<tr><td>.xlsb</td><td>Binary workbook — keeps macros, smaller and faster for big files</td></tr>
<tr><td>.xlam</td><td>Add-in — your macros available in every workbook</td></tr>
<tr><td>PERSONAL.XLSB</td><td>Personal Macro Workbook — hidden, opens with Excel; store your own utility macros here</td></tr></table></div>
<h3>3. Macro security (asked in every interview)</h3>
<ul>
<li>File → Options → Trust Center → Trust Center Settings → Macro Settings. Keep the default <b>"Disable VBA macros with notification"</b>: Excel shows a yellow bar with <i>Enable Content</i>.</li>
<li>Better for daily work: <b>Trusted Locations</b> → add <code>C:\\MIS\\</code>. Files there open with macros enabled, without a prompt.</li>
<li><b>Files from the internet or email are blocked:</b> since 2022 Office blocks macros in files downloaded from the internet (red "Security risk" bar). To allow a file you trust: right-click it → Properties → tick <b>Unblock</b> → OK, or keep it in a Trusted Location.</li>
<li>Never enable macros in unknown files — macros can run any code on the PC.</li>
</ul>
<h3>4. Tour of the VBA editor (Alt + F11)</h3>
<ul>
<li><b>Project Explorer</b> (Ctrl+R): every open workbook, its sheets, ThisWorkbook, Modules, UserForms.</li>
<li><b>Module</b>: Insert → Module. Normal macros go here. Sheet modules and ThisWorkbook are for <i>event</i> code (Lab 14).</li>
<li><b>Immediate window</b> (Ctrl+G): type <code>?Range("A2").Value</code> and press Enter to test anything instantly.</li>
<li><b>Run</b> F5 · <b>step line by line</b> F8 · <b>breakpoint</b> F9 · <b>Locals window</b> to see variable values.</li>
<li>Tools → Options → tick <b>Require Variable Declaration</b>. This adds <code>Option Explicit</code> to every new module, so typing mistakes in variable names are caught.</li>
</ul>
<h3>5. Import all the lab macros at once (optional)</h3>
<p>Alt+F11 → File → <b>Import File…</b> → choose <code>All_VBA_Macros.bas</code>. A module named <i>modMISMacros</i> appears with every lab. Learning tip: type the first 3–4 labs yourself, then use the imported code to compare.</p>
"""

RECORDER = dict(id="R01", level="Basic", topic="Record your first macro (no coding)",
task="Record a macro that makes the header row bold with a blue fill, then look at the code Excel wrote.",
steps=["Developer → <b>Record Macro</b> → name <code>MyFirstMacro</code> (no spaces), shortcut Ctrl+Shift+H, store in <i>This Workbook</i> → OK.",
"Click A1, select A1:L1, press Ctrl+B, choose a blue fill colour, and select white font.",
"Developer → <b>Stop Recording</b>.",
"Go to another sheet, select a cell, press Ctrl+Shift+H — the header formatting repeats.",
"Alt+F11 → Modules → Module1 to see the code."],
code='''Sub MyFirstMacro()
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
End Sub''',
why="The recorder writes <b>Select</b> and <b>Selection</b> everywhere and fixed addresses (A1:L1). That's fine for learning, but slow and fragile. The professional version works on the range directly: <code>Range(\"A1:L1\").Font.Bold = True</code>. <b>Relative References</b> (button under Record Macro) records moves from the active cell instead of fixed addresses. Interview question: \"What are the limitations of the macro recorder?\" → it can't do loops, conditions, variables, error handling or user input, and records unnecessary steps.")

BASICS = [
dict(id="V01", level="Basic", topic="Sub, MsgBox, InputBox",
body=code('''Sub Hello()
    Dim userName As String
    userName = InputBox("Enter your name")
    MsgBox "Namaste " & userName & "! Today is " & Format(Date, "dd-mm-yyyy"), vbInformation, "MIS"
End Sub''','vbnet'),
why="Sub … End Sub = a macro. & joins text. Format(Date, \"dd-mm-yyyy\") gives Indian date style. MsgBox shows a message; MsgBox with vbYesNo returns the user's choice: <code>If MsgBox(\"Continue?\", vbYesNo) = vbNo Then Exit Sub</code>."),
dict(id="V02", level="Basic", topic="Variables and data types",
body=code('''Dim claimNo As String        ' text
Dim rowNum As Long           ' whole numbers (use Long, not Integer: Integer max is 32,767)
Dim amount As Double         ' decimals
Dim amt2 As Currency         ' money, 4 fixed decimals, no rounding surprises
Dim recdDate As Date         ' dates
Dim isOpen As Boolean        ' True / False
Dim anything As Variant      ' any type (slower, used for arrays from ranges)
Dim ws As Worksheet          ' objects need Set:
Set ws = ThisWorkbook.Worksheets("Claims_Data")''','vbnet'),
why="Interview: \"Why Long instead of Integer?\" → Excel has 10,48,576 rows, and Integer overflows at 32,767. \"Why Set?\" → objects (Worksheet, Range, Workbook) must be assigned with Set. Variables without Dim become Variant — Option Explicit forces you to declare them."),
dict(id="V03", level="Basic", topic="Range, Cells, Value",
body=code('''Range("A2").Value                  ' one cell
Range("A2:L2").Font.Bold = True     ' a block
Cells(2, 1).Value                   ' row 2, column 1 (= A2) - easy to use in loops
Cells(2, "J").Value                 ' column by letter
Range("J2:J" & lastRow)             ' dynamic range
Range("A1").CurrentRegion           ' whole connected data block
Range("M2").Resize(10, 2)           ' 10 rows x 2 columns starting at M2
Range("A2").Offset(0, 1)            ' one cell to the right (B2)''','vbnet'),
why="Always say WHICH sheet: <code>ws.Range(\"A2\")</code>. A bare Range() means the ACTIVE sheet — the most common cause of macros changing the wrong sheet."),
dict(id="V04", level="Basic", topic="Find the last row (asked in almost every interview)",
body=code('''lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row          ' best: from bottom up
lastCol = ws.Cells(1, ws.Columns.Count).End(xlToLeft).Column    ' last column in row 1
lastRow = ws.UsedRange.Rows.Count                               ' risky: counts formatted empty rows
lastRow = ws.Range("A1").End(xlDown).Row                        ' risky: stops at the first blank cell''','vbnet'),
why="End(xlUp) from the very bottom is like pressing Ctrl+Up from row 10,48,576 — it finds the last filled cell even if there are blank cells in between. Explain why the other two fail."),
dict(id="V05", level="Basic", topic="If, ElseIf, Select Case",
body=code('''If ws.Cells(r, "I").Value = "Settled" Then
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
End Select''','vbnet'),
why="Select Case stops at the first matching Case, so order matters (like the CASE in SQL). Text comparison is case-sensitive by default: \"settled\" ≠ \"Settled\". Use UCase() on both sides or Option Compare Text."),
dict(id="V06", level="Basic", topic="Loops: For, For Each, Do While",
body=code('''For r = 2 To lastRow                    ' row by row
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
Loop''','vbnet'),
why="Classic question: \"Why loop backwards when deleting rows?\" → when you delete row 5, row 6 moves up to 5; a forward loop jumps to 6 and skips it. Exit For / Exit Do leave a loop early."),
dict(id="V07", level="Intermediate", topic="With … End With, ThisWorkbook vs ActiveWorkbook",
body=code('''With ws.Range("A1:L1")
    .Font.Bold = True
    .Interior.Color = RGB(31, 56, 100)
    .Font.Color = vbWhite
End With

ThisWorkbook    ' the workbook that CONTAINS this code (safe)
ActiveWorkbook  ' whichever workbook is in front right now (changes when you open another file)''','vbnet'),
why="With saves typing and is slightly faster. In Labs 6 and 7 other workbooks are opened, so ThisWorkbook is used to stay pointed at the practice file."),
dict(id="V08", level="Intermediate", topic="Error handling and debugging",
body=code('''Sub SafeMacro()
    On Error GoTo Failed
    ' ... work ...
    Exit Sub                 ' important: don't fall into the error section
Failed:
    MsgBox "Error " & Err.Number & ": " & Err.Description, vbCritical
End Sub

On Error Resume Next    ' ignore the next error (use for ONE line only)
Set ws = Worksheets("Missing")
On Error GoTo 0         ' switch normal error handling back on''','vbnet'),
why="Debug with F8 (step), F9 (breakpoint), Debug.Print + Immediate window, Watch window, and Locals window. Common errors: 9 Subscript out of range (wrong sheet name), 13 Type mismatch, 91 Object variable not set (forgot Set), 1004 Application-defined error (bad range / sheet protected)."),
]

LABS = [
dict(id="L01", level="Basic", title="Format the daily report in one click", names=["FormatDailyReport"],
goal="Bold blue header, dd-mm-yyyy dates, Indian commas on amounts, auto-fit columns, frozen header row and filter — the formatting you do by hand every morning.",
run="Alt+F8 → FormatDailyReport → Run (sheet Claims_Data).",
exp="Message \"Report formatted: <b>1342</b> claims\"; amounts show like 1,89,200.",
why="Key points: no Select, sheet stored in a variable, dynamic last row and column. Freeze panes is a window setting, so the sheet must be activated first."),
dict(id="L02", level="Basic", title="Add a TOTAL row that changes with filters", names=["AddTotalsRow"],
goal="Put TOTAL under the data with SUBTOTAL formulas, so filtered totals are correct.",
run="Run AddTotalsRow, then filter Insurer = SynfraCore Assurance 03 Ltd and look at the TOTAL.",
exp="TOTAL of Settled Amt = <b>9,48,49,600</b>. Filter Insurer = SynfraCore Assurance 03 Ltd → it changes to <b>2,01,39,000</b>.",
why="SUBTOTAL(9, …) sums only VISIBLE rows; SUM adds hidden rows too. SUBTOTAL(109, …) also ignores manually hidden rows. The macro refuses to add a second TOTAL row — always guard against running twice."),
dict(id="L03", level="Intermediate", title="Clean the messy daily dump", names=["CleanRawDump","CleanAmount","ParseDumpDate"],
goal="Raw_Dump has 3 title rows, blank rows, a Grand Total row, extra spaces, mixed-case status, ₹ amounts as text, 4 date formats and 3 duplicate rows. Clean it in one click.",
run="Run CleanRawDump. To practise again: copy all of Raw_Dump_Original and paste into Raw_Dump.",
exp="\"Clean rows: <b>120</b> · Duplicates removed: <b>3</b>\". All dates in October 2026; every status is Settled or Rejected.",
why="(1) Delete rows bottom-up. (2) Clean text BEFORE removing duplicates. (3) <b>Never use CDate() on text dates</b> — \"05-10-2026\" becomes 10-May on a PC set to US format. Split the text and use DateSerial(year, month, day). (4) Val() reads numbers the same on every PC. (5) Helper functions (CleanAmount, ParseDumpDate) keep the main macro short and can be reused."),
dict(id="L04", level="Intermediate", title="TAT & SLA flag — slow loop vs fast array", names=["AddSLAFlag_Loop","AddSLAFlag_Array"],
goal="Add TAT Days (M) and SLA Status (N) for all 1,342 claims. Run both versions and compare the time.",
run="Run AddSLAFlag_Loop, note the seconds, then run AddSLAFlag_Array.",
exp="Within SLA <b>1,012</b> · SLA Breach <b>265</b> · Open <b>65</b> (same as Excel task E06). The array version is many times faster.",
why="Every read/write to a cell is a slow trip between VBA and Excel. Reading the whole range into an array (one trip), working in memory, and writing back once is the #1 speed technique — say this in the interview. Range.Value into a Variant always gives a 2-D array starting at 1."),
dict(id="L05", level="Intermediate", title="Split data into one sheet per insurer", names=["SplitByInsurer_Sheets","FreshSheet","SheetExists"],
goal="Create a separate sheet for each insurer — the most common VBA interview task.",
run="Run SplitByInsurer_Sheets.",
exp="<b>6</b> sheets: SynfraCore Assurance 01 Ltd 447 rows, Assurance 02 384, Assurance 03 289, Assurance 04 103, General Ins 05 99, Health Ins 06 20 (+ header).",
why="Steps: get the unique list (Dictionary) → for each: filter → copy visible cells → paste to new sheet. Sheet names max 31 characters and no \\ / ? * [ ] :. Deleting an existing sheet needs DisplayAlerts = False, or Excel asks for confirmation."),
dict(id="L06", level="Intermediate", title="Split into separate files in a dated folder", names=["SplitByInsurer_Files"],
goal="Save one .xlsx per insurer in a folder named with today's date — ready to email.",
run="Save the workbook first, then run SplitByInsurer_Files.",
exp="Folder <code>Insurer_Files_dd-mm-yyyy</code> with <b>6</b> files.",
why="MkDir creates the folder; Dir(folder, vbDirectory) checks whether it exists. SaveAs with FileFormat:=xlOpenXMLWorkbook (51) = .xlsx. Always close files you open (wb.Close) or Excel fills up with windows."),
dict(id="L07", level="Intermediate", title="Combine all monthly files from a folder", names=["CombineMonthlyFiles"],
goal="Open every claims_*.xlsx in Monthly_Files, stack the data in one sheet, and note the source file.",
run="Keep Monthly_Files next to the workbook, then run CombineMonthlyFiles.",
exp="<b>3</b> files combined, <b>542</b> rows (Aug 178 + Sep 173 + Oct 191).",
why="Dir() returns the next file each time it is called with no arguments. Copy the header only once. Open read-only and close without saving. The same job in Power Query is \"Get Data → From Folder\" — the interviewer may ask which you would choose: Power Query for refreshable reports, VBA when you also need to act on files (rename, move, email)."),
dict(id="L08", level="Advanced", title="Create the PSU pivot with VBA", names=["CreatePSUPivot"],
goal="Build the pivot from Excel task E07 automatically, filtered to PSU.",
run="Run CreatePSUPivot.",
exp="Assurance 01 373/52/12/10, Assurance 02 332/34/11/7, Assurance 03 247/23/13/6, Assurance 04 89/12/1/1 (Settled/Rejected/Pending/Query Raised).",
why="PivotCache (the data) → PivotTable (the layout) → PivotFields with Orientation (Row/Column/Page/Data). To refresh an existing pivot: <code>ws.PivotTables(\"ptPSU\").PivotCache.Refresh</code> or ThisWorkbook.RefreshAll."),
dict(id="L09", level="Advanced", title="Email each insurer its file via Outlook", names=["EmailInsurerFiles"],
goal="Create one Outlook mail per file from Lab 6, with To/CC from the Email_List sheet, an Indian-style message and the attachment.",
run="Needs the Outlook desktop app signed in. Run Lab 6 first, then EmailInsurerFiles. Mails open with .Display — check, then change to .Send.",
exp="<b>6</b> draft emails open. Addresses are dummy (example.com) — put real ones in Email_List only at work.",
why="Late binding (CreateObject) needs no reference and works on any Office version. Early binding (Tools → References → Microsoft Outlook Object Library) gives IntelliSense but breaks on a PC with a different version. Always test with .Display before .Send. New Outlook for Windows (the web-based app) does not support VBA automation — it needs classic Outlook."),
dict(id="L10", level="Intermediate", title="Save the PSU summary as a dated PDF", names=["ExportPSUtoPDF"],
goal="One page, landscape, footer with print date — ready for the PSU officer.",
run="Run Lab 8 first, then ExportPSUtoPDF.",
exp="PSU_Summary_dd-mm-yyyy.pdf saved next to the workbook and opened.",
why="ExportAsFixedFormat works for a sheet, a range or the whole workbook. FitToPagesWide = 1 with Zoom = False fits the width on one page."),
dict(id="L11", level="Advanced", title="One-click Daily MIS with a button", names=["RunDailyMIS"],
goal="One macro that runs Labs 1, 4, 8 and 10 in order, writes the run time and user on the Control sheet, and reports which step failed if something goes wrong.",
run="Control sheet → Developer → Insert → Button (Form Control) → draw it → assign RunDailyMIS → rename the button \"Run Daily MIS\". Click it.",
exp="\"Daily MIS completed in x seconds\"; Control!B3 = date and time, B4 = Windows user name.",
why="This is how you describe automation in interviews: \"one click replaced 2 hours of daily work\". Professional touches: the step name in the error message, speed settings switched off at the start and ALWAYS restored (Resume CleanUp), no pop-ups from inner macros (gSilent), and an audit trail of who ran it and when."),
dict(id="L13", level="Advanced", title="Processor summary using Dictionary (no formulas)", names=["ProcessorSummary"],
goal="Claims, settled amount and SLA breaches per processor in one pass over the data — the VBA version of a pivot / SUMIFS.",
run="Run ProcessorSummary (it runs Lab 4b first if needed).",
exp="Top 3 by claims: Kiran T. <b>160</b> (31 breaches), Lakshmi G. <b>156</b> (23), Divya B. <b>156</b> (21).",
why="Scripting.Dictionary = key → value store, like a lookup table in memory. dict(key) = dict(key) + 1 counts without checking first (a missing key starts as Empty = 0). For lakhs of rows this is far faster than COUNTIF in a loop."),
dict(id="L15", level="Advanced", title="Speed settings every long macro should use", names=["SpeedOn","SpeedOff"],
goal="Know the four switches that make macros fast, and why they must be restored.",
run="Call SpeedOn at the start and SpeedOff at the end (also in the error handler).",
exp="—",
why="Top speed rules: (1) avoid Select/Activate, (2) read/write arrays instead of cells, (3) ScreenUpdating False, (4) Calculation Manual, (5) EnableEvents False when your code changes cells that have event macros, (6) use Find / AutoFilter / Dictionary instead of looping with COUNTIF/VLOOKUP. If an error stops the macro before SpeedOff, Excel stays in manual calculation — a classic real-life problem."),
dict(id="L16", level="Intermediate", title="Your own Excel functions (UDF): FY, quarter, Rupees in words", names=["FinYear","FYQuarter","RupeesInWords","IndianWords","TwoDigitWords"],
goal="Create functions you can type in cells: =FinYear(G2), =FYQuarter(G2), =RupeesInWords(K2).",
run="Put the code in a normal Module (not a sheet module). In any cell type =FinYear(G2).",
exp="=FinYear(DATE(2027,2,15)) → FY2026-27 · =FYQuarter(DATE(2026,12,1)) → Q3 · =RupeesInWords(123456.75) → Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Seventy Five Paise Only · =RupeesInWords(10000000) → Rupees One Crore Only",
why="A UDF is a Function (returns a value); a Sub can't be used in a cell. A UDF called from a cell can't change other cells or formats. Rupees-in-words is used in Indian invoices, payment vouchers and cheque printing — a very common practical test."),
]

USERFORM = dict(id="L12", level="Advanced", title="Data-entry form (UserForm)",
goal="A small form to add claims into Entry_Log, with drop-downs, checks for blanks, number and duplicate claim no, and the date in dd-mm-yyyy.",
steps=["Import <code>All_VBA_Macros.bas</code> first — the form uses ParseDumpDate from Lab 3.", "Alt+F11 → Insert → <b>UserForm</b>. In Properties (F4) set (Name) = <b>frmClaimEntry</b>, Caption = Claim Entry.",
"From the Toolbox add: 5 Labels; TextBox <b>txtClaimNo</b>; ComboBox <b>cboInsurer</b>; ComboBox <b>cboType</b>; TextBox <b>txtDate</b>; TextBox <b>txtAmount</b>; CommandButtons <b>cmdSave</b> (Caption Save) and <b>cmdClose</b> (Caption Close).",
"Double-click the form → delete what's there → paste the code below.",
"Run the macro ShowEntryForm (already in the module) or add a button for it."],
code='''Private Sub UserForm_Initialize()
    cboInsurer.List = Array("SynfraCore Assurance 01 Ltd", "SynfraCore Assurance 02 Ltd", _
                            "SynfraCore Assurance 03 Ltd", "SynfraCore Assurance 04 Ltd", _
                            "SynfraCore General Ins 05 Ltd", "SynfraCore Health Ins 06 Ltd")
    cboType.List = Array("Cashless", "Reimbursement")
    cboInsurer.Style = fmStyleDropDownList      ' user can only pick from the list
    cboType.Style = fmStyleDropDownList
    txtDate.Value = Format(Date, "dd-mm-yyyy")
End Sub

Private Sub cmdSave_Click()
    Dim ws As Worksheet, r As Long, d As Variant
    Set ws = ThisWorkbook.Worksheets("Entry_Log")

    If Trim(txtClaimNo.Value) = "" Then MsgBox "Enter Claim No": txtClaimNo.SetFocus: Exit Sub
    If cboInsurer.ListIndex = -1 Then MsgBox "Select the insurer": Exit Sub
    If cboType.ListIndex = -1 Then MsgBox "Select the claim type": Exit Sub
    If Not IsNumeric(txtAmount.Value) Then MsgBox "Amount must be a number": txtAmount.SetFocus: Exit Sub
    d = ParseDumpDate(txtDate.Value)                     ' dd-mm-yyyy text -> real date (Lab 3)
    If IsError(d) Then MsgBox "Date must be dd-mm-yyyy": txtDate.SetFocus: Exit Sub
    If Application.WorksheetFunction.CountIf(ws.Range("A:A"), Trim(txtClaimNo.Value)) > 0 Then
        MsgBox "Claim " & txtClaimNo.Value & " already exists.", vbExclamation: Exit Sub
    End If

    r = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row + 1
    ws.Cells(r, "B").Value = cboInsurer.Value
    ws.Cells(r, "C").Value = cboType.Value
    ws.Cells(r, "D").Value = d
    ws.Cells(r, "D").NumberFormat = "dd-mm-yyyy"
    ws.Cells(r, "E").Value = CDbl(txtAmount.Value)
    ws.Cells(r, "A").Value = Trim(txtClaimNo.Value)   ' last, so the Lab 14 event stamps the row

    MsgBox "Saved in row " & r, vbInformation
    txtClaimNo.Value = "": txtAmount.Value = "": txtClaimNo.SetFocus
End Sub

Private Sub cmdClose_Click()
    Unload Me
End Sub''',
exp="Each Save adds a row to Entry_Log. A duplicate claim no, an empty field, a wrong date or text in the amount is refused with a message.",
why="UserForm questions: Initialize event (fill lists before the form shows), Show vs Show vbModeless, Unload Me vs Hide (Unload clears values, Hide keeps them), validation before writing, ListIndex = -1 means nothing selected. Put shared logic (ParseDumpDate) in a module so the form and other macros reuse it.")

EVENTS = dict(id="L14", level="Advanced", title="Automatic macros: events (timestamp + workbook open)",
goal="When a Claim No is typed in Entry_Log column A, automatically stamp Entered On (G) and Entered By (H). When the workbook opens, go to the Control sheet.",
steps=["Alt+F11 → in Project Explorer double-click the sheet <b>Entry_Log</b> → paste the first block (this is a SHEET module, not a normal module).",
"Double-click <b>ThisWorkbook</b> → paste the second block.",
"Type a claim no in Entry_Log A2 → G2 and H2 fill automatically. Save, close and reopen → you land on Control."],
code='''' ---- In the Entry_Log SHEET module ----
Private Sub Worksheet_Change(ByVal Target As Range)
    Dim c As Range
    If Intersect(Target, Me.Range("A:A")) Is Nothing Then Exit Sub   ' only column A matters
    On Error GoTo Done
    Application.EnableEvents = False          ' stop our own changes re-triggering this event
    For Each c In Intersect(Target, Me.Range("A:A")).Cells
        If c.Row > 1 And c.Value <> "" Then
            Me.Cells(c.Row, "G").Value = Now
            Me.Cells(c.Row, "G").NumberFormat = "dd-mm-yyyy hh:mm"
            Me.Cells(c.Row, "H").Value = Environ("Username")
        End If
    Next c
Done:
    Application.EnableEvents = True           ' ALWAYS switch events back on
End Sub

' ---- In the ThisWorkbook module ----
Private Sub Workbook_Open()
    ThisWorkbook.Worksheets("Control").Activate
    ThisWorkbook.Worksheets("Control").Range("A1").Select
End Sub''',
exp="G and H fill by themselves; the workbook always opens on Control.",
why="Events run automatically: Worksheet_Change, Worksheet_SelectionChange, Workbook_Open, Workbook_BeforeSave, Workbook_BeforeClose. Without EnableEvents = False, writing to G inside Worksheet_Change triggers the event again (endless loop). If the code stops before EnableEvents = True, ALL events stay off until Excel restarts — that's why the error handler jumps to Done. Me = the sheet that owns the code.")

# ------------------------------------------------------------------ INTERVIEW
QA = [
qa("Basic","What is the difference between a macro and VBA?",
"A macro is a set of recorded or written instructions that automates a task. VBA (Visual Basic for Applications) is the programming language the macro is written in. The recorder writes VBA for you; writing VBA yourself adds loops, conditions, variables, user input and error handling, which the recorder can't do."),
qa("Basic","Difference between a Sub and a Function?",
"A Sub performs actions (format, copy, save) and doesn't return a value; you run it with Alt+F8 or a button. A Function returns a value and can be used in a cell like =FinYear(G2) or called from other code. A Function used in a cell cannot change other cells or formatting."),
qa("Basic","Where is VBA code stored? Module vs sheet module vs ThisWorkbook?",
"Normal Module: general macros and UDFs. Sheet module: event code for that sheet (Worksheet_Change). ThisWorkbook module: workbook events (Workbook_Open, BeforeSave). UserForm module: form controls' events. Class module: your own objects (advanced)."),
qa("Basic","Why do we use Option Explicit?",
"It forces every variable to be declared with Dim. A typing mistake like <code>lastRw</code> instead of <code>lastRow</code> becomes a compile error instead of a silent new empty variable that gives wrong results."),
qa("Basic","How do you find the last row with data?",
"<code>ws.Cells(ws.Rows.Count, \"A\").End(xlUp).Row</code> — start from the last row of the sheet and go up to the first filled cell. Better than End(xlDown) (stops at blank cells) and UsedRange (counts formatted but empty rows)."),
qa("Basic","What is the difference between ThisWorkbook and ActiveWorkbook? ActiveSheet vs a named sheet?",
"ThisWorkbook = the file containing the code. ActiveWorkbook = whatever file is in front now. In macros that open other files, ActiveWorkbook changes. Always refer to sheets by name through a variable (<code>Set ws = ThisWorkbook.Worksheets(\"Claims_Data\")</code>) instead of relying on ActiveSheet."),
qa("Basic","Why avoid Select and Activate?",
"They are slow (the screen must move), fragile (if the user clicks somewhere during the run the code acts on the wrong place), and unnecessary — you can act on a range directly: <code>ws.Range(\"A1\").Font.Bold = True</code> instead of Range(\"A1\").Select : Selection.Font.Bold = True."),
qa("Basic","What file format keeps macros? What happens if you save as .xlsx?",
".xlsm (also .xlsb, .xlam). Saving as .xlsx deletes all VBA code — Excel warns you. Asked to check that you know this practical trap."),
qa("Basic","How do you run a macro? Name the ways.",
"Alt+F8 → Run; a keyboard shortcut set in Macro Options; a button or shape (right-click → Assign Macro); Quick Access Toolbar or a custom ribbon button; automatically through events (Workbook_Open, Worksheet_Change); from another macro (Call); and by schedule with Application.OnTime."),
qa("Intermediate","For loop vs For Each vs Do While — when do you use each?",
"For i = 1 To n: when you know the count or need the row number (and Step -1 for deleting). For Each: going through every item of a collection — sheets, cells in a range, files. Do While/Until: when you don't know how many times (reading files with Dir until it returns \"\")."),
qa("Intermediate","Why loop backwards when deleting rows?",
"When row 5 is deleted, row 6 shifts up into row 5. A forward loop moves on to row 6 and skips the row that moved. Looping from the bottom up (Step -1) avoids this. Faster alternative: filter the rows and delete visible cells in one go, or build a Union of rows and delete once."),
qa("Intermediate","How do you make a slow macro faster?",
"Turn off ScreenUpdating, set Calculation to manual, disable events while changing cells; avoid Select; read ranges into arrays and write back once (Lab 4: loop vs array); use AutoFilter, Find, Dictionary or SQL/Power Query instead of cell-by-cell COUNTIF/VLOOKUP loops; don't copy-paste cell by cell (use Range.Value = Range.Value); always restore the settings in an error handler."),
qa("Intermediate","Explain error handling in VBA.",
"<code>On Error GoTo Label</code> jumps to a handler where you show Err.Number / Err.Description, log it and clean up (restore settings, close files); <code>Exit Sub</code> before the label prevents running the handler normally. <code>On Error Resume Next</code> ignores errors — use it only around one line where failure is expected (checking if a sheet exists), then <code>On Error GoTo 0</code>. <code>Resume CleanUp</code> continues at a cleanup label."),
qa("Intermediate","What is the difference between ByVal and ByRef?",
"ByRef (the default) passes the variable itself — if the procedure changes it, the caller's variable changes. ByVal passes a copy — changes stay inside. Use ByVal when the procedure should not change the caller's value."),
qa("Intermediate","What is a Dictionary and why use it?",
"Scripting.Dictionary stores unique keys with values in memory: unique lists (Lab 5), counting and summing by key (Lab 13), fast lookups instead of VLOOKUP in a loop. Methods: Add, Exists, Keys, Items, Count, Remove. Created with CreateObject(\"Scripting.Dictionary\") — no reference needed. (It's a Windows component, so it doesn't work on Mac Excel.)"),
qa("Intermediate","What is an array and why is it faster than working with cells?",
"An array is a variable that holds many values. <code>data = ws.Range(\"A2:L1343\").Value</code> loads 16,104 cells in one step; working on the array happens in memory; <code>ws.Range(...).Value = result</code> writes back in one step. Each separate cell read/write is a slow call between VBA and Excel, so arrays can be many times faster (Lab 4 shows the difference). Arrays from ranges are 2-D and start at 1."),
qa("Intermediate","Late binding vs early binding?",
"Early binding: Tools → References → tick the library (e.g. Outlook), then <code>Dim ol As Outlook.Application</code> — IntelliSense and slightly faster, but breaks if another PC has a different Office version. Late binding: <code>Dim ol As Object : Set ol = CreateObject(\"Outlook.Application\")</code> — no reference, works across versions; named constants must be replaced by numbers (olMailItem → 0). For files shared across a team, late binding is safer."),
qa("Intermediate","How do you open, read and close another workbook safely?",
"<code>Set wb = Workbooks.Open(path, ReadOnly:=True)</code>, read with wb.Worksheets(1) (never rely on ActiveSheet), then <code>wb.Close SaveChanges:=False</code>. Check the file exists first with <code>Dir(path) &lt;&gt; \"\"</code>. Turn off ScreenUpdating and DisplayAlerts while doing it, and turn them back on."),
qa("Intermediate","How do you loop through all files in a folder?",
"<code>f = Dir(folder &amp; \"*.xlsx\")</code> returns the first matching file; inside the loop call <code>f = Dir()</code> to get the next; stop when it returns \"\" (Lab 7). For sub-folders use FileSystemObject (Scripting.FileSystemObject) with recursion."),
qa("Intermediate","How do you send emails from Excel?",
"Create Outlook.Application with CreateObject, CreateItem(0), set .To .CC .Subject .HTMLBody, .Attachments.Add, then .Display (test) or .Send (Lab 9). Needs classic Outlook desktop. Mention the risks: test with your own address first, avoid sending health or personal data unprotected, and log what was sent."),
qa("Intermediate","What is a UDF and what are its limits?",
"A user-defined function written as a Public Function in a normal module and used in cells, like =RupeesInWords(K2). Limits: it can't change other cells, formats or sheets; it recalculates with the sheet (keep it light); the workbook must be .xlsm, or the code in an add-in, for others to use it; Application.Volatile makes it recalculate on every change (use rarely)."),
qa("Advanced","What are events? Give MIS examples.",
"Code that runs automatically when something happens. Workbook_Open: refresh data or show the control sheet. Workbook_BeforeSave: check mandatory fields, add a version stamp. Worksheet_Change: timestamp and user name on entry (Lab 14), validation. Worksheet_SelectionChange: highlight the row. Always use Application.EnableEvents = False before changing cells inside an event, and restore it."),
qa("Advanced","How do you protect your VBA code and the workbook?",
"VBA project: Tools → VBAProject Properties → Protection → Lock project for viewing + password (stops casual viewing; not strong security). Sheets: <code>ws.Protect Password:=\"x\", UserInterfaceOnly:=True</code> lets macros change a protected sheet while users can't (must be set again every time the file opens, e.g. in Workbook_Open). Workbook structure: protect so users can't delete or rename sheets. Real security for sensitive data = access control on the file/folder, not VBA passwords."),
qa("Advanced","How do you schedule a macro?",
"Inside Excel: <code>Application.OnTime TimeValue(\"09:00:00\"), \"RunDailyMIS\"</code> (Excel must be open). Fully automatic: Windows Task Scheduler opens the workbook whose Workbook_Open runs the macro and closes Excel — or a small VBScript/PowerShell that opens Excel, runs the macro and quits. Always write a log and send an alert on failure."),
qa("Advanced","How would you connect Excel VBA to SQL Server?",
"Using ADO: <code>CreateObject(\"ADODB.Connection\")</code> with a connection string such as <code>Provider=MSOLEDBSQL;Data Source=localhost\\SQLEXPRESS;Initial Catalog=mis_practice;Integrated Security=SSPI;</code>, open a Recordset with a SQL query, and paste with <code>ws.Range(\"A2\").CopyFromRecordset rs</code>. Close both objects. Use parameters, not string-joined user input. In modern Excel, Power Query is often a simpler way to pull SQL data that refreshes."),
qa("Advanced","VBA vs Power Query vs Python vs Office Scripts — when do you choose VBA?",
"VBA: automating Excel itself — formatting, templates, buttons, forms, splitting/combining/saving files, Outlook emails — when users work in desktop Excel. Power Query: repeatable data cleaning and combining that users can refresh without code. Python: large data, complex analysis, automation outside Excel. Office Scripts (TypeScript) + Power Automate: Excel on the web / cloud flows; VBA does not run in Excel for the web. A good answer: \"I use Power Query for data preparation and VBA for the actions around it — formatting, saving, mailing.\""),
qa("Advanced","Does VBA still have a future? Why learn it in 2026?",
"Yes for Indian MIS and operations roles: most banks, insurers, TPAs and PSUs still run desktop Excel with existing VBA tools that need maintenance, and many job descriptions still list \"Advanced Excel + VBA Macros\". Microsoft keeps VBA in desktop Excel, while new cloud automation goes to Office Scripts / Power Automate and Python in Excel. So: VBA for today's work, and Power Query / Power BI / Python as the growth path."),
qa("Advanced","How do you make a macro safe to hand over to the team?",
"Clear names and comments; Option Explicit; no hard-coded paths (use ThisWorkbook.Path or a Settings sheet); checks at the start (file exists, sheet exists, data not empty, columns in the expected order); error handler showing the failed step; settings always restored; a log of run time and user; a guard against running twice; a short user guide; backup before destructive steps; version number and change log; and code tested on a copy of real data."),
]

SCENARIOS = [
qa("Scenario","Tell us about a macro you built and its impact.",
"Use STAR. <i>Situation:</i> every morning the daily claims MIS took about 2 hours — downloading the dump, cleaning, formatting, a pivot by insurer, a PDF and emails to each PSU contact. <i>Task:</i> reduce time and errors. <i>Action:</i> a macro that cleans the dump (dates, amounts, duplicates), adds TAT/SLA flags, builds the PSU pivot, saves a dated PDF and prepares Outlook mails — with a Control sheet button, error messages per step and a run log. <i>Result:</i> 2 hours → about 5 minutes, no copy-paste errors, the same format every day, and anyone in the team can run it. (Use your real numbers.)"),
qa("Scenario","Your macro worked yesterday but fails today with 'Subscript out of range'. What do you check?",
"Error 9 = something named doesn't exist: a sheet renamed or deleted, a workbook name changed, a file not open, an array index out of range. Steps: press Debug to see the yellow line, check the name used there, check today's input (a new sheet name in the download, an extra space). Fix: find sheets by checking existence first, use a Settings sheet for names, and add a clear message instead of a crash."),
qa("Scenario","The daily dump format changed — a new column was inserted in the middle. Your macro now gives wrong numbers. How do you prevent this?",
"Don't depend on fixed column letters. Find columns by header name at the start (Match the header text in row 1 and store the column numbers), and stop with a message if a required header is missing. Also compare the row count and total amount with the source as a control check."),
qa("Scenario","A user says the macro made Excel 'stuck' — formulas don't calculate any more.",
"The macro probably stopped with an error after setting Calculation to manual (or EnableEvents/ScreenUpdating off) and never restored it. Immediate fix: Formulas → Calculation Options → Automatic. Permanent fix: an error handler that always restores the settings (Resume CleanUp pattern in Lab 11)."),
qa("Scenario","A macro must process 5 lakh rows and takes 20 minutes. How would you improve it?",
"Measure first (Timer per step). Replace cell-by-cell loops with arrays; replace COUNTIF/VLOOKUP inside loops with a Dictionary; use AutoFilter or AdvancedFilter to copy blocks; turn off screen updating/calculation/events; avoid Copy-Paste of formats per cell. If it's still slow, the data is too big for cell-level VBA — move the heavy step to Power Query, SQL or Python and keep VBA for the final formatting and distribution."),
qa("Scenario","Management wants the same report emailed to 25 branch heads, each seeing only their branch.",
"Split by branch (Lab 6 pattern) into separate files or PDFs, keep the branch → email mapping in a maintained sheet (Email_List), create mails with .Display first for a pilot, then .Send, and log each email (branch, file, time). Password-protect files with sensitive data and share the password separately. Long-term alternative: a Power BI report with row-level security, so nobody receives other branches' data."),
qa("Scenario","How do you test a macro before giving it to the team?",
"Test on a copy, never on the only original. Test normal data, empty data, one row, duplicates, missing columns, a file already open, a folder missing and a different user's PC. Compare outputs with the manual method for a few days (parallel run). Check speed on full-size data. Write a short SOP and get one team member to run it without help."),
qa("Scenario","Interviewer gives you a laptop: 'Write a macro to split this data into sheets by city.' How do you approach it live?",
"Think aloud: 1) find last row and the City column, 2) collect unique cities with a Dictionary, 3) for each city: delete the sheet if it exists, add a new sheet, filter, copy visible cells, 4) turn the filter off, 5) speed settings on and off, 6) message with the count. Write it with Option Explicit and proper variable names. Even if you don't finish, a clear structure scores well. (Practise Lab 5 until you can write it in 10 minutes without looking.)"),
qa("Scenario","Which Excel/VBA tasks would you automate first in a new MIS team?",
"List all recurring reports with time spent and frequency; pick high-frequency, rule-based, error-prone tasks (daily dump cleaning, splitting and mailing reports, standard formatting, reconciliation checks); automate in small steps with a run log; and move data preparation to Power Query where possible so it can be refreshed without code."),
qa("Scenario","Common HR-round questions for Indian MIS/VBA roles — be ready",
"Current and expected CTC with reason (research the market range for MIS/VBA roles in your city; justify the hike with the automation you delivered); notice period and whether it's negotiable; why change; strengths (accuracy, automation, meeting deadlines); a mistake you made and what you changed; ability to work under daily deadlines; comfort with confidential data. Keep answers short and honest, and support them with numbers."),
]

QUIZ = [
("Excel","Which formula sums Settled Amt (K) only for PSU rows (C)?",["=SUMIF(C:C,K:K,\"PSU\")","=SUMIFS(K:K,C:C,\"PSU\")","=SUM(IF(C:C=\"PSU\"))","=COUNTIFS(K:K,\"PSU\")"],1,"SUMIFS(sum_range, criteria_range, criteria)."),
("Excel","VLOOKUP returns a wrong value instead of #N/A. Most likely cause?",["Workbook is .xlsm","Last argument missing/TRUE (approximate match)","Column too wide","Data is a Table"],1,"Always use FALSE (exact match) for codes and names."),
("Excel","XLOOKUP is not available on Excel 2016. Best replacement?",["HLOOKUP","INDEX + MATCH","SUMPRODUCT only","TEXTJOIN"],1,"INDEX/MATCH works in all versions and can look left."),
("Excel","SUBTOTAL(9, J2:J100) differs from SUM because it:",["Rounds values","Ignores rows hidden by a filter","Counts text","Works only in Tables"],1,"Lab 2 uses it so totals follow filters."),
("Excel","Indian financial year Q3 covers:",["Jul–Sep","Oct–Dec","Jan–Mar","Apr–Jun"],1,"Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec, Q4 Jan–Mar."),
("Setup","You save a workbook with macros as .xlsx. What happens?",["Macros are kept","Macros are removed","File becomes read-only","Macros move to PERSONAL.XLSB"],1,"Use .xlsm, .xlsb or .xlam to keep VBA."),
("Setup","A macro file downloaded from email shows a red 'Security risk' bar. Safe way to allow a trusted file?",["Turn off all macro security","File Properties → Unblock, or keep it in a Trusted Location","Rename to .xlsx","Copy the code into Word"],1,"Office blocks internet-downloaded macros (Mark of the Web)."),
("Setup","Shortcut to open the VBA editor:",["Alt+F8","Alt+F11","Ctrl+F11","F5"],1,"Alt+F8 lists macros; Alt+F11 opens the editor."),
("Basics","Best way to find the last used row in column A:",["Range(\"A1\").End(xlDown).Row","ws.UsedRange.Rows.Count","ws.Cells(ws.Rows.Count,\"A\").End(xlUp).Row","ws.Rows.Count"],2,"Bottom-up End(xlUp) skips blank gaps."),
("Basics","Why Dim rowNum As Long instead of Integer?",["Long is text","Integer overflows above 32,767","Integer is slower to type","Long allows decimals"],1,"Excel has 10,48,576 rows."),
("Basics","Object variables are assigned with:",["Let","Set","Dim only","Call"],1,"Set ws = Worksheets(\"Claims_Data\")."),
("Basics","Deleting rows inside a loop should go:",["Top to bottom","Bottom to top (Step -1)","Random order","Only with For Each"],1,"Rows shift up after a delete."),
("Basics","What does Option Explicit do?",["Makes code run faster","Forces variables to be declared","Protects the code","Enables macros"],1,"Catches typing mistakes in variable names."),
("Basics","ThisWorkbook refers to:",["The workbook in front","The workbook containing the running code","PERSONAL.XLSB always","The last opened file"],1,"ActiveWorkbook can change; ThisWorkbook does not."),
("Basics","\"settled\" = \"Settled\" in VBA (default settings) is:",["True","False","Error","Empty"],1,"Binary compare is case-sensitive; use UCase or Option Compare Text."),
("Basics","Error 91 'Object variable not set' usually means:",["Sheet protected","You forgot Set / object is Nothing","Division by zero","File not found"],1,"e.g. Find returned Nothing and you used it."),
("Basics","Error 9 'Subscript out of range' usually means:",["Wrong sheet or workbook name","Type mismatch","Out of memory","Macro disabled"],0,"Worksheets(\"Claim_Data\") with a typo."),
("Labs","Fastest way to update 1 lakh cells:",["Loop with Cells(r,c).Value","Read into array, process, write back once","Select each cell","Use Integer variables"],1,"One read + one write instead of lakhs of calls (Lab 4)."),
("Labs","Why never use CDate on the text '05-10-2026'?",["CDate doesn't exist","Result depends on the PC's regional date setting","It's too slow","It returns text"],1,"Split the text and use DateSerial (Lab 3)."),
("Labs","Inside Worksheet_Change you write to another cell. To avoid an endless loop:",["Use Select","Application.EnableEvents = False then True","ScreenUpdating = False","Option Explicit"],1,"And restore it in the error handler."),
("Labs","Getting the next file in a Dir() loop:",["f = Dir(folder)","f = Dir()","f = NextFile()","f = Dir + 1"],1,"Dir with no arguments continues the previous search."),
("Labs","Late binding for Outlook looks like:",["Dim o As Outlook.Application","Set o = CreateObject(\"Outlook.Application\")","Tools → References only","Workbooks.Open(\"Outlook\")"],1,"No library reference needed."),
("Labs","Before .Send in an email macro you should first use:",[".Close",".Display",".Save",".Print"],1,"Check the drafts, then switch to .Send."),
("Labs","A Function can be used in a cell (UDF) but cannot:",["Return text","Change other cells or formats","Use If","Take arguments"],1,"UDFs only return a value."),
("Labs","After a macro error, formulas stopped calculating. Why?",["Excel bug","Macro set Calculation to Manual and never restored it","File is .xlsm","UDF limit"],1,"Restore settings in a CleanUp section."),
("Labs","Count items per key quickly in VBA:",["COUNTIF inside a loop","Scripting.Dictionary","Select Case","MsgBox"],1,"dict(key) = dict(key) + 1 (Lab 13)."),
("Labs","Sheet names in Excel can have at most:",["15 characters","31 characters","64 characters","Unlimited"],1,"Also no \\ / ? * [ ] :."),
("Advanced","Run a macro every day at 9 AM while Excel is open:",["Application.Wait","Application.OnTime","Workbook_Open","DoEvents"],1,"For fully unattended runs use Task Scheduler."),
("Advanced","Pull SQL Server data into Excel with VBA using:",["Scripting.Dictionary","ADODB Connection + CopyFromRecordset","Outlook.Application","FileSystemObject"],1,"Power Query is the no-code alternative."),
("Advanced","VBA macros run in:",["Excel for the web","Desktop Excel (Windows/Mac)","Google Sheets","Excel mobile"],1,"Excel for the web uses Office Scripts instead."),
]

PLAN = [
("Week 1 — Excel + first macros", ["Do Excel tasks E01–E15 on Excel_Practice; match every expected answer.", "Turn on the Developer tab, save as .xlsm, add C:\\MIS\\ as a Trusted Location.", "Record R01; read the recorded code; rewrite it without Select.", "Learn V01–V08: type each example, run with F8 and watch the Locals window."]),
("Week 2 — Labs 1 to 8", ["Type Labs 1–4 yourself (don't import); compare with the given code.", "Lab 5 (split to sheets) three times until you can write it from memory in 10 minutes.", "Labs 6–8: files, folders, pivot.", "Revise the Basic and Intermediate interview questions aloud."]),
("Week 3 — Labs 9 to 16 + interview", ["Labs 9–11: email, PDF, one-click Daily MIS with a button.", "Labs 12–14: UserForm, Dictionary summary, events.", "Lab 16: build =RupeesInWords and test 5 amounts.", "Prepare your STAR story from real work; take the mock test twice."]),
]
