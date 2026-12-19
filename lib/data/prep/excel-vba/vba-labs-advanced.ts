// Excel & VBA — "VBA labs 9–16".
// Converted once on 2026-12-19 from docs/source-material/prep-workbooks/excel-vba/build/content_vba.py (LABS, USERFORM (Lab 12), EVENTS (Lab 14));
// this file is now the source. The build/*.py files are history: they read
// hard-coded /home/claude/vba paths and this site never runs them.
import type { PrepSection } from "../types";
import { needsCheck, V, vbaReviewed, VBA_DATA } from "./sources";

export const vbaLabsAdvanced: PrepSection = {
  slug: "vba-labs-advanced",
  title: "VBA labs 9–16",
  intro: "Labs 9–16: Outlook emails, a dated PDF, the one-click Daily MIS, a UserForm, a Dictionary summary, events, speed settings and your own Excel functions (UDFs).",
  countLabel: "8 labs",
  items: [
    {
      id: "l09",
      type: "task",
      level: "Advanced",
      tags: ["vba", "lab"],
      title: "Email each insurer its file via Outlook",
      task: "Create one Outlook mail per file from Lab 6, with To/CC from the Email_List sheet, an Indian-style message and the attachment.",
      tryIn: "**How to run:** Needs the Outlook desktop app signed in. Run Lab 6 first, then EmailInsurerFiles. Mails open with .Display — check, then change to .Send.",
      solution: [{ label: "VBA (EmailInsurerFiles)", lang: "vba", code: `Sub EmailInsurerFiles()
    Dim olApp As Object, olMail As Object, folder As String, f As String
    Dim insurer As String, toList As Variant, ccList As Variant, n As Long
    Dim mapWs As Worksheet

    folder = ThisWorkbook.Path & "\\Insurer_Files_" & Format(Date, "dd-mm-yyyy") & "\\"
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
End Sub` }],
      expected: "**6** draft emails open. Addresses are dummy (example.com) — put real ones in Email_List only at work.",
      whyItMatters: "Late binding (CreateObject) needs no reference and works on any Office version. Early binding (Tools → References → Microsoft Outlook Object Library) gives IntelliSense but breaks on a PC with a different version. Always test with .Display before .Send. New Outlook for Windows (the web-based app) does not support VBA automation — it needs classic Outlook.",
      sources: [],
      volatile: V,
      verification: needsCheck("VBA reviewed line by line, not executed in Excel (it runs only in desktop Excel on Windows or Mac). The line that new Outlook for Windows does not support VBA automation is not yet checked against a current Microsoft source."),
    },
    {
      id: "l10",
      type: "task",
      level: "Intermediate",
      tags: ["vba", "lab"],
      title: "Save the PSU summary as a dated PDF",
      task: "One page, landscape, footer with print date — ready for the PSU officer.",
      tryIn: "**How to run:** Run Lab 8 first, then ExportPSUtoPDF.",
      solution: [{ label: "VBA (ExportPSUtoPDF)", lang: "vba", code: `Sub ExportPSUtoPDF()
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
    pdfPath = ThisWorkbook.Path & "\\PSU_Summary_" & Format(Date, "dd-mm-yyyy") & ".pdf"
    ws.ExportAsFixedFormat Type:=xlTypePDF, Filename:=pdfPath, Quality:=xlQualityStandard, _
                           OpenAfterPublish:=Not gSilent
    If Not gSilent Then MsgBox "PDF saved: " & pdfPath, vbInformation, "Lab 10"
End Sub` }],
      expected: "PSU_Summary_dd-mm-yyyy.pdf saved next to the workbook and opened.",
      whyItMatters: "ExportAsFixedFormat works for a sheet, a range or the whole workbook. FitToPagesWide = 1 with Zoom = False fits the width on one page.",
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "l11",
      type: "task",
      level: "Advanced",
      tags: ["vba", "lab"],
      title: "One-click Daily MIS with a button",
      task: "One macro that runs Labs 1, 4, 8 and 10 in order, writes the run time and user on the Control sheet, and reports which step failed if something goes wrong.",
      tryIn: "**How to run:** Control sheet → Developer → Insert → Button (Form Control) → draw it → assign RunDailyMIS → rename the button \"Run Daily MIS\". Click it.",
      solution: [{ label: "VBA (RunDailyMIS)", lang: "vba", code: `Sub RunDailyMIS()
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
End Sub` }],
      expected: "\"Daily MIS completed in x seconds\"; Control!B3 = date and time, B4 = Windows user name.",
      whyItMatters: "This is how you describe automation in interviews: \"one click replaced 2 hours of daily work\". Professional touches: the step name in the error message, speed settings switched off at the start and ALWAYS restored (Resume CleanUp), no pop-ups from inner macros (gSilent), and an audit trail of who ran it and when.",
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "l12",
      type: "task",
      level: "Advanced",
      tags: ["vba", "lab"],
      title: "Data-entry form (UserForm)",
      task: "A small form to add claims into Entry_Log, with drop-downs, checks for blanks, number and duplicate claim no, and the date in dd-mm-yyyy.",
      stepsLabel: "Steps",
      steps: ["Import `All_VBA_Macros.bas` first — the form uses ParseDumpDate from Lab 3.","Alt+F11 → Insert → **UserForm**. In Properties (F4) set (Name) = **frmClaimEntry**, Caption = Claim Entry.","From the Toolbox add: 5 Labels; TextBox **txtClaimNo**; ComboBox **cboInsurer**; ComboBox **cboType**; TextBox **txtDate**; TextBox **txtAmount**; CommandButtons **cmdSave** (Caption Save) and **cmdClose** (Caption Close).","Double-click the form → delete what's there → paste the code below.","Run the macro ShowEntryForm (already in the module) or add a button for it."],
      solution: [{ label: "UserForm code (frmClaimEntry)", lang: "vba", code: `Private Sub UserForm_Initialize()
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
End Sub` }],
      expected: "Each Save adds a row to Entry_Log. A duplicate claim no, an empty field, a wrong date or text in the amount is refused with a message.",
      whyItMatters: "UserForm questions: Initialize event (fill lists before the form shows), Show vs Show vbModeless, Unload Me vs Hide (Unload clears values, Hide keeps them), validation before writing, ListIndex = -1 means nothing selected. Put shared logic (ParseDumpDate) in a module so the form and other macros reuse it.",
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "l13",
      type: "task",
      level: "Advanced",
      tags: ["vba", "lab"],
      title: "Processor summary using Dictionary (no formulas)",
      task: "Claims, settled amount and SLA breaches per processor in one pass over the data — the VBA version of a pivot / SUMIFS.",
      tryIn: "**How to run:** Run ProcessorSummary (it runs Lab 4b first if needed).",
      solution: [{ label: "VBA (ProcessorSummary)", lang: "vba", code: `Sub ProcessorSummary()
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
    out.Range("C2:C" & r - 1).NumberFormat = "[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0"
    out.Range("E2:E" & r - 1).NumberFormat = "0.0%"
    out.Rows(1).Font.Bold = True
    out.Cells.EntireColumn.AutoFit
    MsgBox dCount.Count & " processors summarised.", vbInformation, "Lab 13"
End Sub` }],
      expected: "Top 3 by claims: Kiran T. **160** (31 breaches), Lakshmi G. **156** (23), Divya B. **156** (21).",
      whyItMatters: "Scripting.Dictionary = key → value store, like a lookup table in memory. dict(key) = dict(key) + 1 counts without checking first (a missing key starts as Empty = 0). For lakhs of rows this is far faster than COUNTIF in a loop.",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
    {
      id: "l14",
      type: "task",
      level: "Advanced",
      tags: ["vba", "lab"],
      title: "Automatic macros: events (timestamp + workbook open)",
      task: "When a Claim No is typed in Entry_Log column A, automatically stamp Entered On (G) and Entered By (H). When the workbook opens, go to the Control sheet.",
      stepsLabel: "Steps",
      steps: ["Alt+F11 → in Project Explorer double-click the sheet **Entry_Log** → paste the first block (this is a SHEET module, not a normal module).","Double-click **ThisWorkbook** → paste the second block.","Type a claim no in Entry_Log A2 → G2 and H2 fill automatically. Save, close and reopen → you land on Control."],
      solution: [{ label: "Event code (sheet module + ThisWorkbook)", lang: "vba", code: `' ---- In the Entry_Log SHEET module ----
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
End Sub` }],
      expected: "G and H fill by themselves; the workbook always opens on Control.",
      whyItMatters: "Events run automatically: Worksheet_Change, Worksheet_SelectionChange, Workbook_Open, Workbook_BeforeSave, Workbook_BeforeClose. Without EnableEvents = False, writing to G inside Worksheet_Change triggers the event again (endless loop). If the code stops before EnableEvents = True, ALL events stay off until Excel restarts — that's why the error handler jumps to Done. Me = the sheet that owns the code.",
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "l15",
      type: "task",
      level: "Advanced",
      tags: ["vba", "lab"],
      title: "Speed settings every long macro should use",
      task: "Know the four switches that make macros fast, and why they must be restored.",
      tryIn: "**How to run:** Call SpeedOn at the start and SpeedOff at the end (also in the error handler).",
      solution: [{ label: "VBA (SpeedOn, SpeedOff)", lang: "vba", code: `Public Sub SpeedOn()
    Application.ScreenUpdating = False
    Application.EnableEvents = False
    Application.Calculation = xlCalculationManual
End Sub

Public Sub SpeedOff()
    Application.Calculation = xlCalculationAutomatic
    Application.EnableEvents = True
    Application.ScreenUpdating = True
End Sub` }],
      expected: "Nothing to see on its own: SpeedOn and SpeedOff are helpers that the other labs call. After any macro, check Formulas → Calculation Options is back on Automatic.",
      whyItMatters: "Top speed rules: (1) avoid Select/Activate, (2) read/write arrays instead of cells, (3) ScreenUpdating False, (4) Calculation Manual, (5) EnableEvents False when your code changes cells that have event macros, (6) use Find / AutoFilter / Dictionary instead of looping with COUNTIF/VLOOKUP. If an error stops the macro before SpeedOff, Excel stays in manual calculation — a classic real-life problem.",
      sources: [],
      verification: vbaReviewed(),
    },
    {
      id: "l16",
      type: "task",
      level: "Intermediate",
      tags: ["vba", "lab"],
      title: "Your own Excel functions (UDF): FY, quarter, Rupees in words",
      task: "Create functions you can type in cells: =FinYear(G2), =FYQuarter(G2), =RupeesInWords(K2).",
      tryIn: "**How to run:** Put the code in a normal Module (not a sheet module). In any cell type =FinYear(G2).",
      solution: [{ label: "VBA (FinYear, FYQuarter, RupeesInWords, IndianWords, TwoDigitWords)", lang: "vba", code: `Public Function FinYear(d As Date) As String
    Dim y As Integer
    If Month(d) >= 4 Then y = Year(d) Else y = Year(d) - 1
    FinYear = "FY" & y & "-" & Right(CStr(y + 1), 2)
End Function

Public Function FYQuarter(d As Date) As String
    FYQuarter = "Q" & (((Month(d) + 8) Mod 12) \\ 3 + 1)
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
        TwoDigitWords = Trim(tens(n \\ 10) & " " & ones(n Mod 10))
    End If
End Function` }],
      expected: "=FinYear(DATE(2027,2,15)) → FY2026-27 · =FYQuarter(DATE(2026,12,1)) → Q3 · =RupeesInWords(123456.75) → Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Seventy Five Paise Only · =RupeesInWords(10000000) → Rupees One Crore Only",
      whyItMatters: "A UDF is a Function (returns a value); a Sub can't be used in a cell. A UDF called from a cell can't change other cells or formats. Rupees-in-words is used in Indian invoices, payment vouchers and cheque printing — a very common practical test.",
      sources: [],
      verification: vbaReviewed(VBA_DATA),
    },
  ],
};
