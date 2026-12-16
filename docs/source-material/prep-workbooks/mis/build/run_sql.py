import pymysql, json, sys, decimal, datetime
sys.path.insert(0,'/home/claude/prep/build')
from sql_tasks import T
con=pymysql.connect(host='localhost',user='root',password='root',db='mis_practice',autocommit=True,client_flag=pymysql.constants.CLIENT.MULTI_STATEMENTS)
def norm(v):
    if v is None: return 'NULL'
    if isinstance(v,decimal.Decimal): return format(v,'f')
    if isinstance(v,(datetime.date,)): return v.isoformat()
    return str(v)
out={}
cur=con.cursor()
cur.execute("DROP INDEX IF EXISTS ix_claims_received ON claims")
for t in T:
    try:
        cur.execute(t['sql'])
        sets=[]
        while True:
            if cur.description:
                cols=[d[0] for d in cur.description]; rows=cur.fetchall()
                sets.append({'cols':cols,'rows':[[norm(v) for v in r] for r in rows[:14]],'total':len(rows)})
            if not cur.nextset(): break
        out[t['id']]=sets
        print(t['id'],'OK',[ (s['total']) for s in sets])
    except Exception as e:
        print(t['id'],'ERR',e); out[t['id']]=None
json.dump(out,open('/home/claude/prep/build/sql_results.json','w'),indent=0)
