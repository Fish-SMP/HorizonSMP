// Живой статус сервера: онлайн/офлайн + число игроков.
// Источник — GET /api/server/status (backend кэширует 60 с). Обновляется раз в минуту.
// Если backend недоступен — показывается «Статус неизвестен», страница не ломается.
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Users } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const fetchStatus = async () => (await axios.get(`${API}/server/status`)).data;

export const ServerStatus = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["server-status"],
    queryFn: fetchStatus,
    refetchInterval: 60_000,
    enabled: Boolean(process.env.REACT_APP_BACKEND_URL),
  });

  const online = data?.online;
  const known = !isError && typeof online === "boolean";
  const label = isLoading ? "Проверяем сервер…" : !known ? "Статус неизвестен" : online ? "Сервер онлайн" : "Сервер офлайн";
  const dot = !known ? "bg-zinc-400" : online ? "bg-emerald-400" : "bg-red-400";
  const hasPlayers = online && typeof data?.players_online === "number";

  return (
    <div className="inline-flex items-center gap-4 rounded-full border border-white/10 bg-black/40 px-4 py-2 backdrop-blur-md" data-testid="server-status">
      <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-zinc-200" data-testid="server-status-label">
        <span className="relative flex h-2.5 w-2.5">
          {online && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${dot}`} />}
          <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dot}`} />
        </span>
        {label}
      </span>
      {hasPlayers && (
        <span className="flex items-center gap-2 border-l border-white/10 pl-4 font-mono text-xs text-gold" data-testid="server-status-players">
          <Users size={13} />
          {data.players_online}
          {typeof data.players_max === "number" && <span className="text-zinc-400">/ {data.players_max}</span>}
          <span className="text-zinc-400">игроков</span>
        </span>
      )}
    </div>
  );
};