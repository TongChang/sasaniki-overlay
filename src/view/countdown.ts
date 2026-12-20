/** 開始前のカウントダウン */
const pad = (n: number) => String(n).padStart(2, '0');

export function startCountdown(el: HTMLElement, minutes: number, doneText: string) {
  const end = Date.now() + minutes * 60_000;
  const tick = () => {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    el.textContent = left > 0 ? `${pad(Math.floor(left / 60))}:${pad(left % 60)}` : doneText;
    if (left === 0) clearInterval(timer);
  };
  const timer = setInterval(tick, 250);
  tick();
}
