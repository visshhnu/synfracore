// MIS — "Python practice tasks" (14: P01–P14).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/py_tasks.py;
// this file is now the source (the build/*.py files are history).
// Outputs come from py-results.json: the stored output of the real pandas
// 3.0.5 run (copied byte for byte). The site's CI does not re-run them (no
// pandas job, Phase 0 decision); several match CI-checked SQL tasks (see each task).
import type { PrepSection } from "../types";
import { pyOutput, pyRunVerified, pandas3 } from "./sources";

export const pythonTasks: PrepSection = {
  slug: "python-tasks",
  title: "Python practice tasks",
  intro: "14 tasks with pandas 3 on the practice CSVs: cleaning, merges, pivots, window functions, reconciliation, Excel output and a daily automation script.",
  countLabel: "14 tasks",
  items: [
    {
      id: "p01",
      type: "task",
      level: "Basic",
      tags: ["python", "pandas", "practice"],
      title: "Load and inspect data",
      task: "Load claims.csv with proper date types. Check shape, data types and missing values.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd

claims = pd.read_csv("claims.csv",
                     parse_dates=["admission_date", "discharge_date",
                                  "received_date", "closed_date"])
print(claims.shape)
print(claims.dtypes.head(8))
print(claims.isna().sum()[lambda s: s > 0])`,
        },
      ],
      output: pyOutput("P01"),
      whyItMatters: "parse_dates converts text to datetime at load time. In pandas 3.x, text columns show dtype 'str' (the new default string type) instead of 'object'. Missing closed_date = open claims; missing rejection_reason = not rejected. Explain WHY values are missing — interviewers check that you understand the data, not just the code.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p02",
      type: "task",
      level: "Intermediate",
      tags: ["python", "pandas", "practice"],
      title: "Clean a messy daily dump (real-life)",
      task: "Clean PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx: skip the title rows, drop blank and Grand Total rows, trim text, fix status case, parse mixed date formats, convert '₹1,23,000' text to numbers, remove duplicate rows and extract emp_id from 'EMP004'.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd

raw = pd.read_excel("PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx", skiprows=3)
print("raw rows:", len(raw))

df = raw.dropna(how="all")                                   # blank rows
df = df[~df["Claim No"].astype(str).str.startswith("Grand Total")]  # total row
df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

for c in ["hospital", "claim_type", "status"]:
    df[c] = df[c].str.strip()
df["status"] = df["status"].str.title()                      # 'SETTLED' -> 'Settled'
df["claim_type"] = df["claim_type"].str.title()

# Dates arrive in 4 formats. Parse each format EXPLICITLY (safer than guessing):
txt = df["recd_date"].astype(str).str.strip()
parsed = pd.to_datetime(txt, format="ISO8601", errors="coerce")           # 2026-10-05 / 2026-10-05 00:00:00
for fmt in ["%d-%m-%Y", "%d/%m/%Y", "%d-%b-%Y"]:                          # 05-10-2026, 05/10/2026, 05-Oct-2026
    parsed = parsed.fillna(pd.to_datetime(txt, format=fmt, errors="coerce"))
assert parsed.notna().all(), "Unparsed dates found - check source"
df["recd_date"] = parsed

for c in ["claimed_amt", "settled_amt"]:
    df[c] = (df[c].astype(str)
                  .str.replace(r"[₹,\\s]", "", regex=True)
                  .replace({"-": "0", "": "0", "nan": "0"})
                  .astype(float))

df["emp_id"] = df["processor"].str.extract(r"(\\d+)", expand=False).astype(int)
before = len(df)
df = df.drop_duplicates()
print("duplicates removed:", before - len(df), "| clean rows:", len(df))
print(df["status"].value_counts().to_dict())
print("date range:", df.recd_date.min().date(), "to", df.recd_date.max().date())
print(df[["claim_no", "recd_date", "claimed_amt", "emp_id"]].head(3).to_string(index=False))`,
        },
      ],
      output: pyOutput("P02"),
      whyItMatters: "This is the daily reality of MIS: title rows, totals, mixed date formats, currency text. REAL TRAP (run by the SynfraCore team on pandas 3.0.5, 2026-12-19): pd.to_datetime(..., format='mixed', dayfirst=True) turns the ISO date 2026-10-01 into 10-Jan-2026 — silently. Parse each known format explicitly with errors='coerce', fill the gaps, then assert nothing is left unparsed. Always check min/max dates after parsing, and drop the total row BEFORE summing, or you double the total.",
      sources: [pandas3],
      verification: pyRunVerified("The format='mixed', dayfirst=True trap in the note below was run by the SynfraCore team on pandas 3.0.5 (2026-12-19): 2026-10-01 came back as 2026-01-10."),
    },
    {
      id: "p03",
      type: "task",
      level: "Intermediate",
      tags: ["python", "pandas", "practice"],
      title: "Merge + FY / quarter / half columns",
      task: "Join claims → policies → insurers and add Financial Year, FY quarter and half-year columns (vectorised, no loops).",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd, numpy as np

claims   = pd.read_csv("claims.csv", parse_dates=["received_date", "closed_date"])
policies = pd.read_csv("policies.csv")
insurers = pd.read_csv("insurers.csv")

df = (claims.merge(policies[["policy_id", "insurer_id"]], on="policy_id", how="left", validate="many_to_one")
            .merge(insurers, on="insurer_id", how="left", validate="many_to_one"))

d = df["received_date"]
start_year = np.where(d.dt.month >= 4, d.dt.year, d.dt.year - 1)
df["fin_year"]   = "FY" + pd.Series(start_year).astype(str) + "-" + pd.Series(start_year + 1).astype(str).str[-2:]
df["fy_quarter"] = "Q" + (((d.dt.month + 8) % 12) // 3 + 1).astype(str)
df["fy_half"]    = np.where(d.dt.month.between(4, 9), "H1", "H2")

# Built-in alternative: fiscal periods ending in March
df["fy_period"] = d.dt.to_period("Q-MAR")          # e.g. 2026Q1 = Apr-Jun 2025 (labelled by FY END year)

print(len(claims), len(df))                         # same count = no fan-out
print(df[["claim_id", "received_date", "fin_year", "fy_quarter", "fy_half", "fy_period"]].head(3).to_string(index=False))`,
        },
      ],
      output: pyOutput("P03"),
      whyItMatters: "validate='many_to_one' makes pandas raise an error if the lookup table has duplicate keys — that protects you from silent row duplication (the same fan-out problem as SQL). Compare row counts before and after every merge. Note Q-MAR periods are labelled by the year the FY ENDS (2026Q1 = Apr–Jun 2025), which confuses people — know it.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p04",
      type: "task",
      level: "Intermediate",
      tags: ["python", "pandas", "practice"],
      title: "groupby + named aggregation (matches SQL S08)",
      task: "FY-wise PSU vs Private summary: claims, claimed and settled in ₹ lakh, settlement ratio and rejection ratio.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd, numpy as np

c = pd.read_csv("claims.csv", parse_dates=["received_date"])
c = c.merge(pd.read_csv("policies.csv")[["policy_id", "insurer_id"]], on="policy_id") \\
     .merge(pd.read_csv("insurers.csv"), on="insurer_id")
y = np.where(c.received_date.dt.month >= 4, c.received_date.dt.year, c.received_date.dt.year - 1)
c["fin_year"] = [f"FY{a}-{str(a+1)[-2:]}" for a in y]
c["is_settled"]  = c.claim_status.eq("Settled")
c["is_rejected"] = c.claim_status.eq("Rejected")

s = (c.groupby(["fin_year", "insurer_type"])
      .agg(claims=("claim_id", "count"),
           claimed_lakh=("claimed_amount", lambda x: x.sum() / 1e5),
           settled_lakh=("settled_amount", lambda x: x.sum() / 1e5),
           settled=("is_settled", "sum"),
           rejected=("is_rejected", "sum"))
      .reset_index())
closed = s.settled + s.rejected
s["settlement_ratio"] = (100 * s.settled / closed).round(1)
s["rejection_ratio"]  = (100 * s.rejected / closed).round(1)
print(s.drop(columns=["settled", "rejected"]).round(2).to_string(index=False))`,
        },
      ],
      output: pyOutput("P04"),
      whyItMatters: "Named aggregation (new_col=(column, function)) gives clean column names in one step. These numbers are identical to SQL task S08 — always cross-check a new Python/Power BI report against an existing trusted source before you release it.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p05",
      type: "task",
      level: "Intermediate",
      tags: ["python", "pandas", "practice"],
      title: "pivot_table (matches SQL S09)",
      task: "PSU monthly status matrix for FY 2026-27 (rows = month, columns = status) with a total column.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd

