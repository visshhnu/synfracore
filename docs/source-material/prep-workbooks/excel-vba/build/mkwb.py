import pandas as pd, numpy as np, json
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
D='/home/claude/prep/data'; O='/home/claude/vba/files'
c=pd.read_csv(f'{D}/claims.csv',parse_dates=['received_date','closed_date'])
p=pd.read_csv(f'{D}/policies.csv'); i=pd.read_csv(f'{D}/insurers.csv'); h=pd.read_csv(f'{D}/hospitals.csv'); e=pd.read_csv(f'{D}/employees.csv')
x=(c[c.received_date>='2026-04-01'].merge(p[['policy_id','insurer_id']],on='policy_id').merge(i,on='insurer_id')
   .merge(h[['hospital_id','hospital_name','city']],on='hospital_id').merge(e[['emp_id','emp_name']],left_on='processed_by',right_on='emp_id'))
x=x.sort_values('claim_id')
cd=pd.DataFrame({'Claim No':x.claim_id,'Insurer':x.insurer_name,'Insurer Type':x.insurer_type,'Hospital':x.hospital_name,'City':x.city,
 'Claim Type':x.claim_type,'Received Date':x.received_date,'Closed Date':x.closed_date,'Status':x.claim_status,
 'Claimed Amt':x.claimed_amount,'Settled Amt':x.settled_amount,'Processor':x.emp_name}).reset_index(drop=True)
wb=Workbook(); ws=wb.active; ws.title='Read_Me'
for r in ["VBA PRACTICE WORKBOOK - Claims MIS (practice data, made up)","",
 "1. Save this file as 'Excel Macro-Enabled Workbook (*.xlsm)' before adding any macro (File > Save As).",
 "2. Keep it in C:\\MIS\\VBA\\ together with the Monthly_Files folder.",
 "3. Sheets: Claims_Data (main data), Hospitals (lookup), Raw_Dump (messy file to clean),",
 "   Raw_Dump_Original (backup - copy it back into Raw_Dump to practise again), Email_List, Entry_Log, Control.",
 "4. Import all lab macros: Alt+F11 > File > Import File > All_VBA_Macros.bas","",
 "All hospitals, companies, names and figures are fictional practice data created by SynfraCore."]:
    ws.append([r])
ws['A1'].font=Font(bold=True,size=14)
def put(name,df,datecols=()):
    s=wb.create_sheet(name); s.append(list(df.columns))
    for row in df.itertuples(index=False):
        s.append([None if (isinstance(v,float) and np.isnan(v)) or v is pd.NaT else (v.to_pydatetime() if isinstance(v,pd.Timestamp) else v) for v in row])
    for col in datecols:
        j=list(df.columns).index(col)+1
        for r in range(2,len(df)+2): s.cell(r,j).number_format='dd-mm-yyyy'
    for cell in s[1]: cell.font=Font(bold=True)
    return s
put('Claims_Data',cd,('Received Date','Closed Date'))
hs=pd.DataFrame({'Hospital':h.hospital_name,'City':h.city,'State':h.state,'Network':h.network_flag,'Tier':h.hospital_tier})
put('Hospitals',hs)
# Raw dump copies
src=load_workbook(f'{D}/PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx')['Dump']
for nm in ('Raw_Dump','Raw_Dump_Original'):
    s=wb.create_sheet(nm)
    for row in src.iter_rows():
        for cell in row:
            if cell.value is not None:
                t=s.cell(cell.row,cell.column,cell.value)
                if cell.is_date: t.number_format='dd-mm-yyyy'
em=pd.DataFrame({'Insurer':i.insurer_name,'To':[f'claims.insurer{n:02d}@example.com' for n in i.insurer_id],'CC':'mis.team@example.com'})
put('Email_List',em)
s=wb.create_sheet('Entry_Log'); s.append(['Claim No','Insurer','Claim Type','Received Date','Claimed Amt','Remarks','Entered On','Entered By'])
for cell in s[1]: cell.font=Font(bold=True)
s=wb.create_sheet('Control'); s.append(['Daily MIS control panel']); s.append([]); s.append(['Last run:','']); s.append(['Run by:','']); s.append([]); s.append(['Lab 11: add a button here (Developer > Insert > Button) and assign macro RunDailyMIS'])
s['A1'].font=Font(bold=True,size=14)
wb.save(f'{O}/VBA_Practice_Workbook.xlsx')
for m in ['2026-08','2026-09','2026-10']:
    df=pd.read_csv(f'{D}/PQ_Monthly_Files/claims_{m}.csv',parse_dates=['received_date'])
    w=Workbook(); s=w.active; s.title='Data'; s.append(list(df.columns))
    for row in df.itertuples(index=False): s.append([v.to_pydatetime() if isinstance(v,pd.Timestamp) else v for v in row])
    for r in range(2,len(df)+2): s.cell(r,4).number_format='dd-mm-yyyy'
    s['J1']='All hospitals, companies, names and figures are fictional practice data created by SynfraCore.'  # outside A:H read by CombineMonthlyFiles
    w.save(f'{O}/Monthly_Files/claims_{m}.xlsx')
# ---------- expected answers
ans={}
ans['rows']=len(cd)
ans['E1']=cd.loc[cd['Insurer Type']=='PSU','Settled Amt'].sum()
ans['E2']=int(cd.Status.isin(['Pending','Query Raised']).sum())
oc=cd[(cd['Claim Type']=='Cashless')&(cd['Received Date']>='2026-10-01')&(cd['Received Date']<='2026-10-31')]
ans['E3']=oc['Settled Amt'].sum()
ans['E4_h']=cd.Hospital[0]; ans['E4']=hs.set_index('Hospital').loc[cd.Hospital[0],'Network']
tat=(cd['Closed Date']-cd['Received Date']).dt.days
ans['E5']=round(tat.mean(),2)
lim=np.where(cd['Claim Type']=='Cashless',10,21)
closed=tat.notna()
ans['E6']=round(100*(tat[closed]<=lim[closed]).mean(),1)
ans['E7']=cd[cd.Insurer=='SynfraCore Assurance 01 Ltd'].Status.value_counts().to_dict()
ans['E8']=cd.Hospital.nunique()
mx=cd.loc[cd['Claimed Amt'].idxmax()]; ans['E9']=(mx['Claim No'],mx['Claimed Amt'])
ans['E10']=int((cd['Received Date'].dt.strftime('%b-%y')=='Aug-26').sum())
ans['E1_lakh']=round(ans['E1']/1e5,2)
ans['by_insurer']=cd.Insurer.value_counts().to_dict()
ans['sla_counts']={'Open':int((~closed).sum()),'Within SLA':int((tat[closed]<=lim[closed]).sum()),'SLA Breach':int((tat[closed]>lim[closed]).sum())}
g=cd.assign(tat=tat,breach=closed&(tat>lim)).groupby('Processor').agg(claims=('Claim No','count'),settled=('Settled Amt','sum'),breach=('breach','sum'))
ans['proc']=g.sort_values('claims',ascending=False).head(3).reset_index().values.tolist()
psu=cd[cd['Insurer Type']=='PSU']
ans['pivot']=psu.pivot_table(index='Insurer',columns='Status',values='Claim No',aggfunc='count',fill_value=0).to_dict('index')
ans['monthly_rows']={m:len(pd.read_csv(f'{D}/PQ_Monthly_Files/claims_{m}.csv')) for m in ['2026-08','2026-09','2026-10']}
json.dump(ans,open('/home/claude/vba/build/answers.json','w'),default=str,indent=1)
print(json.dumps(ans,default=str,indent=1))
