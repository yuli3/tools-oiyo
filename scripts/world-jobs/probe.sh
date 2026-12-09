#!/usr/bin/env bash
UA="Mozilla/5.0 (compatible; oiyo-public-jobs/1.0; +https://tools.oiyo.net)"
curl -sL -A "$UA" "https://choisirleservicepublic.gouv.fr/nos-offres/" -o /tmp/p1.html
grep -o 'href="https://choisirleservicepublic.gouv.fr/offre-emploi/[^"]*"' /tmp/p1.html | sort -u | head -5
grep -o 'Référence[^<]\{0,80\}' /tmp/p1.html | head -3
L=$(grep -o 'https://choisirleservicepublic.gouv.fr/offre-emploi/[^"]*' /tmp/p1.html | head -1)
curl -sL -A "$UA" "$L" -o /tmp/o.html; python3 -c "
import re;s=open('/tmp/o.html',encoding='utf-8',errors='ignore').read();t=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' | ',s))
for k in ['Référence','Date limite','Localisation','Versant','Employeur']:
  i=t.find(k);print(k,'=>',t[i:i+200] if i>=0 else None)"
for q in "s=O033260101000001" "keyword=INRAE-OT-28063" "mots-cles=MEF_2025-27740"; do echo "Q $q"; curl -sL -A "$UA" "https://choisirleservicepublic.gouv.fr/nos-offres/?$q" | grep -o 'offres* d.emploi trouvée' -B0 | head -1; curl -sL -A "$UA" "https://choisirleservicepublic.gouv.fr/nos-offres/?$q" | grep -o '[0-9]* | offres\|<span[^>]*>[0-9 ]*</span>[^<]*offre' | head -2; done
curl -sL -A "$UA" "https://choisirleservicepublic.gouv.fr/nos-offres/filtres/mot-cles/MEF_2025-27740/" -o /tmp/q.html -w '%{http_code}\n'; grep -o '[0-9 ]* *offres\? d.emploi trouvées\?' /tmp/q.html | head -2
grep -o 'name="[^"]*"' /tmp/p1.html | sort -u | head -30
grep -o 'action="[^"]*"' /tmp/p1.html | sort -u | head
