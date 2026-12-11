/** Shared app-level feedback bridge for places outside Vue setup contexts. */
export function notifyApp(message, severity = "info", summary) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ohda:toast", {
    detail: { severity, summary: summary || ({ success: "تم", error: "خطأ", warn: "تنبيه", info: "معلومة" }[severity] || "معلومة"), detail: String(message || ""), life: 4500 }
  }));
}
