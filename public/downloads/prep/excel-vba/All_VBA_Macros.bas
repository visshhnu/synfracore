Attribute VB_Name = "modMISMacros"
'=====================================================================
' MIS VBA PRACTICE - all lab macros (Labs 1 to 16)
' Import: Alt+F11 > File > Import File > All_VBA_Macros.bas
' Workbook must be saved as .xlsm. Data sheet: Claims_Data (A:L)
'=====================================================================
Option Explicit

Public gSilent As Boolean          ' True when RunDailyMIS calls the labs (no pop-ups)

'---------------------------------------------------------------------
' Helpers used by many labs
'---------------------------------------------------------------------
Public Function LastDataRow(ws As Worksheet) As Long
    ' Last filled row in column A, ignoring a "TOTAL" row added by Lab 2
    Dim r As Long
    r = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    If UCase(ws.Cells(r, "A").Value) = "TOTAL" Then r = r - 1
    LastDataRow = r
End Function

Public Function LastDataCol(ws As Worksheet) As Long
    LastDataCol = ws.Cells(1, ws.Columns.Count).End(xlToLeft).Column
End Function

Public Function SheetExists(sheetName As String) As Boolean
    Dim ws As Worksheet
    On Error Resume Next
    Set ws = ThisWorkbook.Worksheets(sheetName)
    On Error GoTo 0
    SheetExists = Not ws Is Nothing
End Function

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

'=====================================================================
' LAB 1 - Format the daily report (header, Indian number format, freeze)
'=====================================================================
Sub FormatDailyReport()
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
    ws.Range("J2:K" & lastRow).NumberFormat = "[>=10000000]##\,##\,##\,##0;[>=100000]##\,##\,##0;##,##0"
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
End Sub

'=====================================================================
' LAB 2 - Add a TOTAL row that respects filters (SUBTOTAL)
'=====================================================================
Sub AddTotalsRow()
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
End Sub

'=====================================================================
' LAB 3 - Clean the messy daily dump (Raw_Dump sheet)
'=====================================================================
Sub CleanRawDump()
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
End Function

'=====================================================================
' LAB 4 - TAT and SLA flag: (a) simple loop  (b) fast array version
'   SLA rule (practice): Cashless 10 days, Reimbursement 21 days
'=====================================================================
Sub AddSLAFlag_Loop()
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
End Sub

'=====================================================================
' LAB 5 - Split data into one sheet per insurer
'=====================================================================
Sub SplitByInsurer_Sheets()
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

'=====================================================================
' LAB 6 - Split into separate workbooks per insurer, saved in a dated folder
'=====================================================================
Sub SplitByInsurer_Files()
    Dim src As Worksheet, wb As Workbook, dict As Object, key As Variant
    Dim r As Long, lastRow As Long, lastCol As Long, rng As Range, folder As String

    If ThisWorkbook.Path = "" Then MsgBox "Save this workbook first.", vbExclamation: Exit Sub
    folder = ThisWorkbook.Path & "\Insurer_Files_" & Format(Date, "dd-mm-yyyy") & "\"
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
End Sub

'=====================================================================
' LAB 7 - Combine all monthly files from a folder into one sheet
'=====================================================================
Sub CombineMonthlyFiles()
    Dim folder As String, f As String, wb As Workbook, dest As Worksheet
    Dim lastRow As Long, nextRow As Long, n As Long

    folder = ThisWorkbook.Path & "\Monthly_Files\"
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
End Sub

'=====================================================================
' LAB 8 - Create the PSU pivot table with VBA
'=====================================================================
Sub CreatePSUPivot()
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
End Sub

'=====================================================================
' LAB 9 - Email each insurer its file through Outlook (after Lab 6)
'   Uses late binding: no reference to the Outlook library is needed
'=====================================================================
Sub EmailInsurerFiles()
    Dim olApp As Object, olMail As Object, folder As String, f As String
    Dim insurer As String, toList As Variant, ccList As Variant, n As Long
    Dim mapWs As Worksheet

    folder = ThisWorkbook.Path & "\Insurer_Files_" & Format(Date, "dd-mm-yyyy") & "\"
    If Dir(folder, vbDirectory) = "" Then MsgBox "Run Lab 6 first.", vbExclamation: Exit Sub
    Set mapWs = ThisWorkbook.Worksheets("Email_List")

    On Error GoTo NoOutlook
    Set olApp = CreateObject("Outlook.Application")
    On Error GoTo 0

    f = Dir(folder & "*.xlsx")
    Do While f <> ""
        insurer = Left(f, Len(f) - 5)                         ' remove ".xlsx"
        toList = Application.VLookup(insurer, mapWs.Range("A:C"), 2, False)
        ccList = Application.VLookup(insurer, mapWs.Range("A:C"), 3, False)
        If Not IsError(toList) Then
            Set olMail = olApp.CreateItem(0)                  ' 0 = mail item
            With olMail
                .To = toList
                .CC = ccList
                .Subject = "Claims MIS - " & insurer & " - " & Format(Date, "dd-mmm-yyyy")
                .HTMLBody = "Dear Sir/Madam,<br><br>" & _
                            "Please find attached the claims MIS for " & insurer & _
                            " as on " & Format(Date, "dd-mm-yyyy") & ".<br><br>" & _
                            "Thanks &amp; Regards,<br>MIS Team"
                .Attachments.Add folder & f
                .Display                                      ' change to .Send after testing
            End With
            n = n + 1
        End If
        f = Dir()
    Loop
    MsgBox n & " emails prepared.", vbInformation, "Lab 9"
    Exit Sub
