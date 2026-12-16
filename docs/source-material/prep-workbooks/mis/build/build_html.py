import json, sys, html, re
sys.path.insert(0, '/home/claude/prep/build')
from h import esc, code
from sql_tasks import T as SQLT
from py_tasks import P as PYT
from content_sql import SQL_INTRO, SQL_QA
from content_pq import PQ_INTRO, PQ_LABS, PQ_QA
from content_pbi import PBI_INTRO, PBI_QA
from content_rest import PY_INTRO, PY_QA, SENIOR_INTRO, SENIOR_QA, STUDY_PLAN, QUIZ

sqlres = json.load(open('/home/claude/prep/build/sql_results.json'))
pyres = json.load(open('/home/claude/prep/build/py_results.json'))

def lvl_chip(l):
    return f'<span class="chip c-{l.lower()}">{l}</span>'

def result_table(sets):
    out = []
    for s in sets:
        head = ''.join(f'<th>{esc(c)}</th>' for c in s['cols'])
        rows = ''
        for r in s['rows']:
            rows += '<tr>' + ''.join(f'<td>{esc(v)}</td>' for v in r) + '</tr>'
        more = f'<p class="small">Showing {len(s["rows"])} of {s["total"]} rows.</p>' if s['total'] > len(s['rows']) else (f'<p class="small">{s["total"]} row(s).</p>' if s['total'] else '<p class="small">0 rows.</p>')
        out.append(f'<div class="scroll"><table class="t out"><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>{more}')
    return ''.join(out)

def item(id_, mod, level, title, body, kind):
    return f'''<details class="item" data-id="{id_}" data-mod="{mod}" data-level="{level}">
<summary><span class="tick" title="Mark as done"><input type="checkbox" aria-label="Mark {esc(id_)} as done"></span>{lvl_chip(level)}<span class="kind">{kind}</span><span class="qt">{title}</span></summary>
<div class="body">{body}</div></details>'''

def qa_list(mod, qas, prefix):
    return ''.join(item(f'{prefix}{i+1:02d}', mod, q['level'], q['q'], f'<div class="ans">{q["a"]}</div>', 'Q&amp;A') for i, q in enumerate(qas))

# ---------- SQL tasks
def sql_task(t):
    sets = sqlres.get(t['id'])
    body = f'''<p class="task">{esc(t["q"])}</p>
<p class="small">Try it yourself in MySQL Workbench / SSMS first, then open the solution.</p>
<details class="sol"><summary>Show solution (MySQL 8 / MariaDB — tested)</summary>
{code(t["sql"], "sql")}
<h4>Verified output on the practice database</h4>{result_table(sets) if sets else ''}
<h4>SQL Server version / note</h4>{code(t["mssql"], "sql") if chr(10) in t["mssql"] or t["mssql"].upper().startswith(("CREATE","WITH","SELECT","DATEDIFF")) else '<p>'+esc(t["mssql"])+'</p>'}
<h4>Why this matters in the interview</h4><p>{esc(t["why"])}</p></details>'''
    return item(t['id'], 'sql', t['level'], f'{t["id"]} · {esc(t["topic"])}', body, 'Practice')

def py_task(t):
    out = pyres.get(t['id']) or ''
    out = re.sub(r'^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d,\d+ ', '', out, flags=re.M)
    body = f'''<p class="task">{esc(t["q"])}</p>
<p class="small">Run in Jupyter / VS Code from the folder that holds the dataset files.</p>
<details class="sol"><summary>Show solution (pandas 3.0 — tested)</summary>
{code(t["code"], "python")}
<h4>Verified output</h4><pre class="outp">{esc(out.strip())}</pre>
<h4>Why this matters in the interview</h4><p>{esc(t["why"])}</p></details>'''
    return item(t['id'], 'py', t['level'], f'{t["id"]} · {esc(t["topic"])}', body, 'Practice')

def pq_lab(l):
    steps = ''.join(f'<li>{s}</li>' for s in l['steps'])
    body = f'''<p class="task">{l["task"]}</p>
<h4>Click path (Excel or Power BI)</h4><ol>{steps}</ol>
<details class="sol"><summary>Show full M code</summary>{code(l["m"], "powerquery")}</details>
<h4>Interview angle</h4><p>{l["why"]}</p>'''
    return item(l['id'], 'pq', 'Intermediate' if l['id'] in ('PQ2','PQ3','PQ4') else 'Advanced', f'{l["id"]} · {l["title"]}', body, 'Lab')

