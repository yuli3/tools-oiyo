#!/usr/bin/env bash
# 0단계: 출처별 접근 시험. 페이지를 probe-out/에 저장한다. 줄 형식: 이름 URL [POST데이터]
UA="Mozilla/5.0 (compatible; OiyoJobsBot/0.1; +https://tools.oiyo.net/)"
mkdir -p probe-out
while read -r name url data; do
  [ -z "$name" ] && continue
  if [ -n "$data" ]; then
    out=$(curl -sL -m 25 -A "$UA" -X POST --data "$data" -o "probe-out/$name.html" -w "%{http_code} %{size_download}" "$url" 2>&1) || out="FAIL $out"
  else
    out=$(curl -sL -m 25 -A "$UA" -o "probe-out/$name.html" -w "%{http_code} %{size_download}" "$url" 2>&1) || out="FAIL $out"
  fi
  echo "$name | $out" | tee -a probe-out/_status.txt
  sleep 1
done < scripts/daejeon-jobs/probe-urls.txt
