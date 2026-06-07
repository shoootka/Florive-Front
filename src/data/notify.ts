export function notify(text: string) {
  window.dispatchEvent(
    new CustomEvent("notify", { detail: text })
  );
}