c = pd.read_csv("claims.csv", parse_dates=["received_date"])
c = c.merge(pd.read_csv("policies.csv")[["policy_id", "insurer_id"]], on="policy_id") \\
     .merge(pd.read_csv("insurers.csv"), on="insurer_id")
psu = c[(c.insurer_type == "PSU") & (c.received_date >= "2026-04-01")].copy()
psu["month"] = psu.received_date.dt.strftime("%Y-%m")

pv = psu.pivot_table(index="month", columns="claim_status", values="claim_id",
                     aggfunc="count", fill_value=0, margins=True, margins_name="Total")
pv = pv[["Settled", "Rejected", "Pending", "Query Raised", "Total"]]
print(pv.to_string())`,
        },
      ],
      output: pyOutput("P05"),
      whyItMatters: "margins=True adds the Total row and column (like Excel's Grand Total). fill_value=0 replaces empty cells. pivot_table aggregates; pivot only reshapes and fails on duplicates — a common interview question.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p06",
      type: "task",
      level: "Intermediate",
      tags: ["python", "pandas", "practice"],
      title: "TAT & SLA with np.select (matches SQL S07)",
      task: "For FY 2025-26 closed claims calculate TAT days and SLA met flag (Cashless ≤ 10, Reimbursement ≤ 21). Summarise by claim type.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd, numpy as np

c = pd.read_csv("claims.csv", parse_dates=["received_date", "closed_date"])
c = c[c.closed_date.notna() & c.received_date.between("2025-04-01", "2026-03-31")].copy()
c["tat_days"] = (c.closed_date - c.received_date).dt.days

c["sla_met"] = np.select(
    [c.claim_type.eq("Cashless"), c.claim_type.eq("Reimbursement")],
    [c.tat_days.le(10),           c.tat_days.le(21)],
    default=False)

out = c.groupby("claim_type").agg(closed_claims=("claim_id", "count"),
                                  avg_tat_days=("tat_days", "mean"),
                                  median_tat=("tat_days", "median"),
                                  max_tat_days=("tat_days", "max"),
                                  sla_pct=("sla_met", "mean"))
out["sla_pct"] = (out.sla_pct * 100).round(1)
print(out.round(1).to_string())`,
        },
      ],
      output: pyOutput("P06"),
      whyItMatters: "np.select = vectorised multi-condition CASE WHEN. Mean of a True/False column = % True. Median is one word in pandas but awkward in MySQL — a good point for 'when would you use Python instead of SQL?'.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p07",
      type: "task",
      level: "Intermediate",
      tags: ["python", "pandas", "practice"],
      title: "Ageing buckets with pd.cut (matches SQL S12)",
      task: "Open claims ageing as on 30-Nov-2026 in buckets 0-7, 8-15, 16-30, 31+ by claim type.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd

