#!/usr/bin/env bash
UA="Mozilla/5.0 (compatible; oiyo-public-jobs/1.0; +https://tools.oiyo.net)"
for u in "offre-emploi/x-reference-2026-2495383/" "offre-emploi/reference-2026-2495383/" "?p=2495383" "offre-emploi/?reference=2026-2495383" ; do
  printf "%s -> " "$u"; curl -sL -A "$UA" -o /tmp/x.html -w '%{http_code} %{url_effective} ' "https://choisirleservicepublic.gouv.fr/$u"; grep -c '2026-2495383' /tmp/x.html; done
curl -sL -A "$UA" -o /dev/null -w '%{http_code}\n' "https://www.usajobs.gov/job/826299600"
