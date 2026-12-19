// Excel & VBA — "VBA labs 1–8".
// Converted once on 2026-12-19 from docs/source-material/prep-workbooks/excel-vba/build/content_vba.py (LABS);
// this file is now the source. The build/*.py files are history: they read
// hard-coded /home/claude/vba paths and this site never runs them.
import type { PrepSection } from "../types";
import { vbaReviewed, VBA_DATA } from "./sources";

export const vbaLabs: PrepSection = {
  slug: "vba-labs",
  title: "VBA labs 1–8",
  intro: "Labs 1–8 on VBA_Practice_Workbook.xlsx: format the report, a filter-proof total, clean a messy dump, the SLA flag (loop vs array), split by insurer into sheets and files, combine monthly files, and build the PSU pivot. Each lab: goal, how to run, code, expected result.",
  countLabel: "8 labs",
  items: [
    {
      id: "l01",
      type: "task",
      level: "Basic",
      tags: ["vba", "lab"],
      title: "Format the daily report in one click",
      task: "Bold blue header, dd-mm-yyyy dates, Indian commas on amounts, auto-fit columns, frozen header row and filter — the formatting you do by hand every morning.",
      tryIn: "**How to run:** Alt+F8 → FormatDailyReport → Run (sheet Claims_Data).",
      solution: [{ label: "VBA (FormatDailyReport)", lang: "vba", code: `Sub FormatDailyReport()
    Dim ws As Worksheet, lastRow As Long, lastCol As Long
    Set ws = ThisWorkbook.Worksheets("Claims_Data")
    lastRow = LastDataRow(ws)
    lastCol = LastDataCol(ws)

    With ws.Range(ws.Cells(1, 1), ws.Cells(1, lastCol))
        .Font.Bold = True
        .Font.Color = vbWhite
        .Interior.Color = RGB(31, 56, 100)
        .HorizontalAlignment = xlCenter
    End With

    ws.Range("G2:H" & lastRow).NumberFormat = "dd-mm-yyyy"
    ' Indian grouping: 1,23,45,678
    ws.Range("J2:K" & lastRow).NumberFormat = "[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0"
    ws.Cells.EntireColumn.AutoFit

    ws.Activate
    With ActiveWindow
        .FreezePanes = False
        .SplitColumn = 0
        .SplitRow = 1
        .FreezePanes = True
    End With

    If ws.AutoFilterMode Then ws.AutoFilterMode = False
    ws.Range(ws.Cells(1, 1), ws.Cells(lastRow, lastCol)).AutoFilter

    If Not gSilent Then MsgBox "Report formatted: " & lastRow - 1 & " claims.", vbInformation, "Lab 1"
End Sub` }],
      expected: "Message \"Report formatted: **1342** claims\"; amounts show like 1,89,200.",
      whyItMatters: "Key points: no Select, sheet stored in a variable, dynamic last row and column. Freeze panes is a window setting, so the sheet must be activated first.",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
    {
      id: "l02",
      type: "task",
      level: "Basic",
      tags: ["vba", "lab"],
      title: "Add a TOTAL row that changes with filters",
      task: "Put TOTAL under the data with SUBTOTAL formulas, so filtered totals are correct.",
      tryIn: "**How to run:** Run AddTotalsRow, then filter Insurer = SynfraCore Assurance 03 Ltd and look at the TOTAL.",
      solution: [{ label: "VBA (AddTotalsRow)", lang: "vba", code: `Sub AddTotalsRow()
    Dim ws As Worksheet, lastRow As Long, endRow As Long
    Set ws = ThisWorkbook.Worksheets("Claims_Data")
    endRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    If UCase(ws.Cells(endRow, "A").Value) = "TOTAL" Then
        MsgBox "TOTAL row already exists in row " & endRow, vbExclamation, "Lab 2"
        Exit Sub
    End If
    lastRow = endRow
    ws.Cells(lastRow + 1, "A").Value = "TOTAL"
    ws.Cells(lastRow + 1, "J").Formula = "=SUBTOTAL(9,J2:J" & lastRow & ")"
    ws.Cells(lastRow + 1, "K").Formula = "=SUBTOTAL(9,K2:K" & lastRow & ")"
    ws.Rows(lastRow + 1).Font.Bold = True
    MsgBox "TOTAL row added in row " & lastRow + 1 & ". Filter any insurer and watch it change.", vbInformation, "Lab 2"
End Sub` }],
      expected: "TOTAL of Settled Amt = **9,48,49,600**. Filter Insurer = SynfraCore Assurance 03 Ltd → it changes to **2,01,39,000**.",
      whyItMatters: "SUBTOTAL(9, …) sums only VISIBLE rows; SUM adds hidden rows too. SUBTOTAL(109, …) also ignores manually hidden rows. The macro refuses to add a second TOTAL row — always guard against running twice.",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
    {
      id: "l03",
      type: "task",
      level: "Intermediate",
      tags: ["vba", "lab"],
      title: "Clean the messy daily dump",
      task: "Raw_Dump has 3 title rows, blank rows, a Grand Total row, extra spaces, mixed-case status, ₹ amounts as text, 4 date formats and 3 duplicate rows. Clean it in one click.",
      tryIn: "**How to run:** Run CleanRawDump. To practise again: copy all of Raw_Dump_Original and paste into Raw_Dump.",
      solution: [{ label: "VBA (CleanRawDump, CleanAmount, ParseDumpDate)", lang: "vba", code: `Sub CleanRawDump()
    Dim ws As Worksheet, r As Long, lastRow As Long, before As Long
    Set ws = ThisWorkbook.Worksheets("Raw_Dump")
    Application.ScreenUpdating = False

    ' 1) Remove the 3 title rows (only if they are still there)
    If ws.Range("A1").Value Like "*Daily Claims Dump*" Then ws.Rows("1:3").Delete

    ' 2) Go from bottom to top: delete blank / Grand Total rows, clean the rest
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    For r = lastRow To 2 Step -1
        If Trim(CStr(ws.Cells(r, "A").Value)) = "" Or ws.Cells(r, "A").Value = "Grand Total" Then
            ws.Rows(r).Delete
        Else
            ws.Cells(r, "C").Value = Trim(ws.Cells(r, "C").Value)                         ' Hospital
            ws.Cells(r, "D").Value = StrConv(Trim(ws.Cells(r, "D").Value), vbProperCase)  ' Claim Type
            ws.Cells(r, "F").Value = StrConv(Trim(ws.Cells(r, "F").Value), vbProperCase)  ' Status
            ws.Cells(r, "E").Value = ParseDumpDate(ws.Cells(r, "E").Value)                ' Recd Date
            ws.Cells(r, "G").Value = CleanAmount(ws.Cells(r, "G").Value)                  ' Claimed Amt
            ws.Cells(r, "H").Value = CleanAmount(ws.Cells(r, "H").Value)                  ' Settled Amt
        End If
    Next r

    ' 3) Remove duplicate rows (after cleaning, so SETTLED and Settled match)
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    before = lastRow - 1
    ws.Range("A1:I" & lastRow).RemoveDuplicates Columns:=Array(1, 2, 3, 4, 5, 6, 7, 8, 9), Header:=xlYes
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row

    ws.Range("E2:E" & lastRow).NumberFormat = "dd-mm-yyyy"
    ws.Range("G2:H" & lastRow).NumberFormat = "#,##0"
    ws.Rows(1).Font.Bold = True
    ws.Cells.EntireColumn.AutoFit
    Application.ScreenUpdating = True
    MsgBox "Clean rows: " & lastRow - 1 & vbCrLf & "Duplicates removed: " & before - (lastRow - 1), vbInformation, "Lab 3"
End Sub

Public Function CleanAmount(v As Variant) As Double
    ' "Rs 1,89,200" / "18,300.00" / "-" / blank  ->  number
    Dim s As String
    s = Trim(CStr(v))
    s = Replace(s, ChrW(8377), "")     ' the Rupee symbol
    s = Replace(s, ",", "")
    If s = "" Or s = "-" Then
        CleanAmount = 0
    Else
        CleanAmount = Val(s)           ' Val always reads "." as decimal point
    End If
End Function

Public Function ParseDumpDate(v As Variant) As Variant
    ' Handles: real Excel dates, dd-mm-yyyy, dd/mm/yyyy, dd-Mon-yyyy, yyyy-mm-dd
    ' Never use CDate on text: it follows the PC's regional setting.
    Dim s As String, p() As String, m As Long
    If VarType(v) = vbDate Then ParseDumpDate = v: Exit Function
    s = Replace(Trim(CStr(v)), "/", "-")
    p = Split(s, "-")
    If UBound(p) <> 2 Then ParseDumpDate = CVErr(xlErrValue): Exit Function
    If Len(p(0)) = 4 Then                                   ' yyyy-mm-dd
        ParseDumpDate = DateSerial(CInt(p(0)), CInt(p(1)), CInt(p(2)))
    ElseIf IsNumeric(p(1)) Then                             ' dd-mm-yyyy
        ParseDumpDate = DateSerial(CInt(p(2)), CInt(p(1)), CInt(p(0)))
    Else                                                    ' dd-Mon-yyyy
        m = (InStr(1, "JanFebMarAprMayJunJulAugSepOctNovDec", Left(p(1), 3), vbTextCompare) + 2) / 3
        ParseDumpDate = DateSerial(CInt(p(2)), m, CInt(p(0)))
    End If
End Function` }],
      expected: "\"Clean rows: **120** · Duplicates removed: **3**\". All dates in October 2026; every status is Settled or Rejected.",
      whyItMatters: "(1) Delete rows bottom-up. (2) Clean text BEFORE removing duplicates. (3) **Never use CDate() on text dates** — \"05-10-2026\" becomes 10-May on a PC set to US format. Split the text and use DateSerial(year, month, day). (4) Val() reads numbers the same on every PC. (5) Helper functions (CleanAmount, ParseDumpDate) keep the main macro short and can be reused.",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
    {
      id: "l04",
      type: "task",
      level: "Intermediate",
      tags: ["vba", "lab"],
      title: "TAT & SLA flag — slow loop vs fast array",
      task: "Add TAT Days (M) and SLA Status (N) for all 1,342 claims. Run both versions and compare the time.",
      tryIn: "**How to run:** Run AddSLAFlag_Loop, note the seconds, then run AddSLAFlag_Array.",
      solution: [{ label: "VBA (AddSLAFlag_Loop, AddSLAFlag_Array)", lang: "vba", code: `Sub AddSLAFlag_Loop()
    Dim ws As Worksheet, r As Long, lastRow As Long, tat As Long, limitDays As Long
    Dim t As Double
    t = Timer
    Set ws = ThisWorkbook.Worksheets("Claims_Data")
    lastRow = LastDataRow(ws)
    ws.Range("M1").Value = "TAT Days"
    ws.Range("N1").Value = "SLA Status"

    For r = 2 To lastRow
        If IsEmpty(ws.Cells(r, "H").Value) Then             ' no Closed Date = open claim
            ws.Cells(r, "M").Value = ""
            ws.Cells(r, "N").Value = "Open"
        Else
            tat = ws.Cells(r, "H").Value - ws.Cells(r, "G").Value
            If ws.Cells(r, "F").Value = "Cashless" Then limitDays = 10 Else limitDays = 21
            ws.Cells(r, "M").Value = tat
            If tat <= limitDays Then
                ws.Cells(r, "N").Value = "Within SLA"
            Else
                ws.Cells(r, "N").Value = "SLA Breach"
            End If
        End If
    Next r
    MsgBox "Done with a cell-by-cell loop in " & Format(Timer - t, "0.00") & " seconds.", vbInformation, "Lab 4a"
End Sub

Sub AddSLAFlag_Array()
    Dim ws As Worksheet, lastRow As Long, i As Long, limitDays As Long
    Dim data As Variant, result() As Variant, t As Double
    t = Timer
    Set ws = ThisWorkbook.Worksheets("Claims_Data")
    lastRow = LastDataRow(ws)

    data = ws.Range("A2:L" & lastRow).Value          ' read everything in ONE step
    ReDim result(1 To UBound(data, 1), 1 To 2)

    For i = 1 To UBound(data, 1)
        If IsEmpty(data(i, 8)) Then                   ' column 8 = Closed Date
            result(i, 1) = ""
            result(i, 2) = "Open"
        Else
            result(i, 1) = data(i, 8) - data(i, 7)    ' Closed - Received
            If data(i, 6) = "Cashless" Then limitDays = 10 Else limitDays = 21
            If result(i, 1) <= limitDays Then
                result(i, 2) = "Within SLA"
            Else
                result(i, 2) = "SLA Breach"
            End If
        End If
    Next i

    ws.Range("M1:N1").Value = Array("TAT Days", "SLA Status")
    ws.Range("M2").Resize(UBound(result, 1), 2).Value = result   ' write in ONE step
    If Not gSilent Then MsgBox "Done with an array in " & Format(Timer - t, "0.00") & " seconds.", vbInformation, "Lab 4b"
End Sub` }],
      expected: "Within SLA **1,012** · SLA Breach **265** · Open **65** (same as Excel task E06). The array version is many times faster.",
      whyItMatters: "Every read/write to a cell is a slow trip between VBA and Excel. Reading the whole range into an array (one trip), working in memory, and writing back once is the most important speed technique — say this in the interview. Range.Value into a Variant always gives a 2-D array starting at 1.",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
    {
      id: "l05",
      type: "task",
      level: "Intermediate",
      tags: ["vba", "lab"],
      title: "Split data into one sheet per insurer",
      task: "Create a separate sheet for each insurer — the most common VBA interview task.",
      tryIn: "**How to run:** Run SplitByInsurer_Sheets.",
      solution: [{ label: "VBA (SplitByInsurer_Sheets, FreshSheet, SheetExists)", lang: "vba", code: `Sub SplitByInsurer_Sheets()
    Dim src As Worksheet, ws As Worksheet, dict As Object, key As Variant
    Dim r As Long, lastRow As Long, lastCol As Long, rng As Range
    Set src = ThisWorkbook.Worksheets("Claims_Data")
    lastRow = LastDataRow(src)
    lastCol = LastDataCol(src)
    Set rng = src.Range(src.Cells(1, 1), src.Cells(lastRow, lastCol))

    Set dict = CreateObject("Scripting.Dictionary")          ' list of unique insurers
    For r = 2 To lastRow
        If Not dict.Exists(src.Cells(r, "B").Value) Then dict.Add src.Cells(r, "B").Value, 1
    Next r

    Application.ScreenUpdating = False
    If src.AutoFilterMode Then src.AutoFilterMode = False
    For Each key In dict.Keys
        Set ws = FreshSheet(Left(CStr(key), 31))              ' sheet names: max 31 characters
        rng.AutoFilter Field:=2, Criteria1:=key
        rng.SpecialCells(xlCellTypeVisible).Copy ws.Range("A1")
        src.AutoFilterMode = False
        ws.Cells.EntireColumn.AutoFit
    Next key
    src.Activate
    Application.ScreenUpdating = True
    MsgBox dict.Count & " insurer sheets created.", vbInformation, "Lab 5"
End Sub

Public Function FreshSheet(sheetName As String) As Worksheet
    ' Deletes the sheet if it exists and adds a new empty one at the end
    Application.DisplayAlerts = False
    If SheetExists(sheetName) Then ThisWorkbook.Worksheets(sheetName).Delete
    Application.DisplayAlerts = True
    Dim ws As Worksheet
    Set ws = ThisWorkbook.Worksheets.Add(After:=ThisWorkbook.Worksheets(ThisWorkbook.Worksheets.Count))
    ws.Name = sheetName
    Set FreshSheet = ws
End Function

Public Function SheetExists(sheetName As String) As Boolean
    Dim ws As Worksheet
    On Error Resume Next
    Set ws = ThisWorkbook.Worksheets(sheetName)
    On Error GoTo 0
    SheetExists = Not ws Is Nothing
End Function` }],
      expected: "**6** sheets: SynfraCore Assurance 01 Ltd 447 rows, Assurance 02 384, Assurance 03 289, Assurance 04 103, General Ins 05 99, Health Ins 06 20 (+ header).",
      whyItMatters: "Steps: get the unique list (Dictionary) → for each: filter → copy visible cells → paste to new sheet. Sheet names max 31 characters and no \\ / ? * [ ] :. Deleting an existing sheet needs DisplayAlerts = False, or Excel asks for confirmation.",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
    {
      id: "l06",
      type: "task",
      level: "Intermediate",
      tags: ["vba", "lab"],
      title: "Split into separate files in a dated folder",
      task: "Save one .xlsx per insurer in a folder named with today's date — ready to email.",
      tryIn: "**How to run:** Save the workbook first, then run SplitByInsurer_Files.",
      solution: [{ label: "VBA (SplitByInsurer_Files)", lang: "vba", code: `Sub SplitByInsurer_Files()
    Dim src As Worksheet, wb As Workbook, dict As Object, key As Variant
    Dim r As Long, lastRow As Long, lastCol As Long, rng As Range, folder As String

    If ThisWorkbook.Path = "" Then MsgBox "Save this workbook first.", vbExclamation: Exit Sub
    folder = ThisWorkbook.Path & "\\Insurer_Files_" & Format(Date, "dd-mm-yyyy") & "\\"
    If Dir(folder, vbDirectory) = "" Then MkDir folder

    Set src = ThisWorkbook.Worksheets("Claims_Data")
    lastRow = LastDataRow(src)
    lastCol = LastDataCol(src)
    Set rng = src.Range(src.Cells(1, 1), src.Cells(lastRow, lastCol))
    Set dict = CreateObject("Scripting.Dictionary")
    For r = 2 To lastRow
        If Not dict.Exists(src.Cells(r, "B").Value) Then dict.Add src.Cells(r, "B").Value, 1
    Next r

    Application.ScreenUpdating = False
    Application.DisplayAlerts = False                         ' overwrite without asking
    If src.AutoFilterMode Then src.AutoFilterMode = False
    For Each key In dict.Keys
        Set wb = Workbooks.Add(xlWBATWorksheet)               ' new workbook with 1 sheet
        rng.AutoFilter Field:=2, Criteria1:=key
        rng.SpecialCells(xlCellTypeVisible).Copy wb.Worksheets(1).Range("A1")
        src.AutoFilterMode = False
        wb.Worksheets(1).Cells.EntireColumn.AutoFit
        wb.SaveAs Filename:=folder & key & ".xlsx", FileFormat:=xlOpenXMLWorkbook
        wb.Close SaveChanges:=False
    Next key
    Application.DisplayAlerts = True
    Application.ScreenUpdating = True
    MsgBox dict.Count & " files saved in:" & vbCrLf & folder, vbInformation, "Lab 6"
End Sub` }],
      expected: "Folder `Insurer_Files_dd-mm-yyyy` with **6** files.",
      whyItMatters: "MkDir creates the folder; Dir(folder, vbDirectory) checks whether it exists. SaveAs with FileFormat:=xlOpenXMLWorkbook (51) = .xlsx. Always close files you open (wb.Close) or Excel fills up with windows.",
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "l07",
      type: "task",
      level: "Intermediate",
      tags: ["vba", "lab"],
      title: "Combine all monthly files from a folder",
      task: "Open every claims_*.xlsx in Monthly_Files, stack the data in one sheet, and note the source file.",
      tryIn: "**How to run:** Keep Monthly_Files next to the workbook, then run CombineMonthlyFiles.",
      solution: [{ label: "VBA (CombineMonthlyFiles)", lang: "vba", code: `Sub CombineMonthlyFiles()
    Dim folder As String, f As String, wb As Workbook, dest As Worksheet
    Dim lastRow As Long, nextRow As Long, n As Long

    folder = ThisWorkbook.Path & "\\Monthly_Files\\"
    If Dir(folder, vbDirectory) = "" Then
        MsgBox "Folder not found: " & folder, vbExclamation, "Lab 7"
        Exit Sub
    End If

    Application.ScreenUpdating = False
    Set dest = FreshSheet("Combined")
    f = Dir(folder & "claims_*.xlsx")                         ' first matching file
    Do While f <> ""
        Set wb = Workbooks.Open(Filename:=folder & f, ReadOnly:=True)
        With wb.Worksheets(1)
            lastRow = .Cells(.Rows.Count, "A").End(xlUp).Row
            If n = 0 Then                                     ' header only once
                .Range("A1:H1").Copy dest.Range("A1")
                dest.Range("I1").Value = "Source File"
            End If
            nextRow = dest.Cells(dest.Rows.Count, "A").End(xlUp).Row + 1
            .Range("A2:H" & lastRow).Copy dest.Range("A" & nextRow)
            dest.Range("I" & nextRow & ":I" & nextRow + lastRow - 2).Value = f
        End With
        wb.Close SaveChanges:=False
        n = n + 1
        f = Dir()                                             ' next file
    Loop
    dest.Cells.EntireColumn.AutoFit
    Application.ScreenUpdating = True
    MsgBox n & " files combined, " & dest.Cells(dest.Rows.Count, "A").End(xlUp).Row - 1 & " rows.", vbInformation, "Lab 7"
End Sub` }],
      expected: "**3** files combined, **542** rows (Aug 178 + Sep 173 + Oct 191).",
      whyItMatters: "Dir() returns the next file each time it is called with no arguments. Copy the header only once. Open read-only and close without saving. The same job in Power Query is \"Get Data → From Folder\" — the interviewer may ask which you would choose: Power Query for refreshable reports, VBA when you also need to act on files (rename, move, email).",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
    {
      id: "l08",
      type: "task",
      level: "Advanced",
      tags: ["vba", "lab"],
      title: "Create the PSU pivot with VBA",
      task: "Build the pivot from Excel task E07 automatically, filtered to PSU.",
      tryIn: "**How to run:** Run CreatePSUPivot.",
      solution: [{ label: "VBA (CreatePSUPivot)", lang: "vba", code: `Sub CreatePSUPivot()
    Dim src As Worksheet, ws As Worksheet, pc As PivotCache, pt As PivotTable, lastRow As Long
    Set src = ThisWorkbook.Worksheets("Claims_Data")
    lastRow = LastDataRow(src)
    Set ws = FreshSheet("PSU_Pivot")

    Set pc = ThisWorkbook.PivotCaches.Create(SourceType:=xlDatabase, _
             SourceData:="'" & src.Name & "'!" & src.Range("A1:L" & lastRow).Address(ReferenceStyle:=xlR1C1))
    Set pt = pc.CreatePivotTable(TableDestination:=ws.Range("A3"), TableName:="ptPSU")

    With pt
        .PivotFields("Insurer Type").Orientation = xlPageField
        .PivotFields("Insurer Type").CurrentPage = "PSU"
        .PivotFields("Insurer").Orientation = xlRowField
        .PivotFields("Status").Orientation = xlColumnField
        .AddDataField .PivotFields("Claim No"), "Claims", xlCount
        .RowAxisLayout xlTabularRow
    End With
    ws.Range("A1").Value = "PSU claims by status - FY 2026-27 (Apr-Nov)"
    ws.Range("A1").Font.Bold = True
    If Not gSilent Then MsgBox "Pivot created on sheet PSU_Pivot.", vbInformation, "Lab 8"
End Sub` }],
      expected: "Assurance 01 373/52/12/10, Assurance 02 332/34/11/7, Assurance 03 247/23/13/6, Assurance 04 89/12/1/1 (Settled/Rejected/Pending/Query Raised).",
      whyItMatters: "PivotCache (the data) → PivotTable (the layout) → PivotFields with Orientation (Row/Column/Page/Data). To refresh an existing pivot: `ws.PivotTables(\"ptPSU\").PivotCache.Refresh` or ThisWorkbook.RefreshAll.",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
  ],
};
