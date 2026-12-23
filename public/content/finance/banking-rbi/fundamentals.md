# Banking & RBI — Deep Dive

## Indian Banking System Structure

```
RESERVE BANK OF INDIA (Central Bank)
    │
    ├── Scheduled Commercial Banks
    │   ├── Public Sector Banks (PSBs): SBI, PNB, Bank of Baroda, etc.
    │   ├── Private Banks: HDFC, ICICI, Axis, Kotak, Yes Bank, etc.
    │   ├── Foreign Banks: Citibank, HSBC, Deutsche, Standard Chartered
    │   └── Small Finance Banks: Equitas, Au SF Bank, etc.
    │
    ├── Cooperative Banks
    │   ├── Urban Cooperative Banks (UCBs)
    │   └── State Cooperative Banks (rural focus)
    │
    ├── Regional Rural Banks (RRBs) — joint ownership: Centre (50%), State (15%), Sponsor bank (35%)
    │
    ├── Development Finance Institutions
    │   ├── NABARD — agriculture & rural
    │   ├── SIDBI — small industries
    │   ├── NHB — housing finance
    │   └── EXIM Bank — export-import
    │
    └── Non-Banking Financial Companies (NBFCs) — regulated by RBI but not banks
```

---

## RBI — Functions & Monetary Policy

### Key Functions of RBI
1. **Monetary authority:** Controls money supply, inflation through monetary policy
2. **Issuer of currency:** Sole authority to issue notes (except ₹1 coin issued by Ministry of Finance)
3. **Banker to government:** Manages govt accounts, sells govt securities
4. **Banker to banks:** Maintains CRR, provides emergency liquidity (LOLR)
5. **Regulator:** Licenses banks, NBFCs, regulates foreign exchange (FEMA)
6. **Manager of foreign exchange:** Maintains forex reserves, manages INR

### Monetary Policy Committee (MPC)
- 6-member committee (3 RBI + 3 external, appointed by government)
- Meets every 2 months
- Targets: CPI inflation 4% (±2% band)
- Key rates:

| Rate | Description | On 23 Dec 2026 (rbi.org.in) |
|------|-------------|---------------|
| Repo rate | Rate at which RBI lends to banks (overnight) — RBI's primary policy tool | 6.00% |
| SDF (Standing Deposit Facility) | Rate RBI pays banks that park surplus funds with it, without collateral — the floor of the corridor since April 2022 | 5.75% (= Repo − 25 bps) |
| Fixed reverse repo | Rate at which RBI borrows from banks against securities — no longer the corridor floor since SDF replaced it | 3.35% |
| MSF | Marginal Standing Facility — emergency overnight borrowing; the ceiling of the corridor | 6.25% (= Repo + 25 bps) |
| Bank Rate | Rate for rediscounting bills — long term | 6.25% (= MSF rate) |
| CRR | Cash Reserve Ratio — % of NDTL as cash with RBI | 3.00% |
| SLR | Statutory Liquidity Ratio — % of NDTL in liquid assets | 18.00% |

Rates change at MPC meetings — check rbi.org.in ("Current Rates") before an exam. (needs verification — recheck against current source)

**Transmission mechanism:** RBI ↓ Repo rate → Banks ↓ MCLR → Banks ↓ Lending rates → Corporates/consumers borrow more → Investment and consumption ↑ → GDP ↑

---

## Banking Regulation — Key Provisions

### Capital Adequacy — Basel III (RBI guidelines)
RBI sets stricter minimums than the Basel Committee's global 8% (RBI Master Circular, Basel III Capital Regulations):
- **CRAR / CAR (Capital to Risk-weighted Assets Ratio):** Minimum **9%** (Total Capital ÷ Risk-Weighted Assets)
  - **CET1 (Common Equity Tier 1):** at least 5.5% — equity shares, reserves, retained earnings
  - **Tier 1** (CET1 + Additional Tier 1): at least 7% — so AT1 (e.g. perpetual bonds) counts for at most 1.5%
  - **Tier 2** (subordinated debt, some provisions): counts for at most 2% within the 9%
- **CCB (Capital Conservation Buffer):** 2.5%, held as CET1, on top of the minimum — so CET1 + CCB = 8%, and total capital + CCB = **11.5%**. A bank whose capital dips into the buffer can keep operating but faces limits on dividends and bonuses.
- **LCR (Liquidity Coverage Ratio):** High-Quality Liquid Assets ÷ net cash outflows over the next 30 days under stress must be at least **100%** (required from 1 January 2019; RBI circular RBI/2019-20/217). It makes sure a bank can survive a 30-day liquidity shock with assets it can sell quickly, like government securities.

