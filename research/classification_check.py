"""Damage real identifiers and see how length-only classification treats them (research only).
Usage: python3 classification_check.py gleif_raw_2026-12-30.jsonl"""
import json,random,re,string,sys
from collections import Counter
random.seed(1); N=20000
raw=[json.loads(l) for l in open(sys.argv[1])]
cins=sorted({x[1] for x in raw if re.fullmatch(r'[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}',x[1])})
llps=sorted({x[1] for x in raw if re.fullmatch(r'[A-Z]{3}-\d{4}',x[1])})
def classify(s):
    if re.fullmatch(r'F\d{5}',s): return 'foreign'
    if not(re.search('[A-Z]',s) and re.search(r'\d',s)): return 'unrecognised'
    n=len(re.sub(r'[\s\-\u2010-\u2015]','',s))
    return 'CIN' if 18<=n<=24 else 'LLPIN' if 6<=n<=8 else 'unrecognised'
def damage(s,k):
    for _ in range(k):
        i=random.randrange(len(s)); op=random.choice('dis')
        s=s[:i]+s[i+1:] if op=='d' else s[:i]+random.choice(string.ascii_uppercase+string.digits)+s[i+(op=='s'):]
    return s
def report(name,items):
    print(f'{name:22}',{k:f'{100*v/len(items):.1f}%' for k,v in Counter(map(classify,items)).most_common()})
for k in (1,2,3,5):
    report(f'CIN, {k} edit(s)',[damage(random.choice(cins),k) for _ in range(N)])
    report(f'LLPIN, {k} edit(s)',[damage(random.choice(llps),k) for _ in range(N)])
report('CIN cut to 6-17',[random.choice(cins)[:random.randint(6,17)] for _ in range(N)])
report('LEI',sorted({x[-1] for x in raw}))