NoOutlook:
    MsgBox "Outlook desktop app is not available on this PC.", vbCritical, "Lab 9"
End Sub

'=====================================================================
' LAB 10 - Save the PSU pivot sheet as a dated PDF
'=====================================================================
Sub ExportPSUtoPDF()
    Dim ws As Worksheet, pdfPath As String
    If Not SheetExists("PSU_Pivot") Then MsgBox "Run Lab 8 first.", vbExclamation: Exit Sub
    If ThisWorkbook.Path = "" Then MsgBox "Save this workbook first.", vbExclamation: Exit Sub
    Set ws = ThisWorkbook.Worksheets("PSU_Pivot")
    With ws.PageSetup
        .Orientation = xlLandscape
        .Zoom = False
        .FitToPagesWide = 1
        .FitToPagesTall = False
        .CenterFooter = "Printed on &D &T"
    End With
    pdfPath = ThisWorkbook.Path & "\PSU_Summary_" & Format(Date, "dd-mm-yyyy") & ".pdf"
    ws.ExportAsFixedFormat Type:=xlTypePDF, Filename:=pdfPath, Quality:=xlQualityStandard, _
                           OpenAfterPublish:=Not gSilent
    If Not gSilent Then MsgBox "PDF saved: " & pdfPath, vbInformation, "Lab 10"
End Sub

'=====================================================================
' LAB 11 - One-click daily MIS (assign to a button on the Control sheet)
'=====================================================================
Sub RunDailyMIS()
    Dim t As Double, stepName As String
    t = Timer
    On Error GoTo Failed
    gSilent = True
    Application.ScreenUpdating = False
    Application.Calculation = xlCalculationManual

    stepName = "Format report":   FormatDailyReport
    stepName = "SLA flags":       AddSLAFlag_Array
    stepName = "PSU pivot":       CreatePSUPivot
    stepName = "PDF export":      ExportPSUtoPDF

    With ThisWorkbook.Worksheets("Control")
        .Range("B3").Value = Format(Now, "dd-mm-yyyy hh:mm AM/PM")
        .Range("B4").Value = Environ("Username")
        .Activate
    End With

CleanUp:
    gSilent = False
    Application.Calculation = xlCalculationAutomatic
    Application.ScreenUpdating = True
    If stepName <> "" Then MsgBox "Daily MIS completed in " & Format(Timer - t, "0.0") & " seconds.", vbInformation, "Lab 11"
    Exit Sub
Failed:
    MsgBox "Daily MIS stopped at step: " & stepName & vbCrLf & _
           "Error " & Err.Number & ": " & Err.Description, vbCritical, "Lab 11"
    stepName = ""
    Resume CleanUp
End Sub

'=====================================================================
' LAB 12 - Open the data-entry UserForm (build frmClaimEntry first)
'=====================================================================
Sub ShowEntryForm()
    ' Late-bound on purpose: this module still compiles before the form exists
    On Error GoTo NoForm
    VBA.UserForms.Add("frmClaimEntry").Show
    Exit Sub
NoForm:
    MsgBox "Create the UserForm frmClaimEntry first (Lab 12 steps).", vbExclamation, "Lab 12"
End Sub