sql_tasks_html = ''.join(sql_task(t) for t in SQLT)
py_tasks_html = ''.join(py_task(t) for t in PYT)
pq_labs_html = ''.join(pq_lab(l) for l in PQ_LABS)

plan_html = ''.join(
    f'<div class="week"><h4>{esc(w)}</h4><ul>' + ''.join(
        f'<li><label><input type="checkbox" class="plan" data-id="plan-{wi}-{i}"> {esc(x)}</label></li>' for i, x in enumerate(items)) + '</ul></div>'
    for wi, (w, items) in enumerate(STUDY_PLAN))

quiz_json = json.dumps([dict(t=t, q=q, o=o, a=a, e=e) for (t, q, o, a, e) in QUIZ], ensure_ascii=False).replace('</', '<\\/')

counts = dict(sql=len(SQLT)+len(SQL_QA), pq=len(PQ_LABS)+len(PQ_QA), pbi=len(PBI_QA), py=len(PYT)+len(PY_QA), sr=len(SENIOR_QA))

schema = [
 ("claims", "One row per claim", "claim_id (PK), policy_id, member_id, hospital_id, claim_type, diagnosis_group, admission_date, discharge_date, received_date, closed_date (NULL = open), claim_status, claimed_amount, approved_amount, settled_amount, processed_by → employees, rejection_reason"),
 ("policies", "One row per policy year", "policy_id (PK), insurer_id, corporate_name, policy_type, lives_covered, sum_insured, premium_amount, start_date, end_date"),
 ("insurers", "6 insurers: 4 PSU, 2 private", "insurer_id, insurer_name, insurer_type ('PSU' / 'Private')"),
 ("hospitals", "30 hospitals, 7 cities", "hospital_id, hospital_name, city, state, network_flag (Y/N), hospital_tier"),
 ("employees", "Head → 2 Team Leads → 9 processors", "emp_id, emp_name, designation, manager_id (self reference), join_date"),
 ("claim_payments", "Bank payments; 25 duplicate uploads on purpose", "payment_id, claim_id, payment_date, amount, utr_no, payment_mode"),
]
schema_html = ''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>' for a, b, c in schema)

def wrapt(x): return x.replace('<table class="t">','<div class="scroll"><table class="t">').replace('</table>','</table></div>')
SQL_INTRO, PQ_INTRO, PBI_INTRO, PY_INTRO, SENIOR_INTRO = map(wrapt, (SQL_INTRO, PQ_INTRO, PBI_INTRO, PY_INTRO, SENIOR_INTRO))
page = open('/home/claude/prep/build/template.html').read()
for k, v in dict(SQL_INTRO=SQL_INTRO, SQL_TASKS=sql_tasks_html, SQL_QA=qa_list('sql', SQL_QA, 'SQ'),
                 PQ_INTRO=PQ_INTRO, PQ_LABS=pq_labs_html, PQ_QA=qa_list('pq', PQ_QA, 'PQQ'),
                 PBI_INTRO=PBI_INTRO, PBI_QA=qa_list('pbi', PBI_QA, 'BIQ'),
                 PY_INTRO=PY_INTRO, PY_TASKS=py_tasks_html, PY_QA=qa_list('py', PY_QA, 'PYQ'),
                 SENIOR_INTRO=SENIOR_INTRO, SENIOR_QA=qa_list('sr', SENIOR_QA, 'SR'),
                 PLAN=plan_html, QUIZ_JSON=quiz_json, SCHEMA=schema_html,
                 N_SQL=str(counts['sql']), N_PQ=str(counts['pq']), N_PBI=str(counts['pbi']), N_PY=str(counts['py']), N_SR=str(counts['sr']),
                 N_QUIZ=str(len(QUIZ)), N_TOTAL=str(sum(counts.values()))).items():
    page = page.replace('{{' + k + '}}', v)
assert not re.findall(r'\{\{[A-Z_]+\}\}', page), re.findall(r'\{\{[A-Z_]+\}\}', page)
open('/home/claude/prep/MIS_Interview_Prep.html', 'w').write(page)
print('written', len(page)//1024, 'KB', counts, sum(counts.values()))