c = pd.read_csv("claims.csv", parse_dates=["received_date"])
as_on = pd.Timestamp("2026-11-30")
o = c[c.claim_status.isin(["Pending", "Query Raised"])].copy()
o["age"] = (as_on - o.received_date).dt.days
o["bucket"] = pd.cut(o.age, bins=[-1, 7, 15, 30, float("inf")],
                     labels=["0-7 d", "8-15 d", "16-30 d", "31+ d"])
print(pd.crosstab(o.claim_type, o.bucket, margins=True, margins_name="Total").to_string())`,
        },
      ],
      output: pyOutput("P07"),
      whyItMatters: "pd.cut bins are right-inclusive: (-1,7] includes 7. crosstab is a quick count pivot. Same numbers as SQL S12.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p08",
      type: "task",
      level: "Advanced",
      tags: ["python", "pandas", "practice"],
      title: "Window functions in pandas (MoM, YTD, moving avg, rank)",
      task: "FY 2025-26 monthly settled amount with MoM %, YTD running total and 3-month moving average; plus top-3 processors per month (Sep–Nov 2026).",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd

c = pd.read_csv("claims.csv", parse_dates=["closed_date"])
s = c[(c.claim_status == "Settled") & c.closed_date.between("2025-04-01", "2026-03-31")]
m = (s.groupby(s.closed_date.dt.to_period("M"))["settled_amount"].sum() / 1e5).to_frame("settled_lakh")
m["mom_pct"]   = (m.settled_lakh.pct_change() * 100).round(1)     # LAG
m["ytd_lakh"]  = m.settled_lakh.cumsum()                           # running total
m["mov_avg_3m"] = m.settled_lakh.rolling(3, min_periods=1).mean()  # moving average
print(m.round(2).head(4).to_string())

r = c[c.closed_date.between("2026-09-01", "2026-11-30")]
t = r.groupby([r.closed_date.dt.to_period("M"), "processed_by"]).size().rename("closed").reset_index()
t["rnk"] = t.groupby("closed_date")["closed"].rank(method="dense", ascending=False).astype(int)  # DENSE_RANK
print(t[t.rnk <= 3].sort_values(["closed_date", "rnk"]).head(4).to_string(index=False))`,
        },
      ],
      output: pyOutput("P08"),
      whyItMatters: "SQL → pandas map: LAG = shift(), MoM = pct_change(), running total = cumsum(), moving average = rolling(n), DENSE_RANK = rank(method='dense'), PARTITION BY = groupby(...)[col].transform/rank. Numbers match SQL S15/S16/S14.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p09",
      type: "task",
      level: "Advanced",
      tags: ["python", "pandas", "practice"],
      title: "Duplicates + reconciliation with indicator",
      task: "Find duplicate bank uploads in claim_payments, then reconcile settled claims vs de-duplicated payments.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd

