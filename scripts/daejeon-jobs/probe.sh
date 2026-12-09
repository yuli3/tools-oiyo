#!/usr/bin/env bash
# 0단계: 출처별 접근 시험. 상태코드·크기·제목만 출력한다.
UA="Mozilla/5.0 (compatible; OiyoJobsBot/0.1; +https://tools.oiyo.net/)"
while read -r name url; do
  [ -z "$name" ] && continue
  out=$(curl -sL -m 20 -A "$UA" -o /tmp/p.html -w "%{http_code} %{size_download} %{url_effective}" "$url" 2>&1) || out="FAIL $out"
  title=$(grep -o '<title>[^<]*' /tmp/p.html 2>/dev/null | head -1 | cut -c8-80)
  robots=$(curl -s -m 10 -A "$UA" -o /dev/null -w "%{http_code}" "$(echo "$url" | cut -d/ -f1-3)/robots.txt")
  echo "$name | $out | robots:$robots | $title"
done <<'LIST'
daejeon-city https://www.daejeon.go.kr/drh/board/boardNormalList.do?boardId=normal_0096&menuSeq=1631
daejeon-home https://www.daejeon.go.kr/
donggu https://www.donggu.go.kr/
junggu https://www.djjunggu.go.kr/
seogu https://www.seogu.go.kr/
yuseong https://www.yuseong.go.kr/
daedeok https://www.daedeok.go.kr/
cleaneye https://job.cleaneye.go.kr/
gojobs https://www.gojobs.go.kr/apmList.do
alio https://job.alio.go.kr/recruit.do
korea-kr https://www.korea.kr/archive/recruitInfoList.do
nts https://www.nts.go.kr/
nec https://www.nec.go.kr/
djnec https://dj.nec.go.kr/
kostat https://kostat.go.kr/
datago https://www.data.go.kr/
apis-datago https://apis.data.go.kr/
seniorro https://www.seniorro.or.kr/
work24 https://www.work24.go.kr/
dje https://www.dje.go.kr/
moel-dj https://www.moel.go.kr/local/daejeon/
djuc https://www.dcco.kr/
djtc https://www.djet.co.kr/
LIST
