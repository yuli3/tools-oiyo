#!/usr/bin/env bash
# 0단계: 출처별 접근 시험. 페이지와 robots.txt를 probe-out/에 저장한다.
UA="Mozilla/5.0 (compatible; OiyoJobsBot/0.1; +https://tools.oiyo.net/)"
mkdir -p probe-out
while read -r name url; do
  [ -z "$name" ] && continue
  out=$(curl -sL -m 25 -A "$UA" -o "probe-out/$name.html" -w "%{http_code} %{size_download} %{url_effective}" "$url" 2>&1) || out="FAIL $out"
  base=$(echo "$url" | cut -d/ -f1-3)
  curl -sL -m 10 -A "$UA" -o "probe-out/$name.robots.txt" "$base/robots.txt"
  echo "$name | $out"
done < scripts/daejeon-jobs/probe-urls.txt
