"use client";

import { useEffect, useRef, useState } from "react";
import { AlertIcon, ArrowRight, CheckIcon, SpinnerIcon } from "./Icons";
import styles from "./PlaytestForm.module.css";

const PLATFORMS = [
  { id: "pc", label: "PC / Windows", note: "Steam key" },
  { id: "steamdeck", label: "Steam Deck", note: "Proton verified" },
  { id: "mac", label: "Mac", note: "Apple silicon" },
];

type Status = "idle" | "submitting" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function PlaytestForm() {
  const [email, setEmail] = useState("");
  const [platform, setPlatform] = useState("pc");
  const [status, setStatus] = useState<Status>("idle");
  const [fieldError, setFieldError] = useState("");
  const [relayError, setRelayError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [submittedPlatform, setSubmittedPlatform] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();

    if (!EMAIL_PATTERN.test(value)) {
      setFieldError("That address doesn't parse. Use the mailbox a build key should reach.");
      setStatus("idle");
      emailRef.current?.focus();
      return;
    }

    setFieldError("");
    setRelayError("");
    setStatus("submitting");

    try {
      const response = await fetch("/api/playtest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, platform }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setRelayError(payload?.error || "The relay rejected the request. Check the address and send it again.");
        setStatus("error");
        return;
      }

      setSubmittedEmail(value);
      setSubmittedPlatform(PLATFORMS.find((entry) => entry.id === platform)?.label ?? platform);
      setStatus("success");
    } catch {
      setRelayError("The relay dropped the request. Nothing was queued — retry when the link is back.");
      setStatus("error");
    }
  };

  const reset = () => {
    setStatus("idle");
    setEmail("");
    setFieldError("");
    setRelayError("");
  };

  if (status === "success") {
    return (
      <div className={`${styles.panel} panel`} id="access-form">
        <div className={styles.panelHead}>
          <p className="micro">Access request // wave 04</p>
          <span className="chip chip--live">Received</span>
        </div>
        <div className={styles.success} role="status">
          <span className={styles.successIcon} aria-hidden="true">
            <CheckIcon size={20} />
          </span>
          <h3 className={styles.successTitle} ref={successRef} tabIndex={-1}>
            Beacon registered.
          </h3>
          <p className={styles.successCopy}>
            Your access request is logged for <strong>{submittedEmail}</strong> on{" "}
            <strong>{submittedPlatform}</strong>. Build keys go out when wave 04 opens — one key, one survey, no
            newsletter.
          </p>
          <dl className={styles.successMeta}>
            <div>
              <dt>Wave</dt>
              <dd>04 / Q1 2026</dd>
            </div>
            <div>
              <dt>Build</dt>
              <dd>0.9.4 calibration</dd>
            </div>
            <div>
              <dt>Channel</dt>
              <dd>{submittedPlatform}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
            Register another operator
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.panel} panel`} id="access-form">
      <div className={styles.panelHead}>
        <div>
          <p className="micro">Access request // wave 04</p>
          <h3 className={styles.panelTitle}>Request a build key</h3>
        </div>
        <span className="chip">500 seats</span>
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.field}>
          <label htmlFor="playtest-email">Email for the build key</label>
          <input
            id="playtest-email"
            ref={emailRef}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="operator@biome.net"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldError) setFieldError("");
            }}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={fieldError ? "playtest-email-error" : "playtest-email-hint"}
            disabled={status === "submitting"}
            required
          />
          {fieldError ? (
            <p className={styles.fieldError} id="playtest-email-error" role="alert">
              <AlertIcon size={12} />
              {fieldError}
            </p>
          ) : (
            <p className={styles.hint} id="playtest-email-hint">
              Used once: to deliver your key and the post-wave survey.
            </p>
          )}
        </div>

        <fieldset className={styles.platforms} disabled={status === "submitting"}>
          <legend>Preferred platform</legend>
          <div className={styles.platformGrid}>
            {PLATFORMS.map((entry) => (
              <label key={entry.id} className={styles.platform}>
                <input
                  type="radio"
                  name="platform"
                  value={entry.id}
                  checked={platform === entry.id}
                  onChange={() => setPlatform(entry.id)}
                />
                <span className={styles.radioMark} aria-hidden="true" />
                <span className={styles.platformLabel}>{entry.label}</span>
                <span className={styles.platformNote}>{entry.note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {relayError && (
          <p className={styles.relayError} role="alert">
            <AlertIcon size={13} />
            {relayError}
          </p>
        )}

        <button
          type="submit"
          className={`btn btn--primary ${styles.submit}`}
          disabled={status === "submitting"}
          aria-busy={status === "submitting"}
        >
          {status === "submitting" ? (
            <>
              <SpinnerIcon size={13} />
              Transmitting request
            </>
          ) : (
            <>
              Request playtest access
              <ArrowRight size={14} />
            </>
          )}
        </button>

        <p className={styles.privacy}>
          Closed playtest, remote delivery. No marketing list, no resale, no third-party tracking on this request.
        </p>
      </form>
    </div>
  );
}
