#!/usr/bin/env bash
UA="Mozilla/5.0 (compatible; oiyo-public-jobs/1.0; +https://tools.oiyo.net)"
hr(){ echo; echo "==================== $1"; }
hr "US historicjoa sample"
curl -s -A "$UA" "https://data.usajobs.gov/api/historicjoa?StartPositionOpenDate=12-07-2026&EndPositionOpenDate=12-08-2026" | python3 -c "
import json,sys;d=json.load(sys.stdin);print(d['paging']['metadata']);x=d['data'][0];print(json.dumps(x,indent=0)[:3500])
import collections;print(collections.Counter(len(z.get('PositionLocations') or z.get('positionLocations') or []) for z in d['data']).most_common(5))"
hr "US historicjoa open now (close>=today, opened last 60d) count"
curl -s -A "$UA" "https://data.usajobs.gov/api/historicjoa?StartPositionCloseDate=12-09-2026&EndPositionCloseDate=12-31-2027" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['paging']['metadata'])"
hr "FR CSV full header"
U=https://static.data.gouv.fr/resources/les-offres-diffusees-sur-choisir-le-service-public/20261123-070111/offres-datagouv-20261122.csv
curl -sL -A "$UA" -r 0-3000 "$U" | head -1 | tr ';' '\n' | nl
curl -sL -A "$UA" -o /tmp/fr.csv "$U"; ls -la /tmp/fr.csv
python3 - <<'PY'
import csv,datetime,collections
rows=list(csv.DictReader(open('/tmp/fr.csv',encoding='utf-8-sig'),delimiter=';'))
print('rows',len(rows))
k='Date de fin de publication par défaut'
def d(s):
  try: return datetime.datetime.strptime(s,'%d/%m/%Y').date()
  except: return None
t=datetime.date(2026,12,9)
open_=[r for r in rows if d(r.get(k,'')) and d(r[k])>=t]
print('open',len(open_))
print(collections.Counter(r['Versant'] for r in open_).most_common())
print(collections.Counter(r['Localisation du poste'] for r in open_).most_common(15))
print(sum(1 for r in open_ if not r['Localisation du poste']))
print(collections.Counter(d(r['Date de première publication']).isoformat()[:7] if d(r['Date de première publication']) else '' for r in rows).most_common(14))
r=open_[0]; print({a:(b or '')[:120] for a,b in r.items()})
PY
hr "FR talent-soft RSS list"
curl -sL -A "$UA" "https://place-ep-recrute.talent-soft.com//offre-de-emploi/tous-les-flux-rss.aspx" -o /tmp/rss.html -w '%{http_code} %{size_download}\n'
grep -o 'href="[^"]*rss[^"]*"' /tmp/rss.html | sort -u | head -20
F=$(grep -o 'href="[^"]*\.xml[^"]*"\|href="[^"]*rss\.aspx[^"]*"' /tmp/rss.html | head -1 | sed 's/href="//;s/"$//'); echo "FEED $F"
hr "FR CSP list page item"
curl -sL -A "$UA" "https://choisirleservicepublic.gouv.fr/nos-offres/page/2/" -o /tmp/p2.html -w '%{http_code} %{size_download}\n'
grep -o 'href="https://choisirleservicepublic.gouv.fr/offre-emploi/[^"]*"' /tmp/p2.html | sort -u | wc -l
grep -o 'fr-pagination__link[^>]*href="[^"]*page/[0-9]*/"' /tmp/p2.html | tail -2
python3 - <<'PY'
import re;s=open('/tmp/p2.html',encoding='utf-8',errors='ignore').read()
i=s.find('/offre-emploi/');print(re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' | ',s[i-1500:i+2500]))[:2500])
PY
hr "DE service.bund.de job search html"
curl -sL -A "$UA" "https://service.bund.de/Content/DE/Stellen/Suche/Formular.html?nn=4642046&resultsPerPage=100" -o /tmp/de.html -w '%{http_code} %{size_download}\n'
python3 - <<'PY'
import re;s=open('/tmp/de.html',encoding='utf-8',errors='ignore').read()
i=s.find('stellenangebote-detail');print(re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' | ',s[i-300:i+2500]))[:2000])
print(re.findall(r'Treffer[^<]{0,80}',s)[:3])
PY
curl -sL -A "$UA" "https://service.bund.de/stellenangebote/stellenangebote-detail/mitarbeit-zollzahlstelle" -o /tmp/dd.html -w '%{http_code} %{size_download}\n'
python3 - <<'PY'
import re;s=open('/tmp/dd.html',encoding='utf-8',errors='ignore').read()
t=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' | ',s));i=t.find('Arbeitsort');print(t[i-800:i+1200] if i>0 else t[:1500])
PY
