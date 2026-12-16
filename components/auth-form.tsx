"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { Link } from "@/i18n/navigation";
import type { AuthState } from "@/lib/actions";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-6 w-full rounded-full bg-[#0066cc] px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
    >
      {label}
    </button>
  );
}

function EyeIcon({ slashed }: { slashed: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      {slashed ? (
        <>
          <path d="M3 3l18 18" strokeLinecap="round" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" strokeLinecap="round" />
          <path
            d="M9.9 5.1A10.8 10.8 0 0 1 12 5c5 0 9.3 3.1 11 7a11.6 11.6 0 0 1-4.8 5.4M6.1 6.1C4.2 7.4 2.7 9.1 2 12c1.7 3.9 6 7 10 7 1.3 0 2.5-.2 3.6-.7"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

function PasswordField({
  id,
  name,
  label,
  autoComplete,
  passwordRules,
  visible,
  showLabel,
  hideLabel,
  onToggle,
  describedBy,
  rule,
  ruleMet,
  onValue,
}: {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  passwordRules?: string;
  visible: boolean;
  showLabel?: string;
  hideLabel?: string;
  onToggle?: () => void;
  describedBy?: string;
  rule?: string;
  ruleMet?: boolean;
  onValue?: (value: string) => void;
}) {
  return (
    <div className="block text-sm">
      <label htmlFor={id} className="text-[#6e6e73]">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          passwordrules={passwordRules}
          minLength={8}
          required
          aria-describedby={describedBy}
          onChange={onValue ? (event) => onValue(event.target.value) : undefined}
          className={
            onToggle
              ? "w-full rounded-2xl border border-black/10 py-3 pr-14 pl-4"
              : "w-full rounded-2xl border border-black/10 px-4 py-3"
          }
        />
        {onToggle && showLabel && hideLabel ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label={visible ? hideLabel : showLabel}
            className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center text-[#6e6e73]"
          >
            <EyeIcon slashed={visible} />
          </button>
        ) : null}
      </div>
      {rule && describedBy ? (
        <p id={describedBy} className="mt-2 text-sm text-[#6e6e73]">
          {ruleMet ? (
            <span aria-hidden className="text-[#248a3d]">
              ✓{" "}
            </span>
          ) : null}
          {rule}
        </p>
      ) : null}
    </div>
  );
}

export function AuthForm({
  action,
  title,
  submitLabel,
  emailLabel,
  passwordLabel,
  confirmPasswordLabel,
  showPasswordLabel,
  hidePasswordLabel,
  passwordRule,
  forgotHref,
  forgotLabel,
  switchHref,
  switchLabel,
  accountChoice,
  errors,
}: {
  action: (state: AuthState, formData: FormData) => Promise<AuthState>;
  title: string;
  submitLabel: string;
  emailLabel?: string;
  passwordLabel: string;
  confirmPasswordLabel?: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  passwordRule?: string;
  forgotHref?: string;
  forgotLabel?: string;
  switchHref?: string;
  switchLabel?: string;
  accountChoice?: {
    legend: string;
    newcomer: string;
    coordinator: string;
    organisation: string;
  };
  errors: Record<string, string>;
}) {
  const [state, formAction] = useActionState(action, null);
  const [kind, setKind] = useState("");
  const [passwordValue, setPasswordValue] = useState("");
  const [visible, setVisible] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function hidePassword() {
    setVisible(false);
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }

  function togglePassword() {
    if (visible) {
      hidePassword();
      return;
    }
    setVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      setVisible(false);
      hideTimer.current = null;
    }, 5000);
  }

  useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    hidePassword();
    if (!confirmPasswordLabel) return;
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    if (password !== confirmPassword) {
      event.preventDefault();
      setClientError("mismatch");
      return;
    }
    setClientError(null);
  }

  const errorKey = clientError ?? state?.error;
  const autoComplete = confirmPasswordLabel ? "new-password" : "current-password";

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
      <form action={formAction} onSubmit={onSubmit} className="mt-8 space-y-4">
        {accountChoice ? (
          <fieldset>
            <legend className="text-sm text-[#6e6e73]">{accountChoice.legend}</legend>
            <label className="mt-3 flex min-h-11 items-center gap-3 text-sm">
              <input
                type="radio"
                name="accountType"
                value="newcomer"
                required
                checked={kind === "newcomer"}
                onChange={() => setKind("newcomer")}
              />
              <span>{accountChoice.newcomer}</span>
            </label>
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input
                type="radio"
                name="accountType"
                value="coordinator"
                checked={kind === "coordinator"}
                onChange={() => setKind("coordinator")}
              />
              <span>{accountChoice.coordinator}</span>
            </label>
            {kind === "coordinator" ? (
              <label className="mt-3 block text-sm">
                <span className="text-[#6e6e73]">{accountChoice.organisation}</span>
                <input
                  name="organisation"
                  required
                  maxLength={120}
                  autoComplete="organization"
                  className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3"
                />
              </label>
            ) : null}
          </fieldset>
        ) : null}
        {emailLabel ? (
          <label className="block text-sm">
            <span className="text-[#6e6e73]">{emailLabel}</span>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              required
              className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3"
            />
          </label>
        ) : null}
        <PasswordField
          id="password"
          name="password"
          label={passwordLabel}
          autoComplete={autoComplete}
          passwordRules={confirmPasswordLabel ? "minlength: 8;" : undefined}
          visible={visible}
          showLabel={showPasswordLabel}
          hideLabel={hidePasswordLabel}
          onToggle={togglePassword}
          describedBy={passwordRule ? "password-rule" : undefined}
          rule={passwordRule}
          ruleMet={passwordValue.length >= 8}
          onValue={passwordRule ? setPasswordValue : undefined}
        />
        {confirmPasswordLabel ? (
          <PasswordField
            id="confirmPassword"
            name="confirmPassword"
            label={confirmPasswordLabel}
            autoComplete="new-password"
            passwordRules="minlength: 8;"
            visible={visible}
          />
        ) : null}
        {errorKey ? <p className="text-sm text-[#ff3b30]">{errors[errorKey]}</p> : null}
        {forgotHref && forgotLabel ? (
          <Link href={forgotHref} className="inline-block text-sm text-[#0066cc]">
            {forgotLabel}
          </Link>
        ) : null}
        <SubmitButton label={submitLabel} />
      </form>
      {switchHref && switchLabel ? (
        <Link href={switchHref} className="mt-6 inline-block text-sm text-[#0066cc]">
          {switchLabel}
        </Link>
      ) : null}
    </main>
  );
}
