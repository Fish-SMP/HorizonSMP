// Кнопка «скопировать адрес сервера». Адрес берётся из config/site.js.
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { SERVER } from "@/config/site";

export const CopyIpButton = ({ testId = "copy-ip-button", compact = false }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SERVER.address);
    } catch {
      // запасной вариант для старых браузеров
      const ta = document.createElement("textarea");
      ta.value = SERVER.address;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    toast.success("Адрес скопирован", { description: SERVER.address });
    setTimeout(() => setCopied(false), 1800);
  };

  if (compact) {
    return (
      <button
        onClick={copy}
        data-testid={testId}
        className="group inline-flex items-center gap-2 rounded-full border border-gold/30 px-4 py-2 font-mono text-xs text-gold transition-colors duration-300 hover:bg-gold hover:text-black"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {SERVER.address}
      </button>
    );
  }

  return (
    <button
      onClick={copy}
      data-testid={testId}
      className="group relative inline-flex items-stretch overflow-hidden rounded-sm border border-gold/40 bg-black/40 backdrop-blur-md transition-[border-color,transform] duration-300 hover:border-gold active:scale-[0.98]"
    >
      <span className="flex flex-col items-start px-5 py-3 text-left">
        <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-zinc-400">Адрес сервера</span>
        <span className="font-mono text-base sm:text-lg text-white" data-testid="server-address">{SERVER.address}</span>
      </span>
      <span className="flex items-center gap-2 bg-gold px-5 font-display text-xs font-bold uppercase tracking-wider text-black transition-colors duration-300 group-hover:bg-gold-bright">
        {copied ? <Check size={16} /> : <Copy size={16} />}
        <span className="hidden sm:inline">{copied ? "Готово" : "Копировать"}</span>
      </span>
    </button>
  );
};