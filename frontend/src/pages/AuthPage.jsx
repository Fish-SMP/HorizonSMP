import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/motion/Reveal";
import { useAuth } from "@/context/AuthContext";

export default function AuthPage() {
  const { login, register, verify, resendCode, user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async (action) => {
    setLoading(true);
    try { await action(); }
    catch (error) { toast.error(error.response?.data?.detail || "Не удалось выполнить запрос"); }
    finally { setLoading(false); }
  };

  if (user) return <main className="mx-auto max-w-4xl px-5 pt-36 text-white sm:px-10"><h1 className="font-display text-2xl">Вы уже вошли в аккаунт</h1><Link className="mt-5 inline-block text-gold" to="/profile">Перейти в профиль →</Link></main>;

  return (
    <main className="mx-auto max-w-4xl px-5 sm:px-10" data-testid="account-auth-page">
      <PageHeader eyebrow="Аккаунт HORIZON" title={["Личный кабинет"]} subtitle="Войдите или создайте аккаунт, чтобы хранить покупки и кейсы в одном месте." />
      <section className="mx-auto max-w-lg border border-white/10 bg-[#0E1117] p-6 sm:p-8">
        {mode !== "verify" && <div className="mb-6 grid grid-cols-2 border-b border-white/10">
          <button onClick={() => setMode("login")} className={`py-3 font-mono text-xs uppercase tracking-widest ${mode === "login" ? "border-b-2 border-gold text-gold" : "text-zinc-500"}`}>Вход</button>
          <button onClick={() => setMode("register")} className={`py-3 font-mono text-xs uppercase tracking-widest ${mode === "register" ? "border-b-2 border-gold text-gold" : "text-zinc-500"}`}>Регистрация</button>
        </div>}
        {mode !== "verify" && <form className="space-y-4" onSubmit={(event) => {
          event.preventDefault();
          if (mode === "login") run(async () => { await login(email, password); toast.success("Вход выполнен"); navigate("/profile"); });
          else run(async () => { await register(email, password, nickname); setMode("verify"); toast.success("Код отправлен на почту"); });
        }}>
          {mode === "register" && <label className="block text-xs text-zinc-400">Ник Minecraft<input required value={nickname} onChange={(e) => setNickname(e.target.value)} minLength={3} maxLength={16} pattern="[A-Za-z0-9_]{3,16}" placeholder="Steve" className="mt-2 w-full border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-gold/60" /></label>}
          <label className="block text-xs text-zinc-400">Электронная почта<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-2 w-full border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-gold/60" /></label>
          <label className="block text-xs text-zinc-400">Пароль<input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={72} className="mt-2 w-full border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-gold/60" /></label>
          <button disabled={loading} className="pixel-btn flex w-full items-center justify-center gap-2 bg-gold py-4 font-display text-xs font-bold uppercase text-black disabled:opacity-50">{loading && <Loader2 size={15} className="animate-spin" />}{mode === "login" ? "Войти" : "Создать аккаунт"}</button>
        </form>}
        {mode === "login" && <button type="button" onClick={() => run(async () => { await resendCode(email); setMode("verify"); toast.success("Если аккаунт ожидает подтверждения, код отправлен"); })} className="mt-4 text-xs text-gold underline">Запросить код подтверждения почты</button>}
        <p className="mt-5 text-xs leading-relaxed text-zinc-500">Для регистрации потребуется подтвердить почту. Пароль хранится в виде защищённого хеша.</p>
      </section>
      {mode === "verify" && (
        <section className="mx-auto mt-5 max-w-lg border border-gold/30 bg-gold/5 p-6">
          <ShieldCheck className="mb-3 text-gold" />
          <h2 className="font-display text-lg font-bold text-white">Подтвердите почту</h2>
          <p className="mt-2 text-sm text-zinc-400">Введите шестизначный код из письма для {email}.</p>
          <form className="mt-4 flex gap-2" onSubmit={(event) => { event.preventDefault(); run(async () => { await verify(email, code); toast.success("Почта подтверждена"); navigate("/profile"); }); }}>
            <input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="000000" className="min-w-0 flex-1 border border-white/10 bg-black/40 px-4 py-3 font-mono text-lg tracking-[0.3em] text-white" />
            <button disabled={loading} className="bg-gold px-5 text-black"><Mail size={18} /></button>
          </form>
          <button onClick={() => run(async () => { await resendCode(email); toast.success("Если аккаунт ожидает подтверждения, новый код отправлен"); })} className="mt-4 text-xs text-gold underline">Отправить код повторно</button>
        </section>
      )}
    </main>
  );
}
