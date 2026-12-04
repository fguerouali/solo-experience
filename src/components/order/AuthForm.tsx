import { useState, type FormEvent } from "react";
import { api, ApiError, normalizePhone } from "../../lacaisse/api";
import { useOrder } from "../../lacaisse/OrderContext";
import { Field, PrimaryButton } from "./Sheet";

type Mode = "login" | "register" | "verify";

/** Connexion / inscription client La Caisse (code WhatsApp ou e-mail) */
export function AuthForm({ onDone }: { onDone: () => void }) {
  const { oc, menu, login } = useOrder();
  const indicatif = menu?.indicatif || "212";
  const [mode, setMode] = useState<Mode>("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const channel = menu?.whatsappOtp === false ? "email" : "whatsapp";

  const local = phone.replace(/\D/g, "").replace(/^0+/, "");
  const phoneOk = local.length >= 8 && local.length <= 12;
  const identifier = phone.includes("@") ? phone.trim() : normalizePhone(phone, indicatif);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : oc.error);
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mode === "login") {
      if (!phone.includes("@") && !phoneOk) return setError(oc.invalidPhone);
      run(async () => {
        const r = await login(identifier, password);
        if (r.ok) return onDone();
        if (r.notFound) {
          setMode("register");
          setPassword("");
        }
        setError(r.message);
      });
    } else if (mode === "register") {
      if (!phoneOk) return setError(oc.invalidPhone);
      if (password !== confirm) return setError(oc.passwordsDiffer);
      run(async () => {
        const r = await api.register({
          telephone: normalizePhone(phone, indicatif),
          full_name: name.trim(),
          email: email.trim(),
          password,
          delivery_method: channel,
        });
        if (r.status === true && r.token) {
          setOtpToken(r.token);
          setMode("verify");
        } else setError(r.message || oc.error);
      });
    } else {
      run(async () => {
        const r = await api.verifyOtp(otp, otpToken);
        if (r.result !== true) return setError(r.message || oc.error);
        const l = await login(normalizePhone(phone, indicatif), password);
        if (l.ok) onDone();
        else {
          setMode("login");
          setError(l.message);
        }
      });
    }
  };

  const title = mode === "login" ? oc.loginTitle : mode === "register" ? oc.registerTitle : oc.verifyTitle;

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white">{title}</h2>
      {mode === "login" ? <p className="text-[13px] text-white/55">{oc.loginLead}</p> : null}

      {mode === "verify" ? (
        <>
          <p className="text-[13px] text-white/55">{oc.otpSent(channel === "whatsapp" ? "WhatsApp" : "e-mail")}</p>
          <Field
            label={oc.code}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            autoFocus
          />
        </>
      ) : (
        <>
          <label className="block">
            <span className="text-[11px] tracking-[0.18em] text-white/45 uppercase">{oc.phone}</span>
            <div className="mt-2 flex rounded-xl border border-white/15 bg-white/[0.03] focus-within:border-white/50">
              <span className="border-e border-white/10 px-3 py-3 text-[15px] text-white/55" dir="ltr">
                +{indicatif}
              </span>
              <input
                name="phone"
                type="tel"
                dir="ltr"
                autoComplete="tel-national"
                placeholder="6 12 34 56 78"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-transparent px-3 py-3 text-[15px] text-white placeholder:text-white/30 focus:outline-none"
                autoFocus
              />
            </div>
          </label>
          {mode === "register" ? (
            <>
              <Field label={oc.name} name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <Field label={oc.email} name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </>
          ) : null}
          <Field
            label={oc.password}
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {mode === "register" ? (
            <Field
              label={oc.confirmPassword}
              name="confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          ) : null}
        </>
      )}

      {error ? (
        <p role="alert" className="text-[13px] text-red-300">
          {error}
        </p>
      ) : null}

      <PrimaryButton
        type="submit"
        disabled={
          busy ||
          (mode === "login" && (!phone || !password)) ||
          (mode === "register" && (name.trim().length < 3 || !email.includes("@") || password.length < 8)) ||
          (mode === "verify" && otp.length !== 4)
        }
      >
        {mode === "login" ? oc.login : mode === "register" ? oc.register : oc.verify}
      </PrimaryButton>

      {mode !== "verify" ? (
        <button
          type="button"
          className="focus-ring w-full text-center text-[13px] text-white/55 underline-offset-4 hover:text-white hover:underline"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login" ? oc.noAccount : oc.haveAccount}
        </button>
      ) : null}
    </form>
  );
}
