#!/bin/bash
# 가족용 상금헌터 후보 갱신 (Hermes no_agent 작업, 월·목 12:50 KST, 2026-12-15 Claude). 모델 호출 없음.
# company-brain projects/prize-hunter/candidates.md (contest-scout 가 12:30에 올림)를 읽어
# tools-oiyo src/data/family-prize-candidates.json 을 고치고 main 에 올린다. 그러면 /family/ 가 다시 빌드된다.
# 자기 클론만 쓴다(~/.hermes/oiyo-family-sync). ~/coding 은 읽지도 쓰지도 않는다.
# 설치: 이 파일을 ~/.hermes/scripts/ 에 복사하고 hermes cron 에 등록. 종료 코드: 1 준비·변환, 3 커밋, 4 푸시.
set -u
BASE="$HOME/.hermes/oiyo-family-sync"
LOG="$HOME/.hermes/logs/oiyo-family-sync.log"
NODE="${OIYO_NODE:-node}"
DAY=$(TZ=Asia/Seoul date +%F)
mkdir -p "$BASE" "$(dirname "$LOG")"
exec 3>&1 >>"$LOG" 2>&1
echo "== $DAY $(date +%T)"
say() { echo "$*"; echo "$*" >&3; }

fresh() { # fresh <이름> : 얕은 클론을 main 최신으로
  local d="$BASE/$1"
  if [ ! -d "$d/.git" ]; then
    git clone -q --depth 1 --branch main "https://github.com/yuli3/$1.git" "$d" || return 1
  fi
  git -C "$d" fetch -q --depth 1 origin main && git -C "$d" checkout -q -B sync FETCH_HEAD
}
fresh oiyo-company-brain || { say "가족 후보 실패: company-brain 받기"; exit 1; }
fresh tools-oiyo || { say "가족 후보 실패: tools-oiyo 받기"; exit 1; }

T="$BASE/tools-oiyo"
F=src/data/family-prize-candidates.json
"$NODE" "$T/scripts/sync-family-candidates.mjs" "$BASE/oiyo-company-brain/projects/prize-hunter/candidates.md" "$T/$F" || { say "가족 후보 실패: 변환. 로그 $LOG"; exit 1; }

cd "$T" || exit 1
git add -- "$F"
if git diff --cached --quiet; then echo "바뀐 것 없음"; exit 0; fi
AGENT_SESSION=hermes-family-sync git -c user.name="${GIT_AUTHOR_NAME:-yuli3}" commit -q -m "chore(family): 상금헌터 후보 갱신 ($DAY, Hermes)" || { say "가족 후보 실패: 커밋"; exit 3; }
for i in 1 2 3; do
  git push -q origin HEAD:main && { say "가족 후보 올림 $(git rev-parse --short HEAD)"; exit 0; }
  git fetch -q --depth 1 origin main && git rebase -q FETCH_HEAD || { git rebase --abort; break; }
done
say "가족 후보 실패: 푸시. 로그 $LOG"; exit 4
