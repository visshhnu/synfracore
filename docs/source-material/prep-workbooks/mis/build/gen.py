import numpy as np, pandas as pd, datetime as dt, os
rng=np.random.default_rng(2026)
D='/home/claude/prep/data'
# All hospitals, companies, names and figures are fictional practice data created by SynfraCore.
# Insurer names stay <= 31 characters: VBA Lab 9 uses Left(name, 31) as a sheet name.
ins=pd.DataFrame([
 (1,'SynfraCore Assurance 01 Ltd','PSU'),(2,'SynfraCore Assurance 02 Ltd','PSU'),
 (3,'SynfraCore Assurance 03 Ltd','PSU'),(4,'SynfraCore Assurance 04 Ltd','PSU'),
 (5,'SynfraCore General Ins 05 Ltd','Private'),(6,'SynfraCore Health Ins 06 Ltd','Private')],
 columns=['insurer_id','insurer_name','insurer_type'])
cities=[('Hyderabad','Telangana'),('Bengaluru','Karnataka'),('Chennai','Tamil Nadu'),('Vijayawada','Andhra Pradesh'),('Visakhapatnam','Andhra Pradesh'),('Pune','Maharashtra'),('Mumbai','Maharashtra')]
hk=['Multi Speciality Hospital','City Hospital','General Hospital']  # SynfraCore-branded, numbered 01-30, each unique
hosp=[]
for i in range(30):
    c,s=cities[i%len(cities)]
    hosp.append((101+i,f"SynfraCore {hk[i%3]} {i+1:02d}",c,s,'Y' if rng.random()<0.8 else 'N',rng.choice(['Tier 1','Tier 2'],p=[.6,.4])))
hosp=pd.DataFrame(hosp,columns=['hospital_id','hospital_name','city','state','network_flag','hospital_tier'])
emp=pd.DataFrame([
 (1,'Ravi K.','MIS & Ops Head',None,'2018-06-01'),(2,'Sneha M.','Team Lead',1,'2019-03-15'),(3,'Arjun P.','Team Lead',1,'2020-01-10'),
 (4,'Priya D.','Claims Processor',2,'2021-07-01'),(5,'Kiran T.','Claims Processor',2,'2022-02-14'),(6,'Anitha S.','Claims Processor',2,'2021-11-20'),
 (7,'Suresh N.','Claims Processor',2,'2023-04-03'),(8,'Divya B.','Claims Processor',3,'2022-08-08'),(9,'Mahesh L.','Claims Processor',3,'2020-09-21'),
 (10,'Lakshmi G.','Claims Processor',3,'2024-01-08'),(11,'Rahul C.','Claims Processor',3,'2023-10-16'),(12,'Bhavana J.','Claims Processor',2,'2025-05-05')],
 columns=['emp_id','emp_name','designation','manager_id','join_date'])
emp['manager_id']=emp['manager_id'].astype('Int64')
corp=['SynfraCore Steel Works Pvt Ltd','SynfraCore Power Pvt Ltd','SynfraCore Transport Pvt Ltd','SynfraCore Pharma Pvt Ltd','SynfraCore Ports Pvt Ltd','SynfraCore Textiles Pvt Ltd','SynfraCore Software Pvt Ltd','SynfraCore Refinery Pvt Ltd','SynfraCore Foods Pvt Ltd','SynfraCore Cement Pvt Ltd','SynfraCore Rail Coaches Pvt Ltd','Retail Individual']
pol=[];pid=5001
for fy in (2024,2025,2026):
    for k in range(14):
        insid=int(rng.choice([1,2,3,4,5,6],p=[.22,.2,.17,.16,.13,.12]))
        start=dt.date(fy,4,1)+dt.timedelta(days=int(rng.integers(0,120)))
        if fy==2026 and start>dt.date(2026,7,1): start=dt.date(2026,int(rng.integers(4,7)),1)
        typ='Retail' if k%7==6 else 'Group'
        lives=int(rng.integers(300,3000)) if typ=='Group' else int(rng.integers(150,600))
        si=int(rng.choice([300000,500000,1000000]))
        prem=round(lives*rng.uniform(5500,9000),-3)
        pol.append((pid,insid,corp[k%12] if typ=='Group' else 'Retail Individual',typ,lives,si,prem,start,start.replace(year=start.year+1)-dt.timedelta(days=1)));pid+=1
