import pandas as pd, numpy as np, os
from openpyxl import Workbook
rng=np.random.default_rng(11)
D='/home/claude/prep/data'
cl=pd.read_csv(f'{D}/claims.csv',parse_dates=['received_date','admission_date','closed_date'])
hosp=pd.read_csv(f'{D}/hospitals.csv')
# 1) single messy daily dump: Oct 2026
s=cl[(cl.received_date>='2026-10-01')&(cl.received_date<='2026-10-31')].merge(hosp[['hospital_id','hospital_name']],on='hospital_id').head(120).copy()
wb=Workbook();ws=wb.active;ws.title='Dump'
ws.append(['SynfraCore TPA Services Pvt Ltd - Daily Claims Dump']);ws.append(['Generated on: 01-Nov-2026 08:15 AM'])
ws.append(['All hospitals, companies, names and figures are fictional practice data created by SynfraCore.'])  # row 3: skipped by PQ (Table.Skip 3), deleted by VBA Lab 3, skiprows=3 in pandas
ws.append(['Claim No','Policy No','Hospital','Claim Type','Recd Date','Status','Claimed Amt','Settled Amt','Processor'])
fmts=['%d-%m-%Y','%d/%m/%Y','%Y-%m-%d','%d-%b-%Y']
stat_var={'Settled':['Settled','SETTLED','settled ','Settled'],'Rejected':['Rejected','REJECTED','Rejected '],'Pending':['Pending','pending','PENDING'],'Query Raised':['Query Raised','Query raised','QUERY RAISED']}
rows=[]
for i,r in enumerate(s.itertuples()):
    d=r.received_date.strftime(fmts[i%4]) if i%4!=2 else r.received_date.to_pydatetime()
    amt=f"₹{r.claimed_amount:,.0f}" if i%3==0 else (f"{r.claimed_amount:,.2f}" if i%3==1 else r.claimed_amount)
    sa=r.settled_amount if r.settled_amount>0 else ('' if i%2 else '-')
    rows.append([r.claim_id,str(r.policy_id),('  '+r.hospital_name+' ') if i%5==0 else r.hospital_name,r.claim_type.upper() if i%6==0 else r.claim_type,d,stat_var[r.claim_status][i%len(stat_var[r.claim_status])],amt,sa,f"EMP{r.processed_by:03d}"])
    if i in(10,40,77): rows.append(list(rows[-1]))  # duplicate rows
    if i in(25,60): rows.append([None]*9)          # blank rows
for row in rows: ws.append(row)
ws.append([]);ws.append(['Grand Total',None,None,None,None,None,float(s.claimed_amount.sum()),float(s.settled_amount.sum()),None])
wb.save(f'{D}/PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx')
# 2) monthly files for "combine from folder"
os.makedirs(f'{D}/PQ_Monthly_Files',exist_ok=True)
for m in ['2026-08','2026-09','2026-10']:
    x=cl[cl.received_date.dt.strftime('%Y-%m')==m][['claim_id','policy_id','claim_type','received_date','claim_status','claimed_amount','settled_amount','processed_by']]
    x.to_csv(f'{D}/PQ_Monthly_Files/claims_{m}.csv',index=False)
# 3) wide (pivoted) target sheet for unpivot practice
t=cl.copy();t['m']=t.received_date.dt.strftime('%b-%y')
w=t[t.received_date>='2026-04-01'].pivot_table(index='processed_by',columns='m',values='claim_id',aggfunc='count',sort=False).reset_index()
w.columns.name=None
with pd.ExcelWriter(f'{D}/PQ_Practice_Wide_Monthly_Counts.xlsx') as xw:
    pd.DataFrame({'About':['All hospitals, companies, names and figures are fictional practice data created by SynfraCore.']}).to_excel(xw,sheet_name='About',index=False)
    w.rename(columns={'processed_by':'emp_id'}).to_excel(xw,sheet_name='Sheet1',index=False)  # PQ lab PQ3 reads Item="Sheet1"
print(len(rows))