pay = pd.read_csv("claim_payments.csv")
claims = pd.read_csv("claims.csv")
dup_mask = pay.duplicated(subset=["claim_id", "utr_no", "amount"], keep="first")
print("duplicate rows:", dup_mask.sum())
clean = pay[~dup_mask]

paid = clean.groupby("claim_id", as_index=False)["amount"].sum()
rec = claims[claims.claim_status == "Settled"].merge(paid, on="claim_id", how="outer", indicator=True)
rec["result"] = "Matched"
rec.loc[rec._merge == "left_only",  "result"] = "Settled but not paid"
rec.loc[rec._merge == "right_only", "result"] = "Paid but not settled"
rec.loc[(rec._merge == "both") & (rec.settled_amount.round(2) != rec.amount.round(2)), "result"] = "Amount mismatch"
print(rec.result.value_counts().to_string())`,
        },
      ],
      output: pyOutput("P09"),
      whyItMatters: "indicator=True adds a _merge column (left_only / right_only / both) — the fastest way to build a reconciliation. Always round money before comparing floats (or use Decimal / integer paise).",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p10",
      type: "task",
      level: "Intermediate",
      tags: ["python", "pandas", "practice"],
      title: "Combine all files in a folder",
      task: "Read every monthly CSV in PQ_Monthly_Files, add the source file name, and stack them into one table.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd
from pathlib import Path

files = sorted(Path("PQ_Monthly_Files").glob("claims_*.csv"))
frames = [pd.read_csv(f, parse_dates=["received_date"]).assign(source_file=f.name) for f in files]
allm = pd.concat(frames, ignore_index=True)
print([f.name for f in files])
print(allm.groupby("source_file").size().to_string())
print("total rows:", len(allm))`,
        },
      ],
      output: pyOutput("P10"),
      whyItMatters: "Same job as Power Query 'Combine from folder'. Build a list and concat ONCE — never concat inside a loop (slow, and DataFrame.append was removed in pandas 2.0).",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p11",
      type: "task",
      level: "Advanced",
      tags: ["python", "pandas", "practice"],
      title: "Formatted multi-sheet Excel output",
      task: "Write a management-ready Excel file: Summary sheet + Data sheet, bold header, Indian number format, frozen header row, column widths, autofilter.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd

