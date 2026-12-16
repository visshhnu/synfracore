import sys, json, re, html
sys.path.insert(0,'/home/claude/hh'); sys.path.insert(0,'/home/claude/prep/build')
from h import esc
import content_hh as C, content_hh2 as C2, content_hh3 as C3, simple_icd_10_cm as icd
tpl=open('/home/claude/vba/build/template_vba.html').read()
a=tpl.index('<header class="top">'); b=tpl.index('<style>\n.qz{')
head=tpl[:a]; tail=tpl[b:]
head=head.replace('<title>Excel VBA Interview Prep</title>','<title>Home Health OASIS &amp; POC Prep</title>')
head=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="A practical study guide for home health coders on OASIS review, Plan of Care (CMS-485) review and ICD-10-CM sequencing, with ten fictional practice charts and answer keys, interview questions, a scored mock test and a two-week plan. It reads like a training workbook with progress tracking.">',head)
def chip(l): return f'<span class="chip c-{l.lower()}">{l}</span>'
def item(id_,mod,level,title,body,kind):
    return f'''<details class="item" data-id="{id_}" data-mod="{mod}" data-level="{level}"><summary><span class="tick" title="Mark as done"><input type="checkbox" aria-label="Mark {esc(id_)} as done"></span>{chip(level)}<span class="kind">{kind}</span><span class="qt">{title}</span></summary><div class="body">{body}</div></details>'''
