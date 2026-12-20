"""Record only the specified checked page digests, after human review."""
import sys, json, pathlib
def load(path):
    return json.loads(pathlib.Path(path).read_text())
p=pathlib.Path('data/baseline.json')
baseline=load(p)
observed=load('snapshot.json')
sources=load('data/sources.json')
if len(sys.argv)<2:
    raise SystemExit('Pass at least one reviewed source ID')
for key in sys.argv[1:]:
    if key not in sources or not observed.get(key,{}).get('hash'):
        raise SystemExit('Missing or unreadable source '+key)
    baseline[key]={field: observed[key][field] for field in ('hash','final')}
p.write_text(json.dumps(baseline, indent=2))
