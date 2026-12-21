"""Convert scraped data to deterministic, independently sized JSON source files."""
import json
from pathlib import Path
from scrape_details import faq,resources
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'src/data/details.json').read_text())
# The source sometimes appends "horas" to placeholder strings. Preserve
# pending status but remove empty dashes, rather than displaying false hours.
for d in data['courses'].values():
    d['sections']=[s for s in d['sections'] if s['body'].strip().lower() not in {'- horas','– horas','— horas'}]
data['faq']=faq()
data['resources']=resources()
out=root/'src/data/details'
out.mkdir(exist_ok=True)
for p in out.glob('*.json'):p.unlink()
def write(name,obj):
    (out/name).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n')
for kind in ['courses','institutions']:
    entries=sorted(data[kind].items())
    # Fixed small chunks to allow future incremental backend migration.
    for i in range(0,len(entries),25):
        write(f'{kind}-{i//25:02}.json',{kind:dict(entries[i:i+25])})
write('meta.json',{k:data[k] for k in ['faq','resources','errors']})
print('Details:',len(data['courses']),len(data['institutions']),'FAQ:',len(data['faq']),'errors:',len(data['errors']))
