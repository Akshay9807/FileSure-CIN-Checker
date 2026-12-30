"""Deduplicate and tally the GLEIF sample (research only, not application code).
Usage: python3 gleif_analyse.py RAW.jsonl SUMMARY.json CINS.csv"""
import json,re,csv,sys,collections as C
raw=[json.loads(l) for l in open(sys.argv[1])]
by={}
for x in raw: by[x[-1]]=x                      # 1. one row per LEI
P=re.compile(r'([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})'); Q=re.compile(r'[A-Z]{3}-\d{4}')
cr=[x for x in by.values() if P.fullmatch(x[1] or '')]; lr=[x for x in by.values() if Q.fullmatch(x[1] or '')]
ids={x[1] for x in cr}|{x[1] for x in lr}
cin={}
for x in sorted(cr,key=lambda x:x[-1]): cin.setdefault(x[1],x)   # 2. one row per CIN
G=[P.fullmatch(c).groups() for c in cin]
no=C.defaultdict(set); sn=C.defaultdict(set)
for c,g in zip(cin,G): no[g[5]].add(c); sn[g[2],g[5]].add(c)
f=lambda i:dict(C.Counter(g[i] for g in G).most_common())
S={"raw_rows":len(raw),"rows_per_query_term":dict(sorted(C.Counter(x[0] for x in raw).items())),"unique_LEI":len(by),"duplicate_LEI_rows_removed":len(raw)-len(by),
"CIN_records":len(cr),"distinct_CINs":len(cin),"CINs_in_two_LEI_records":[k for k,v in C.Counter(x[1] for x in cr).items() if v>1],
"LLPIN_records":len(lr),"distinct_LLPINs":len({x[1] for x in lr}),"other_identifiers":sorted(x[1] or '' for x in by.values() if x[1] not in ids),
"state_codes":f(2),"type_codes":f(4),"listed_by_type":dict(C.Counter(g[4] for g in G if g[0]=='L')),
"year_min":min(g[3] for g in G),"year_max":max(g[3] for g in G),
"industry_00000":sum(g[1]=='00000' for g in G),"industry_99999":sum(g[1]=='99999' for g in G),"industry_other_starting_00":sum(g[1][:2]=='00' and g[1]!='00000' for g in G),
"registration_numbers_shared_by_different_CINs":sum(len(v)>1 for v in no.values()),"shared_within_one_state_code":sum(len(v)>1 for v in sn.values()),"registration_000000":sum(g[5]=='000000' for g in G)}
json.dump(S,open(sys.argv[2],'w'),indent=1)
w=csv.writer(open(sys.argv[3],'w',newline='')); w.writerow("CIN name city region creation_date entity_status LEI".split())
for c in sorted(cin): x=cin[c]; w.writerow([c,x[2],x[6],x[7],x[4],x[8],x[9]])
