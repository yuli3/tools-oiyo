#!/usr/bin/env bash
# 다른 나라 공공 채용 출처 탐색(임시). 결과만 로그에 찍는다.
UA="Mozilla/5.0 (compatible; oiyo-public-jobs/1.0; +https://tools.oiyo.net)"
hr(){ echo; echo "==================== $1"; }
hr "FR data.gouv dataset"
curl -sL -A "$UA" "https://www.data.gouv.fr/api/1/datasets/les-offres-diffusees-sur-choisir-le-service-public/" | python3 -c "
import json,sys;d=json.load(sys.stdin)
print(d.get('frequency'),d.get('last_update'))
for r in d['resources'][:9]: print(r['title'],r['format'],r.get('last_modified'),r['url'])" | tee /tmp/fr.txt
U=$(grep -m1 -o 'https://[^ ]*\.csv' /tmp/fr.txt)
echo "head of $U"; curl -sL -A "$UA" -r 0-40000 "$U" | head -c 6000; echo
hr "FR CSP site"
curl -sL -A "$UA" -o /tmp/csp.html -w '%{http_code} %{size_download}\n' "https://choisirleservicepublic.gouv.fr/nos-offres/"
grep -o 'https\?://[^"'"'"' ]*\(api\|json\|feed\|rss\)[^"'"'"' ]*' /tmp/csp.html | sort -u | head -20
grep -o '<a [^>]*href="[^"]*offre[^"]*"' /tmp/csp.html | head -5
curl -sL -A "$UA" -w '\n%{http_code}\n' "https://choisirleservicepublic.gouv.fr/feed/" | head -c 1500
curl -sL -A "$UA" -w '\n%{http_code}\n' "https://choisirleservicepublic.gouv.fr/wp-json/wp/v2/types" | head -c 1500
hr "DE service.bund.de RSS"
curl -sL -A "$UA" -w '\n%{http_code}\n' "https://www.service.bund.de/Content/Globals/Functions/RSSFeed/RSSGenerator_Stellen.xml" | head -c 3000
hr "DE interamt"
curl -sL -A "$UA" -o /tmp/ia.html -w '%{http_code} %{size_download}\n' "https://interamt.de/koop/app/trefferliste"
grep -o '[^"]*\(rss\|xml\|api\)[^"]*' /tmp/ia.html | sort -u | head
hr "DE arbeitsagentur"
curl -s -A "$UA" -H 'X-API-Key: jobboerse-jobsuche' -w '\n%{http_code}\n' "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobs?was=Verwaltung&wo=Berlin&size=2" | head -c 2500
hr "US historicjoa (no key)"
curl -s -A "$UA" -w '\n%{http_code}\n' "https://data.usajobs.gov/api/historicjoa?StartPositionOpenDate=12-01-2026&EndPositionOpenDate=12-08-2026" | head -c 3000
hr "TW DGPA 事求人"
curl -sL -A "$UA" -w '\n%{http_code}\n' "https://web3.dgpa.gov.tw/WANT03FRONT/AP/WANTF00003.aspx?GETJOB=Y" | head -c 3000
hr "UK civil service jobs"
curl -sL -A "$UA" -o /tmp/uk.html -w '%{http_code} %{size_download}\n' "https://www.civilservicejobs.service.gov.uk/csr/index.cgi"
grep -io '[^"]*\(rss\|feed\|xml\)[^"]*' /tmp/uk.html | sort -u | head
hr "AU APSjobs"
curl -sL -A "$UA" -o /tmp/au.html -w '%{http_code} %{size_download}\n' "https://www.apsjobs.gov.au/s/job-search"
hr "CA jobs.gc.ca"
curl -sL -A "$UA" -o /tmp/ca.html -w '%{http_code} %{size_download}\n' "https://emploisfp-psjobs.cfp-psc.gc.ca/psrs-srfp/applicant/page2440?fromMenu=true&toggleLanguage=en"
grep -io '[^"]*\(rss\|feed\|xml\)[^"]*' /tmp/ca.html | sort -u | head
hr "JP 人事院 国家公務員 採用情報"
curl -sL -A "$UA" -o /tmp/jp.html -w '%{http_code} %{size_download}\n' "https://www.jinji.go.jp/saiyo/saiyo.html"