pol=pd.DataFrame(pol,columns=['policy_id','insurer_id','corporate_name','policy_type','lives_covered','sum_insured','premium_amount','start_date','end_date'])
diag=['Cardiac','Maternity','Orthopaedic','Fever & Infection','Gastro','Oncology','Renal','Ophthalmology','Respiratory','Accident & Trauma']
dprob=np.array([.12,.14,.12,.17,.12,.05,.05,.08,.09,.06]);base={'Cardiac':180000,'Maternity':60000,'Orthopaedic':120000,'Fever & Infection':35000,'Gastro':55000,'Oncology':250000,'Renal':140000,'Ophthalmology':40000,'Respiratory':50000,'Accident & Trauma':90000}
rej=['Pre-existing disease','Non-disclosure','Policy exclusion','Documents not submitted','Not medically necessary','Waiting period']
cutoff=dt.date(2026,11,30)
rows=[];cid=100001
procs=list(range(4,13))
for p in pol.itertuples():
    n=int(p.lives_covered*rng.uniform(.07,.13))
    for _ in range(n):
        adm=p.start_date+dt.timedelta(days=int(rng.integers(0,365)))
        if adm>cutoff-dt.timedelta(days=3): continue
        dg=str(rng.choice(diag,p=dprob)); los=int(max(1,rng.poisson(3 if dg!='Oncology' else 6)))
        dis=adm+dt.timedelta(days=los)
        ctype='Cashless' if (rng.random()<0.68) else 'Reimbursement'
        hid=int(rng.choice(hosp.hospital_id))
        if ctype=='Cashless' and hosp.set_index('hospital_id').loc[hid,'network_flag']=='N':
            hid=int(rng.choice(hosp[hosp.network_flag=='Y'].hospital_id))
        rec=dis+dt.timedelta(days=int(rng.integers(0,2) if ctype=='Cashless' else rng.integers(2,25)))
        if rec>cutoff: continue
        claimed=round(base[dg]*rng.lognormal(0,.45),-2)
        r=rng.random()
        status='Settled' if r<.895 else ('Rejected' if r<.993 else 'Pending')
        emp_id=int(rng.choice(procs))
        slow=1.6 if emp_id in (7,11) else 1.0
        tat=int(max(1,rng.gamma(2.2,3.2 if ctype=='Cashless' else 5.5)*slow))
        settled=rec+dt.timedelta(days=tat)
        if settled>cutoff: status='Pending'
        if status=='Pending':
            settled=None
            if rng.random()<.35: status='Query Raised'
        appr=round(claimed*rng.uniform(.72,1.0),-2) if status in('Settled','Pending','Query Raised') else 0
        setamt=appr if status=='Settled' else 0
        if status=='Rejected': settled_d=settled
        else: settled_d=settled
        rows.append((f"CLM{cid}",p.policy_id,f"M{int(rng.integers(10000,99999))}",hid,ctype,dg,adm,dis,rec,settled_d,status,claimed,appr,setamt,emp_id,str(rng.choice(rej)) if status=='Rejected' else None))
        cid+=1
cl=pd.DataFrame(rows,columns=['claim_id','policy_id','member_id','hospital_id','claim_type','diagnosis_group','admission_date','discharge_date','received_date','closed_date','claim_status','claimed_amount','approved_amount','settled_amount','processed_by','rejection_reason'])
cl=cl.sort_values(['received_date','claim_id']).reset_index(drop=True)
cl['claim_id']=[f"CLM{100001+i}" for i in range(len(cl))]
# payments: settled claims paid in 1-2 tranches, with a few duplicate uploads
pay=[];pno=1
for c in cl[cl.claim_status=='Settled'].itertuples():
    parts=[c.settled_amount] if rng.random()<.85 else [round(c.settled_amount*.7,-2),c.settled_amount-round(c.settled_amount*.7,-2)]
    for j,a in enumerate(parts):
        pd_=c.closed_date+dt.timedelta(days=int(rng.integers(0,4))+j*7)
        pay.append((pno,c.claim_id,pd_,a,f"UTR{rng.integers(10**9,10**10)}",rng.choice(['NEFT','RTGS'],p=[.85,.15])));pno+=1
pay=pd.DataFrame(pay,columns=['payment_id','claim_id','payment_date','amount','utr_no','payment_mode'])
dups=pay.sample(25,random_state=7).copy(); dups['payment_id']=range(pno,pno+25)
pay=pd.concat([pay,dups]).sort_values('payment_id').reset_index(drop=True)
for name,df in [('insurers',ins),('hospitals',hosp),('employees',emp),('policies',pol),('claims',cl),('claim_payments',pay)]:
    df.to_csv(f"{D}/{name}.csv",index=False)
with pd.ExcelWriter(f"{D}/MIS_Practice_Dataset.xlsx") as w:
    pd.DataFrame({'About':['All hospitals, companies, names and figures are fictional practice data created by SynfraCore.']}).to_excel(w,sheet_name='About',index=False)
    for name,df in [('claims',cl),('policies',pol),('insurers',ins),('hospitals',hosp),('employees',emp),('claim_payments',pay)]:
        df.to_excel(w,sheet_name=name,index=False)
print({n:len(d) for n,d in [('ins',ins),('hosp',hosp),('emp',emp),('pol',pol),('claims',cl),('pay',pay)]})
print(cl.claim_status.value_counts().to_dict(), cl.received_date.min(), cl.received_date.max())