c = pd.read_csv("claims.csv", parse_dates=["received_date"])
summary = (c.groupby("claim_status")
             .agg(claims=("claim_id", "count"), claimed=("claimed_amount", "sum"))
             .reset_index())

with pd.ExcelWriter("Daily_MIS_Output.xlsx", engine="xlsxwriter") as xw:
    summary.to_excel(xw, sheet_name="Summary", index=False)
    c.head(500).to_excel(xw, sheet_name="Data", index=False)
    wb = xw.book
    hdr = wb.add_format({"bold": True, "bg_color": "#1F3864", "font_color": "white", "border": 1})
    inr = wb.add_format({"num_format": "[>=10000000]##\\\\,##\\\\,##\\\\,##0;[>=100000]##\\\\,##\\\\,##0;##,##0"})
    for name, df in [("Summary", summary), ("Data", c.head(500))]:
        ws = xw.sheets[name]
        for i, col in enumerate(df.columns):
            ws.write(0, i, col, hdr)
            ws.set_column(i, i, max(12, len(col) + 2))
        ws.freeze_panes(1, 0)
        ws.autofilter(0, 0, len(df), len(df.columns) - 1)
    xw.sheets["Summary"].set_column("C:C", 16, inr)
print("written Daily_MIS_Output.xlsx")`,
        },
      ],
      output: pyOutput("P11"),
      whyItMatters: "The custom number format shows amounts in Indian grouping (1,23,45,678). Formatting is applied by xlsxwriter after to_excel. Freeze panes + autofilter are small touches managers notice.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p12",
      type: "task",
      level: "Advanced",
      tags: ["python", "pandas", "practice"],
      title: "End-to-end daily MIS automation script",
      task: "Write a production-style script: parameter = report date; reads data; builds Received/Closed/Open/Ageing/SLA tables; writes dated Excel; logs every step; fails loudly on bad input.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import logging, sys
from pathlib import Path
import pandas as pd

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("daily_mis")

DATA_DIR = Path(".")
OUT_DIR  = Path("output"); OUT_DIR.mkdir(exist_ok=True)
SLA = {"Cashless": 10, "Reimbursement": 21}

def load(report_date):
    c = pd.read_csv(DATA_DIR / "claims.csv", parse_dates=["received_date", "closed_date"])
    required = {"claim_id", "claim_type", "received_date", "closed_date", "claim_status"}
    missing = required - set(c.columns)
    if missing:
        raise ValueError(f"Input file missing columns: {missing}")
    if c.claim_id.duplicated().any():
        raise ValueError("Duplicate claim_id found - stop and check source")
    return c[c.received_date <= report_date]          # point-in-time: ignore future data

def build(c, d):
    open_mask = c.closed_date.isna() | (c.closed_date > d)
    snap = pd.DataFrame({
        "metric": ["Received today", "Closed today", "Open as on date"],
        "value":  [(c.received_date == d).sum(), (c.closed_date == d).sum(), open_mask.sum()]})
    o = c[open_mask].assign(age=lambda x: (d - x.received_date).dt.days)
    ageing = pd.crosstab(o.claim_type,
                         pd.cut(o.age, [-1, 7, 15, 30, 1e9], labels=["0-7", "8-15", "16-30", "31+"]))
    closed = c[c.closed_date.between(d - pd.Timedelta(days=29), d)].copy()
    closed["tat"] = (closed.closed_date - closed.received_date).dt.days
    closed["sla_met"] = closed.tat <= closed.claim_type.map(SLA)
    sla = closed.groupby("claim_type").agg(closed=("claim_id", "count"),
                                           avg_tat=("tat", "mean"), sla_pct=("sla_met", "mean"))
    sla["sla_pct"] = (sla.sla_pct * 100).round(1)
    return snap, ageing, sla.round(1)

def main(report_date="2026-11-27"):
    d = pd.Timestamp(report_date)
    log.info("Report date %s", d.date())
    c = load(d); log.info("Loaded %d claims", len(c))
    snap, ageing, sla = build(c, d)
    out = OUT_DIR / f"Daily_MIS_{d:%Y%m%d}.xlsx"
    with pd.ExcelWriter(out) as xw:
        snap.to_excel(xw, sheet_name="Snapshot", index=False)
        ageing.to_excel(xw, sheet_name="Open_Ageing")
        sla.to_excel(xw, sheet_name="SLA_Last30Days")
    log.info("Saved %s", out)
    print(snap.to_string(index=False)); print(sla.to_string())

if __name__ == "__main__":
    main(*sys.argv[1:])`,
        },
      ],
      output: pyOutput("P12"),
      whyItMatters: "What makes it 'senior': parameterised date (re-run any past day), point-in-time logic (open as on date, same as SQL S25 = 92), input validation that stops on bad data, logging, dated output file, functions you can test. Schedule it with Windows Task Scheduler (python.exe daily_mis.py) and email the file via Outlook (win32com) or SMTP.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p13",
      type: "task",
      level: "Advanced",
      tags: ["python", "pandas", "practice"],
      title: "Read from SQL database with parameters",
      task: "Pull data from the MySQL database into pandas with SQLAlchemy using a safe parameter.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd
