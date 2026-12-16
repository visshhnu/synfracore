import sys, json, re
sys.path.insert(0,'/home/claude/vba/build')
from h import esc, code
import content_vba as C

def chip(l): return f'<span class="chip c-{l.lower()}">{l}</span>'
def item(id_, mod, level, title, body, kind):
    return f'''<details class="item" data-id="{id_}" data-mod="{mod}" data-level="{level}">
<summary><span class="tick" title="Mark as done"><input type="checkbox" aria-label="Mark {esc(id_)} as done"></span>{chip(level)}<span class="kind">{kind}</span><span class="qt">{title}</span></summary>
<div class="body">{body}</div></details>'''

xl=''.join(item(t['id'],'xl',t['level'],f"{t['id']} · {esc(t['topic'])}",
  f'''<p class="task">{t["q"]}</p><details class="sol"><summary>Show answer</summary>{t["ans"]}<div class="exp"><b>Expected result:</b> {t["exp"]}</div><h4>Why / interview angle</h4><p>{t["why"]}</p></details>''','Excel') for t in C.EXCEL_TASKS)

R=C.RECORDER
rec=item(R['id'],'vb',R['level'],f"{R['id']} · {esc(R['topic'])}",
  f'''<p class="task">{R["task"]}</p><h4>Steps</h4><ol>{''.join(f"<li>{s}</li>" for s in R["steps"])}</ol><details class="sol"><summary>What the recorder writes</summary>{code(R["code"],"vbnet")}</details><h4>Why / interview angle</h4><p>{R["why"]}</p>''','Lesson')
bas=rec+''.join(item(b['id'],'vb',b['level'],f"{b['id']} · {esc(b['topic'])}",f'''{b["body"]}<h4>Remember</h4><p>{b["why"]}</p>''','Lesson') for b in C.BASICS)

def lab_html(L):
    return f'''<p class="task">{L["goal"]}</p><h4>How to run</h4><p>{L["run"]}</p><details class="sol"><summary>Show the code</summary>{C.vb(*L["names"])}</details><div class="exp"><b>Expected result:</b> {L["exp"]}</div><h4>What to understand / interview angle</h4><p>{L["why"]}</p>'''
def special(L):
    return f'''<p class="task">{L["goal"]}</p><h4>Steps</h4><ol>{''.join(f"<li>{s}</li>" for s in L["steps"])}</ol><details class="sol"><summary>Show the code</summary>{code(L["code"],"vbnet")}</details><div class="exp"><b>Expected result:</b> {L["exp"]}</div><h4>What to understand / interview angle</h4><p>{L["why"]}</p>'''
labs=[]
for L in C.LABS:
    labs.append((L['id'],item(L['id'],'lab',L['level'],f"{L['id'].replace('L','Lab ').replace('Lab 0','Lab ')} · {esc(L['title'])}",lab_html(L),'Lab')))
for L in (C.USERFORM, C.EVENTS):
    labs.append((L['id'],item(L['id'],'lab',L['level'],f"{L['id'].replace('L','Lab ')} · {esc(L['title'])}",special(L),'Lab')))
labs.sort(key=lambda x:int(x[0][1:]))
labs_html=''.join(h for _,h in labs)

qa=''.join(item(f'Q{i+1:02d}','iv',q['level'],q['q'],f'<div class="ans">{q["a"]}</div>','Q&amp;A') for i,q in enumerate(C.QA))
sc=''.join(item(f'SC{i+1:02d}','iv',q['level'],q['q'],f'<div class="ans">{q["a"]}</div>','Scenario') for i,q in enumerate(C.SCENARIOS))
plan=''.join(f'<div class="week"><h4>{esc(w)}</h4><ul>'+''.join(f'<li><label><input type="checkbox" class="plan" data-id="plan-{wi}-{i}"> {esc(x)}</label></li>' for i,x in enumerate(it))+'</ul></div>' for wi,(w,it) in enumerate(C.PLAN))
quiz=json.dumps([dict(t=t,q=q,o=o,a=a,e=e) for (t,q,o,a,e) in C.QUIZ],ensure_ascii=False).replace('</','<\\/')
def wrapt(x): return x.replace('<table class="t">','<div class="scroll"><table class="t">').replace('</table>','</table></div>') if '<div class="scroll"><table' not in x else x
n=dict(xl=len(C.EXCEL_TASKS),vb=1+len(C.BASICS),lab=len(labs),iv=len(C.QA)+len(C.SCENARIOS))
page=open('template_vba.html').read()
for k,v in dict(EXCEL_INTRO=C.EXCEL_INTRO,EXCEL_TASKS=xl,SETUP=wrapt(C.SETUP),BASICS=bas,LABS=labs_html,QA=qa,SCEN=sc,PLAN=plan,QUIZ_JSON=quiz,
    N_XL=str(n['xl']),N_VB=str(n['vb']),N_LAB=str(n['lab']),N_IV=str(n['iv']),N_QUIZ=str(len(C.QUIZ)),N_TOTAL=str(sum(n.values()))).items():
    page=page.replace('{{'+k+'}}',v)
left=re.findall(r'\{\{[A-Z_]+\}\}',page); assert not left,left
open('/home/claude/vba/Excel VBA Interview Prep.html','w').write(page)
print(len(page)//1024,'KB',n,sum(n.values()))
