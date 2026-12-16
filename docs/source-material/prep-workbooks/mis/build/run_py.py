import sys, io, os, json, contextlib, traceback
sys.path.insert(0,'/home/claude/prep/build')
from py_tasks import P
os.chdir('/home/claude/prep/data')
res={}
for t in P:
    buf=io.StringIO()
    try:
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
            exec(compile(t['code'],t['id'],'exec'),{'__name__':'__main__'})
        res[t['id']]=buf.getvalue(); print(t['id'],'OK')
    except Exception:
        res[t['id']]=None; print(t['id'],'ERR\n',buf.getvalue()[-500:],traceback.format_exc()[-800:])
json.dump(res,open('/home/claude/prep/build/py_results.json','w'),indent=0)