from sqlalchemy import create_engine, text

# MySQL (pip install pymysql)
engine = create_engine("mysql+pymysql://root:root@localhost/mis_practice")
# SQL Server (pip install pyodbc):
# engine = create_engine("mssql+pyodbc://@MYSERVER/mis_practice?driver=ODBC+Driver+18+for+SQL+Server&trusted_connection=yes&TrustServerCertificate=yes")

sql = text("""
    SELECT claim_type, COUNT(*) AS claims, SUM(settled_amount) AS settled
    FROM claims
    WHERE received_date >= :start AND received_date < :end
    GROUP BY claim_type
""")
df = pd.read_sql(sql, engine, params={"start": "2026-10-01", "end": "2026-11-01"})
print(df.to_string(index=False))`,
        },
      ],
      output: pyOutput("P13"),
      whyItMatters: "Never build SQL with f-strings from user input (SQL injection). Use bound parameters. Push filtering and aggregation to the database; bring only the result into pandas. Keep passwords in environment variables or a config file, not in code.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
    {
      id: "p14",
      type: "task",
      level: "Advanced",
      tags: ["python", "pandas", "practice"],
      title: "pandas 3.0 changes: Copy-on-Write & str dtype",
      task: "Show why chained assignment no longer changes data in pandas 3, and the correct way.",
      tryIn: "Run it in Jupyter or VS Code from the folder that holds the practice files.",
      solution: [
        {
          label: "pandas 3.0 (tested)",
          lang: "python",
          code: `import pandas as pd
print("pandas", pd.__version__)

df = pd.DataFrame({"status": ["pending", "settled"], "amt": [100, 200]})
print(df["status"].dtype)                  # str  (pandas 3 default string dtype)

df[df.amt > 150]["amt"] = 0                 # chained assignment: modifies a temporary copy
print(df.amt.tolist())                      # unchanged -> [100, 200]

df.loc[df.amt > 150, "amt"] = 0             # correct: one .loc call
print(df.amt.tolist())                      # [100, 0]`,
        },
      ],
      output: pyOutput("P14"),
      whyItMatters: "pandas 3.0 (Jan 2026) made Copy-on-Write the only mode: any subset behaves like a copy, so chained assignment never updates the original and SettingWithCopyWarning is gone. Strings now default to the 'str' dtype. Interviewers ask this to check whether your knowledge is current.",
      sources: [pandas3],
      verification: pyRunVerified(),
    },
  ],
};