def case(k):
    rows=''.join(f'<tr><td>{esc(s)}</td><td><b>{esc(c)}</b></td><td>{esc(icd.get_description(c)) if c!="—" else ""}</td><td>{esc(w)}</td></tr>' for s,c,w in k['codes'])
    codes=f'<h4>Codes and sequence</h4><div class="scroll"><table class="t"><tr><th>Position</th><th>Code</th><th>Description</th><th>Why</th></tr>{rows}</table></div>' if rows else ''
    fl=''.join(f'<li>{esc(f)}</li>' for f in k['findings'])
    return f'''<div class="chart">{k["chart"]}</div><p class="task">{esc(k["task"])}</p><p class="small">Write your answer first (codes in order + findings), then open the key.</p>
<details class="sol"><summary>Show answer key</summary>{codes}<h4>OASIS / POC findings</h4><ul>{fl}</ul><div class="exp"><b>Scoring:</b> {esc(k["score"])}</div></details>'''
cases=''.join(item(k['id'],'cs',k['level'],f'{k["id"]} · {esc(k["title"])}',case(k),'Chart') for k in C.CASES)
qa=''.join(item(f'Q{i+1:02d}','iv',q['level'],esc(q['q']),f'<div class="ans">{q["a"]}</div>','Q&amp;A') for i,q in enumerate(C.QA))
oitems=''.join(item(o['id'],'oi',o['level'],esc(o['title']),o['body']+f'<div class="exp"><b>Common mistake and fix:</b> {esc(o["mist"])}</div>','Item') for o in C2.OITEMS)
opqa=''.join(item(f'OP{i+1:02d}','op',q['level'],esc(q['q']),f'<div class="ans">{q["a"]}</div>','Q&amp;A') for i,q in enumerate(C2.OPQA))
dbt=''.join(item(f'DB{i+1:02d}','db',q['level'],esc(q['q']),f'<div class="ans">{q["a"]}</div>','Doubt') for i,q in enumerate(C3.DOUBTS))
hrq=''.join(item(f'HR{i+1:02d}','hr',q['level'],esc(q['q']),f'<div class="ans">{q["a"]}</div>','HR') for i,q in enumerate(C3.HR))
glos=''.join(f'<div class="panel"><h3>{esc(g)}</h3><dl class="gl">'+''.join(f'<dt>{esc(a)}</dt><dd>{esc(b)}</dd>' for a,b in rows)+'</dl></div>' for g,rows in C3.GLOSSARY)
plan=''.join(f'<div class="week"><h4>{esc(w)}</h4><ul>'+''.join(f'<li><label><input type="checkbox" class="plan" data-id="plan-{wi}-{i}"> {esc(x)}</label></li>' for i,x in enumerate(it))+'</ul></div>' for wi,(w,it) in enumerate(C.PLAN))
quiz=json.dumps([dict(t=t,q=q,o=o,a=a,e=e) for (t,q,o,a,e) in C.QUIZ+C2.QUIZ2],ensure_ascii=False).replace('</','<\\/')
nC=len(C.CASES); nI=len(C.QA); nO=len(C2.OITEMS); nP=len(C2.OPQA); nQ=len(C.QUIZ)+len(C2.QUIZ2)
mid=f'''<header class="top"><div class="wrap"><span class="tab">Interview workbook · Home Health Coding</span>
<div class="hero"><div>
<h1>OASIS and Plan of Care review, practised chart by chart</h1>
<p class="lede">For home health coders and OASIS/POC reviewers. The rules you use every day, how to review OASIS and the CMS-485, ten practice charts with answer keys, and the interview round. Current to OASIS-E2 (from 1 April 2026) and ICD-10-CM FY 2027.</p>
<ul class="facts"><li><b>{nC}</b> practice charts</li><li><b>{nI}</b> interview questions</li><li><b>{nQ}</b>-question mock test</li><li>SDOH Z codes made simple</li><li>Every code checked against the ICD-10-CM list</li></ul>
<div class="tools"><input type="search" id="q" placeholder="Search (e.g. I13.0, F2F, M1860, query)" aria-label="Search"></div>
<div class="tools" role="group" aria-label="Filter by level"><button class="btn lv" data-l="all" aria-pressed="true">All levels</button><button class="btn lv" data-l="Basic" aria-pressed="false">Basic</button><button class="btn lv" data-l="Intermediate" aria-pressed="false">Intermediate</button><button class="btn lv" data-l="Advanced" aria-pressed="false">Advanced</button><button class="btn" id="hideDone" aria-pressed="false">Hide done</button></div>
</div>
<aside class="ledger" aria-label="Your progress"><h3>Your progress</h3>
<div class="bar"><a href="#doubts">Doubts</a><div class="track"><div class="fill" data-m="db"></div></div><span class="n" data-n="db">0/{len(C3.DOUBTS)}</span></div>
<div class="bar"><a href="#hr">HR round</a><div class="track"><div class="fill" data-m="hr"></div></div><span class="n" data-n="hr">0/{len(C3.HR)}</span></div>
<div class="bar"><a href="#oasis-items">OASIS items</a><div class="track"><div class="fill" data-m="oi"></div></div><span class="n" data-n="oi">0/{nO}</span></div>
<div class="bar"><a href="#cases">Practice charts</a><div class="track"><div class="fill" data-m="cs"></div></div><span class="n" data-n="cs">0/{nC}</span></div>
<div class="bar"><a href="#oasis-pdgm-questions">OASIS &amp; PDGM Qs</a><div class="track"><div class="fill" data-m="op"></div></div><span class="n" data-n="op">0/{nP}</span></div>
<div class="bar"><a href="#interview">Interview</a><div class="track"><div class="fill" data-m="iv"></div></div><span class="n" data-n="iv">0/{nI}</span></div>
<div class="total"><span>Overall<br><span class="small">Tick a chart when your answer matched the key.</span></span><span class="big" id="pct">0%</span></div>
<p class="small" id="best">Mock test best score: not taken yet.</p></aside></div></div></header>
<nav class="nav" aria-label="Sections"><a href="#quick">1-hour plan</a><a href="#doubts">Doubts</a><a href="#glossary">Glossary</a><a href="#workflow">Workflow</a><a href="#oasis">OASIS</a><a href="#poc">Plan of Care</a><a href="#rules">Coding rules</a><a href="#sdoh">SDOH Z codes</a><a href="#oasis-items">OASIS items</a><a href="#cases">Practice charts</a><a href="#oasis-pdgm-questions">OASIS &amp; PDGM Qs</a><a href="#hr">HR round</a><a href="#interview">Interview</a><a href="#company-round">Company round</a><a href="#mock-test">Mock test</a><a href="#plan">2-week plan</a></nav>
<style>
.t{{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}}.t th,.t td{{border-bottom:1px solid var(--rule);padding:7px 9px;text-align:left;vertical-align:top}}.t th{{font-weight:600;background:var(--panel)}}
.note{{padding:14px 16px;border-left:4px solid var(--slate);background:var(--panel);margin:12px 0}}
.mod-head{{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:baseline}}
.item{{border-top:1px solid var(--rule)}}.item:last-of-type{{border-bottom:1px solid var(--rule)}}
.item>summary{{list-style:none;cursor:pointer;display:flex;gap:10px;align-items:flex-start;padding:14px 4px;min-height:44px}}
.item>summary::-webkit-details-marker{{display:none}}.item>summary::after{{content:"+";margin-left:auto;font:600 20px Inter;color:var(--mute);line-height:1}}
.item[open]>summary::after{{content:"–"}}.qt{{font-weight:600}}.kind{{font-size:12px;color:var(--mute);white-space:nowrap;padding-top:3px}}
.tick{{flex:none;padding-top:2px}}.tick input{{width:20px;height:20px;accent-color:var(--ok);cursor:pointer}}
.chip{{flex:none;font:600 12px Inter;padding:3px 8px;border-radius:99px;white-space:nowrap;margin-top:1px}}
.c-basic{{background:light-dark(#e3f1e8,#173326);color:var(--ok)}}.c-intermediate{{background:light-dark(#e3ecf0,#182730);color:var(--slate)}}
.c-advanced{{background:light-dark(#fde7e6,#3a1614);color:light-dark(#b30f09,#ff8a84)}}.c-scenario{{background:light-dark(#efe9f7,#271d36);color:light-dark(#5b3a8c,#c9b2ef)}}
.item .body{{padding:0 4px 18px 34px}}.task{{font-size:17px;font-weight:500}}.ans{{max-width:78ch}}
.sol{{margin-top:10px;border:1px solid var(--rule);background:var(--card)}}.sol>summary{{cursor:pointer;padding:12px 14px;font-weight:600;color:var(--slate);min-height:44px}}
.sol>*:not(summary){{margin-left:14px;margin-right:14px}}.sol[open]{{padding-bottom:12px}}
.chart{{background:var(--panel);border-left:4px solid var(--red);padding:14px 16px;font-size:15px;line-height:1.6;margin:6px 0 10px}}
.exp{{background:light-dark(#e3f1e8,#132a1f);border-left:4px solid var(--ok);padding:10px 14px;margin:10px 0}}
.sub{{margin-top:30px}}@media(max-width:600px){{.item .body{{padding-left:4px}}.kind{{display:none}}}}
</style>
<style>.path{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));border:1px solid var(--rule);margin:14px 0}}.path div{{padding:14px 16px;border-right:1px solid var(--rule)}}.path div:last-child{{border-right:0}}.path b{{font:700 26px "Source Serif 4",serif;color:var(--red)}}.path span{{display:block;font-size:14px;color:var(--mute)}}
.grid2{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px}}.panel{{background:var(--panel);padding:16px 18px}}.panel h3{{margin:0 0 8px;font-size:19px}}.gl{{margin:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;font-size:14.5px}}.gl dt{{font-weight:700;white-space:nowrap}}.gl dd{{margin:0}}</style>
<section class="band" id="quick"><div class="wrap"><h2>Short on time? The 1-hour plan</h2>{C3.QUICK}</div></section>
<section class="band" id="doubts"><div class="wrap"><div class="mod-head"><h2>Your doubts, answered simply</h2><span class="small">H&amp;P, RN, 42 CFR, SDOH sections, CMS-485</span></div><div class="list">{dbt}</div></div></section>
<section class="band" id="glossary"><div class="wrap"><h2>Plain-English glossary</h2><p>Every short form you will see in a home health chart, in simple words.</p><div class="grid2">{glos}</div></div></section>
<section class="band" id="workflow"><div class="wrap"><h2>How the work flows</h2>{C.WORKFLOW}</div></section>
<section class="band" id="oasis"><div class="wrap"><h2>OASIS review</h2>{C.OASIS}</div></section>
<section class="band" id="poc"><div class="wrap"><h2>Plan of Care (CMS-485) review</h2>{C.POC}</div></section>
<section class="band" id="rules"><div class="wrap"><h2>Coding rules you use every day</h2>{C.RULES}</div></section>
<section class="band" id="sdoh"><div class="wrap"><h2>SDOH and Z codes, made simple</h2>{C2.SDOH}</div></section>
<section class="band" id="oasis-items"><div class="wrap"><div class="mod-head"><h2>OASIS item by item</h2><span class="small">What it means · link to codes and POC · common mistake and fix</span></div><div class="list">{oitems}</div></div></section>
<section class="band" id="cases"><div class="wrap"><div class="mod-head"><h2>10 practice charts</h2><span class="small">Fictional patients · answer keys with reasons</span></div>
<p>Each chart gives the referral, physician notes, OASIS and POC entries. Code it, sequence it, and write your OASIS and POC findings. Then open the key. Scoring guide: primary diagnosis 40 points, the other codes share 60, deduct 10 for each unsupported extra code or sequencing error.</p>
<div class="list">{cases}</div></div></section>
<section class="band" id="oasis-pdgm-questions"><div class="wrap"><div class="mod-head"><h2>OASIS and PDGM interview questions</h2><span class="small">The way interviewers ask them</span></div>
<div class="note">Interviewers usually go in this order: <b>(1)</b> definitions (what is OASIS, time points, PDGM); <b>(2)</b> item questions ("What is M1028?", "GG vs M1800 scoring?"); <b>(3)</b> consistency ("OASIS says oxygen – what else do you check?"); <b>(4)</b> a scenario ("the RN won't change M1860"). Answer in that order: what it is → how it links to codes/POC → what you do.</div>
<div class="list">{opqa}</div></div></section>
<section class="band" id="hr"><div class="wrap"><div class="mod-head"><h2>HR round</h2><span class="small">Prepare your own facts</span></div><div class="list">{hrq}</div></div></section>
<section class="band" id="interview"><div class="wrap"><div class="mod-head"><h2>Interview questions</h2><span class="small">Basic → advanced → scenario &amp; HR</span></div>
<div class="note"><b>Typical home health coding interview in India:</b> (1) a coding test of 5–10 charts or MCQs (ICD-10-CM, OASIS, PDGM); (2) technical questions on sequencing, OASIS items and the 485; (3) a review exercise – find errors in an OASIS or POC; (4) HR – CTC, notice, US shift. Practise C08 and C10 until you can do them in 10 minutes.</div>
<div class="list">{qa}</div></div></section>
'''
tail=tail.replace('<div class="mod-head"><h2>Mock test</h2><span class="small">{{N_QUIZ}} questions · Excel + VBA · answers explained</span></div>',f'<div class="mod-head"><h2>Mock test</h2><span class="small">{nQ} questions · OASIS, POC, SDOH, coding, PDGM · answers explained</span></div>')
tail=tail.replace('<h2>Three-week study plan</h2>','<h2>Two-week study plan</h2>').replace('{{PLAN}}',plan).replace('{{QUIZ_JSON}}',quiz)
tail=re.sub(r'<footer>.*?</footer>','<footer><div class="wrap">Patients and charts are fictional. Every ICD-10-CM code in this guide was checked automatically against the code list; guideline section numbers refer to the ICD-10-CM Official Guidelines, and OASIS/POC rules to the OASIS-E2 Guidance Manual (effective 1 April 2026) and 42 CFR 484.55 and 484.60. Always confirm against the current FY code book and agency policy. Not reviewed by a certified coder yet.</div></footer>',tail,flags=re.S)
tail=tail.replace('vbaprep:','hhprep:')
mid=mid+f'<section class="band" id="company-round"><div class="wrap"><h2>Company round basics (RCM, CPT, modifiers)</h2>{C3.COMPANY}</div></section>'
page=head+mid+tail
left=re.findall(r'\{\{[A-Z_]+\}\}',page); assert not left,left
import os
out='Home Health OASIS POC Prep.html'
# The HR section is generic (fictional sample candidate + <your ...> placeholders), so one build serves every copy.
open(out,'w').write(page); print(len(page)//1024,'KB')
