import pandas as pd, math
D='/home/claude/prep/data'
ddl="""-- MIS Practice Database: works in MySQL 8 / MariaDB and SQL Server (run as-is)
-- MySQL:      CREATE DATABASE mis_practice; USE mis_practice;  then run this file
-- SQL Server: CREATE DATABASE mis_practice; GO  USE mis_practice; GO  then run this file

CREATE TABLE insurers (
  insurer_id     INT PRIMARY KEY,
  insurer_name   VARCHAR(100) NOT NULL,
  insurer_type   VARCHAR(10)  NOT NULL      -- 'PSU' or 'Private'
);
CREATE TABLE hospitals (
  hospital_id    INT PRIMARY KEY,
  hospital_name  VARCHAR(120) NOT NULL,
  city           VARCHAR(50),
  state          VARCHAR(50),
  network_flag   CHAR(1),                   -- 'Y' network hospital, 'N' non-network
  hospital_tier  VARCHAR(10)
);
CREATE TABLE employees (
  emp_id         INT PRIMARY KEY,
  emp_name       VARCHAR(60) NOT NULL,
  designation    VARCHAR(40),
  manager_id     INT NULL,                  -- self reference to emp_id
  join_date      DATE
);
CREATE TABLE policies (
  policy_id      INT PRIMARY KEY,
  insurer_id     INT NOT NULL REFERENCES insurers(insurer_id),
  corporate_name VARCHAR(100),
  policy_type    VARCHAR(10),               -- 'Group' or 'Retail'
  lives_covered  INT,
  sum_insured    DECIMAL(12,2),
  premium_amount DECIMAL(14,2),
  start_date     DATE,
  end_date       DATE
);
CREATE TABLE claims (
  claim_id         VARCHAR(12) PRIMARY KEY,
  policy_id        INT NOT NULL REFERENCES policies(policy_id),
  member_id        VARCHAR(10),
  hospital_id      INT REFERENCES hospitals(hospital_id),
  claim_type       VARCHAR(15),             -- 'Cashless' / 'Reimbursement'
  diagnosis_group  VARCHAR(30),
  admission_date   DATE,
  discharge_date   DATE,
  received_date    DATE,                    -- claim received by TPA (TAT starts)
  closed_date      DATE NULL,               -- settled or rejected date (NULL = open)
  claim_status     VARCHAR(15),             -- Settled / Rejected / Pending / Query Raised
  claimed_amount   DECIMAL(12,2),
  approved_amount  DECIMAL(12,2),
  settled_amount   DECIMAL(12,2),
  processed_by     INT REFERENCES employees(emp_id),
  rejection_reason VARCHAR(50) NULL
);
CREATE TABLE claim_payments (
  payment_id     INT PRIMARY KEY,
  claim_id       VARCHAR(12) REFERENCES claims(claim_id),
  payment_date   DATE,
  amount         DECIMAL(12,2),
  utr_no         VARCHAR(20),               -- bank reference; duplicates exist on purpose
  payment_mode   VARCHAR(10)
);
"""
def lit(v):
    if v is None or (isinstance(v,float) and math.isnan(v)) or (v is pd.NA) or str(v) in ('nan','<NA>','None',''): return 'NULL'
    if isinstance(v,(int,float)) and not isinstance(v,bool): return repr(v) if isinstance(v,int) else ('%.2f'%v)
    return "'"+str(v).replace("'","''")+"'"
out=[ddl]
for t in ['insurers','hospitals','employees','policies','claims','claim_payments']:
    df=pd.read_csv(f"{D}/{t}.csv",dtype=str,keep_default_na=False)
    num=[c for c in df.columns if c.endswith('_id') and c not in('claim_id','member_id') or c in('lives_covered','sum_insured','premium_amount','claimed_amount','approved_amount','settled_amount','amount','processed_by','manager_id')]
    cols=', '.join(df.columns)
    for s in range(0,len(df),500):
        vals=[]
        for r in df.iloc[s:s+500].itertuples(index=False):
            vals.append('('+', '.join('NULL' if v=='' else (v if c in num else "'"+v.replace("'","''")+"'") for c,v in zip(df.columns,r))+')')
        out.append(f"INSERT INTO {t} ({cols}) VALUES\n"+',\n'.join(vals)+';\n')
open(f"{D}/mis_practice_load.sql",'w').write('\n'.join(out))
