// WHY 2026-12-22: 카카오톡·인스타그램 같은 앱 안 브라우저와 일부 iOS Safari는 navigator.clipboard를 막아요.
// 전에는 막히면 아무 표시도 없어서 단추가 고장 난 것처럼 보였어요. 옛 방식으로 한 번 더 해 보고 결과를 알려요.
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.readOnly = true;
    box.className = "fixed top-0 left-0 opacity-0";
    document.body.appendChild(box);
    box.focus({ preventScroll: true });
    box.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    box.remove();
    return ok;
  }
}

/** 파일 저장. 주소를 바로 지우면 iOS Safari에서 저장이 끊길 수 있어 1분 뒤에 지워요. */
export function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
