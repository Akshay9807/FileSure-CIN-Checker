"""Sample Indian company records from the GLEIF API (research only, not application code).
Usage: python3 gleif_fetch.py OUT.jsonl [TERM ...]   e.g. python3 gleif_fetch.py sample.jsonl MZ LA
With no terms it runs all 42 used on 2026-12-30 (152 requests, about 3 minutes).
Row: query_term, registeredAs, name, postcode, creationDate, legalForm, city, region, entity_status, LEI
"""
import json,sys,time,urllib.request,urllib.parse,concurrent.futures as c,threading
R="AN AP AR AS BR CH CT CG DD DN DH DL GA GJ HP HR JH JK KA KL LA LD MH ML MN MP MZ NL OD OR PB PY RJ SK TG TS TN TR UK UP UT WB".split()
if len(sys.argv)>2: R=sys.argv[2:]
lock=threading.Lock();t=[0]
def get(r,p):
    q={"filter[entity.registeredAt]":"RA000394","filter[fulltext]":"IN-"+r,"page[size]":200,"page[number]":p}
    for a in range(5):
        with lock:
            w=max(0,t[0]-time.time());t[0]=max(t[0],time.time())+1.05
        time.sleep(w)
        try: return json.load(urllib.request.urlopen("https://api.gleif.org/api/v1/lei-records?"+urllib.parse.urlencode(q),timeout=60))
        except Exception as e:
            err=str(e)
            if "400" in err: break
            time.sleep(10)
    print("FAIL",r,p,err,flush=True)
out=open(sys.argv[1],"w");tot={}
def save(r,d):
    if not d:return
    with lock:
        for x in d["data"]:
            e=x["attributes"]["entity"];la=e["legalAddress"]
            out.write(json.dumps([r,e.get("registeredAs"),e["legalName"]["name"],la.get("postalCode"),e.get("creationDate"),(e.get("legalForm")or{}).get("id"),la.get("city"),la.get("region"),e.get("status"),x["id"]])+"\n")
        out.flush()
with c.ThreadPoolExecutor(6) as ex:
    f={ex.submit(get,r,1):r for r in R}
    jobs=[]
    for k in c.as_completed(f):
        d=k.result();r=f[k];save(r,d)
        if d: tot[r]=d["meta"]["pagination"]["total"]; jobs+=[(r,p) for p in range(2,min(6,d["meta"]["pagination"]["lastPage"])+1)]
    print(tot,len(jobs),flush=True)
    jobs.sort(key=lambda j:j[1])
    g={ex.submit(get,*j):j for j in jobs}
    for k in c.as_completed(g): save(g[k][0],k.result())
print("done")