'=====================================================================
' LAB 13 - Processor summary with a Dictionary and arrays (fast)
'=====================================================================
Sub ProcessorSummary()
    Dim ws As Worksheet, out As Worksheet, data As Variant, i As Long, k As Variant, r As Long
    Dim dCount As Object, dAmt As Object, dBreach As Object, lastRow As Long
    Set ws = ThisWorkbook.Worksheets("Claims_Data")
    If ws.Range("N1").Value <> "SLA Status" Then AddSLAFlag_Array_Silent
    lastRow = LastDataRow(ws)
    data = ws.Range("A2:N" & lastRow).Value

    Set dCount = CreateObject("Scripting.Dictionary")
    Set dAmt = CreateObject("Scripting.Dictionary")
    Set dBreach = CreateObject("Scripting.Dictionary")
    For i = 1 To UBound(data, 1)
        k = data(i, 12)                                       ' Processor
        dCount(k) = dCount(k) + 1                             ' new key starts as Empty = 0
        dAmt(k) = dAmt(k) + data(i, 11)                       ' Settled Amt
        If data(i, 14) = "SLA Breach" Then dBreach(k) = dBreach(k) + 1 Else dBreach(k) = dBreach(k) + 0
    Next i

    Set out = FreshSheet("Processor_Summary")
    out.Range("A1:E1").Value = Array("Processor", "Claims", "Settled Amt", "SLA Breaches", "Breach %")
    r = 2
    For Each k In dCount.Keys
        out.Cells(r, 1).Value = k
        out.Cells(r, 2).Value = dCount(k)
        out.Cells(r, 3).Value = dAmt(k)
        out.Cells(r, 4).Value = dBreach(k)
        out.Cells(r, 5).Formula = "=IFERROR(D" & r & "/B" & r & ",0)"
        r = r + 1
    Next k
    out.Range("A1:E" & r - 1).Sort Key1:=out.Range("B1"), Order1:=xlDescending, Header:=xlYes
    out.Range("C2:C" & r - 1).NumberFormat = "[>=10000000]##\,##\,##\,##0;[>=100000]##\,##\,##0;##,##0"
    out.Range("E2:E" & r - 1).NumberFormat = "0.0%"
    out.Rows(1).Font.Bold = True
    out.Cells.EntireColumn.AutoFit
    MsgBox dCount.Count & " processors summarised.", vbInformation, "Lab 13"
End Sub

Private Sub AddSLAFlag_Array_Silent()
    Dim old As Boolean
    old = gSilent: gSilent = True
    AddSLAFlag_Array
    gSilent = old
End Sub

'=====================================================================
' LAB 15 - Speed switches (use in every long macro)
'=====================================================================
Public Sub SpeedOn()
    Application.ScreenUpdating = False
    Application.EnableEvents = False
    Application.Calculation = xlCalculationManual
End Sub

Public Sub SpeedOff()
    Application.Calculation = xlCalculationAutomatic
    Application.EnableEvents = True
    Application.ScreenUpdating = True
End Sub

'=====================================================================
' LAB 16 - User-defined functions (use in cells like normal formulas)
'   =FinYear(G2)  =FYQuarter(G2)  =RupeesInWords(K2)
'=====================================================================
Public Function FinYear(d As Date) As String
    Dim y As Integer
    If Month(d) >= 4 Then y = Year(d) Else y = Year(d) - 1
    FinYear = "FY" & y & "-" & Right(CStr(y + 1), 2)
End Function

Public Function FYQuarter(d As Date) As String
    FYQuarter = "Q" & (((Month(d) + 8) Mod 12) \ 3 + 1)
End Function

Public Function RupeesInWords(ByVal amount As Double) As String
    ' 123456.75 -> Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Seventy Five Paise Only
    Dim rupees As Double, paise As Long, txt As String
    If amount < 0 Then RupeesInWords = "Minus " & RupeesInWords(-amount): Exit Function
    rupees = Int(amount)
    paise = Round((amount - rupees) * 100, 0)
    If paise = 100 Then rupees = rupees + 1: paise = 0
    If rupees = 0 Then txt = "Zero" Else txt = IndianWords(rupees)
    txt = "Rupees " & txt
    If paise > 0 Then txt = txt & " and " & TwoDigitWords(paise) & " Paise"
    RupeesInWords = txt & " Only"
End Function

Private Function IndianWords(ByVal n As Double) As String
    Dim crore As Double, lakh As Long, thousand As Long, hundred As Long, rest As Long, s As String
    crore = Int(n / 10000000): n = n - crore * 10000000
    lakh = Int(n / 100000): n = n - lakh * 100000
    thousand = Int(n / 1000): n = n - thousand * 1000
    hundred = Int(n / 100): rest = n - hundred * 100
    If crore > 0 Then s = s & IndianWords(crore) & " Crore "
    If lakh > 0 Then s = s & TwoDigitWords(lakh) & " Lakh "
    If thousand > 0 Then s = s & TwoDigitWords(thousand) & " Thousand "
    If hundred > 0 Then s = s & TwoDigitWords(hundred) & " Hundred "
    If rest > 0 Then s = s & TwoDigitWords(rest)
    IndianWords = Trim(s)
End Function

Private Function TwoDigitWords(ByVal n As Long) As String
    Dim ones As Variant, tens As Variant
    ones = Array("", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", _
                 "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen")
    tens = Array("", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety")
    If n < 20 Then
        TwoDigitWords = ones(n)
    Else
        TwoDigitWords = Trim(tens(n \ 10) & " " & ones(n Mod 10))
    End If
End Function
