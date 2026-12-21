"""Compare official pages against manually accepted snapshots. Never promote changed text."""
import hashlib,json,urllib.request as req,urllib.robotparser as rp,urllib.parse as up,datetime,time,re,html,sys,concurrent.futures as cf,threading
from pathlib import Path
from collections import defaultdict
now=datetime.datetime.now(datetime.timezone.utc).isoformat()
load=lambda path:json.loads(Path(path).read_text())
save=lambda path,data:Path(path).write_text(json.dumps(data,indent=2,ensure_ascii=False))
sources=load('data/sources.json')
programmes=load('data/programmes.json')
baseline=load('data/baseline.json')
ua='GradAtlasLinkChecker'
def read(url):
 with req.urlopen(req.Request(url,headers={'User-Agent':ua}),timeout=12) as r:
  b=r.read(5200000)
  if len(b)>=5200000:raise ValueError('over size limit')
  return b,r.url
def summarize(b):
 if b.startswith(b'%PDF'):return hashlib.sha256(b).hexdigest(),['PDF — manual review needed']
 t=b.decode('utf-8','replace')
 t=re.sub(r'<(script|style|nav|footer|header)\b[^>]*>.*?</\1>','',t,flags=re.I|re.S)
 t=html.unescape(re.sub('<[^>]*>','\n',t))
 lines=[' '.join(l.split()) for l in t.splitlines() if len(l.strip())>3]
 if len(t.strip())<80 or re.search(r'not a bot|access denied|verify you are human|checking your browser|just a moment\.\.\.',t,re.I):raise ValueError('manual portal check needed')
 return hashlib.sha256(' '.join(lines).encode()).hexdigest(),[l[:220] for l in lines if re.search(r'2027|IELTS|TOEFL|application period|deadlin|English|tuition|Gebühr|Bewerbungs|ECTS|€|EUR |instruction|uni-assist|VPD',l,re.I)][:45]
groups=defaultdict(list)
for k,s in sources.items():
 if '--missing' in sys.argv and k in baseline:continue
 groups[up.urlsplit(s['url']).netloc].append((k,s['url']))
def group(item):
 domain,urls=item
 rules=rp.RobotFileParser()
 error=None
 try:
  robots=read('https://'+domain+'/robots.txt')[0].decode(errors='ignore')
  rules.parse(robots.splitlines())
 except Exception as e:
  if getattr(e,'code',0) not in (404,410):error='Robots unavailable'
  rules.parse([])
 res={}
 for k,url in urls:
  try:
   if error or not rules.can_fetch(ua,url):raise ValueError(error or 'Robots restriction')
   time.sleep(max(1,rules.crawl_delay(ua) or 0))
   b,final=read(url)
   digest,lines=summarize(b)
   res[k]=dict(hash=digest,signals=lines,final=final)
  except Exception as e:res[k]=dict(error=str(e)[:150])
 return res
with cf.ThreadPoolExecutor(6) as pool:found={k:v for d in pool.map(group,groups.items()) for k,v in d.items()}
save('snapshot.json',found)
if '--initialize' in sys.argv:
 if baseline:raise ValueError('Existing baseline — review changes first')
 save('data/baseline.json',{k:dict(hash=v['hash'],final=v['final']) for k,v in found.items() if 'hash' in v})
report={}
for k,s in found.items():
 old=baseline.get(k,{})
 if s.get('hash') and s['hash']==old.get('hash') and s['final']==old.get('final'):continue
 flags=[]
 for p in programmes:
  fields={
   a:dict(applicants=f['value'],**f['period']) if 'period' in f else f['value']
   for a,f in p['fields'].items() if k in (f['source'],f['value'])
  }
  if fields: flags.append(dict(id=p['id'],university=p['university'],programme=p['name'],previous=fields))
 report[k]=dict(url=sources[k]['url'],records=flags,change=s.get('error') or ('Source changed' if old else 'Baseline pending'),removed=[l for l in old.get('signals',[]) if l not in s.get('signals',[])],detected=[l for l in s.get('signals',[]) if l not in old.get('signals',[])],status='Review required')
save('report.json',dict(scanned=now,issues=report))
print(len(found),'checked,',sum('hash' in v for v in found.values()),'readable,',len(report),'require review or baseline')
