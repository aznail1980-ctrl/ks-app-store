#!/bin/bash
# ════════════════════════════════════════════════════════════
#  KS 앱스토어 — 고친 내용을 사이트에 올리기
#  Finder에서 이 파일을 더블클릭하면 됩니다. 터미널이 어느 폴더에 있든 상관없어요.
#  하는 일: GitHub에 올리기 → 사이트에 새 버전이 보일 때까지 확인(최대 4분)
# ════════════════════════════════════════════════════════════
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")" || exit 1
clear
echo "KS 앱스토어 — 고친 내용을 사이트에 올려요."
echo ""
if ! git push; then
  echo ""
  echo "올리지 못했어요. 인터넷 연결을 확인하고 다시 더블클릭해 주세요."
  read -r -p "Enter를 누르면 이 창이 닫혀요."; exit 1
fi
want=$(grep -o 'APP_VERSION = "[^"]*"' index.html | head -1 | cut -d'"' -f2)
echo ""
echo "올렸어요. 사이트에 반영되는지 확인하는 중이에요 (보통 1~2분)…"
for i in $(seq 1 24); do
  sleep 10
  got=$(curl -s "https://aznail1980-ctrl.github.io/ks-app-store/?nc=$(date +%s)" | grep -o 'APP_VERSION = "[^"]*"' | head -1 | cut -d'"' -f2)
  if [ "$got" = "$want" ]; then
    echo ""
    echo "끝! 사이트에 반영됐어요. (앱 버전 $want)"
    echo "앱스토어를 새로고침하면 바뀐 화면이 보여요."
    read -r -p "Enter를 누르면 이 창이 닫혀요."; exit 0
  fi
done
echo ""
echo "올리기는 됐는데 사이트 반영이 늦어지고 있어요. 5분쯤 뒤 앱스토어를 새로고침해 보세요."
read -r -p "Enter를 누르면 이 창이 닫혀요."
