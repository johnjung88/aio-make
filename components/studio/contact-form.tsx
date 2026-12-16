"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { trackLegacyLead } from "@/lib/analytics-config";
import { submissionAttribution } from "@/lib/attribution";
import { studioContactResponse } from "@/lib/studio/contact-response";
import {
  studioInquiryOptions,
  type StudioInquiryKind,
  type StudioInquiryTarget,
} from "@/lib/studio/inquiry";
import { track, trackFormStart, trackLead } from "@/lib/tracking-events";

const failure =
  "접수 결과를 확인하지 못했습니다 입력 내용을 유지한 채 다시 시도해주세요";

function Require() {
  return (
    <i className="rq" aria-hidden="true">
      *
    </i>
  );
}

export function StudioContactForm({
  initialKind,
  initialTarget,
}: {
  initialKind: StudioInquiryKind;
  initialTarget?: StudioInquiryTarget;
}) {
  const [kind, setKind] = useState(initialKind);
  const target = kind === initialKind ? initialTarget : undefined;
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const last = useRef<{
    fingerprint: string;
    wire: string;
    attribution: ReturnType<typeof submissionAttribution>;
  } | null>(null);
  const message = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (done) message.current?.focus();
  }, [done]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    const raw = new FormData(form);
    const fields = {
      formId: "studio_contact" as const,
      kind,
      ...(target ? { [target.type]: target.slug } : {}),
      name: String(raw.get("name") ?? "").trim(),
      email: String(raw.get("email") ?? "").trim(),
      body: String(raw.get("body") ?? "").trim(),
      org: String(raw.get("org") ?? "").trim(),
      tel: String(raw.get("tel") ?? "").trim(),
      consent: raw.has("agree"),
      website: String(raw.get("website") ?? ""),
    };
    const fingerprint = JSON.stringify(fields);
    setError("");
    setBusy(true);
    inFlight.current = true;
    try {
      if (last.current?.fingerprint !== fingerprint) {
        const attribution = submissionAttribution();
        last.current = {
          fingerprint,
          attribution,
          wire: JSON.stringify({
            ...fields,
            attribution,
            idempotencyKey: crypto.randomUUID(),
          }),
        };
      }
      const attempt = last.current;
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: attempt.wire,
      });
      const body = await res.json();
      const receipt = studioContactResponse(res.status, body);
      if (!receipt) {
        setError(typeof body?.error === "string" ? body.error : failure);
        track("aio_form_error", { error_field: "submit" });
        return;
      }
      if (trackLead(receipt, { kind, attribution: attempt.attribution })) {
        trackLegacyLead(receipt, {
          form_name: "studio_contact",
          inquiry_kind: kind,
        });
      }
      setDone(true);
    } catch {
      setError(failure);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  if (done)
    return (
      <div className="done" role="status" tabIndex={-1} ref={message}>
        <span className="ok">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2>문의를 받았습니다</h2>
        <p>답은 적어 주신 이메일로 드립니다</p>
      </div>
    );

  return (
    <form
      className="fm"
      aria-label="문의 양식"
      aria-busy={busy}
      onFocus={(event) => trackFormStart(event.currentTarget, "studio_contact")}
      onInvalid={() => track("aio_form_error", { error_field: "required" })}
      onSubmit={submit}
    >
      <fieldset className="kind">
        <legend>
          문의 종류
          <Require />
        </legend>
        {target && (
          <p className="from">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M8 3v18M16 3v18M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4" />
            </svg>
            <span>{target.label}</span>
          </p>
        )}
        <div className="opts">
          {studioInquiryOptions.map(([value, label]) => (
            <label className="op" key={value}>
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                required
                onChange={() => setKind(value)}
              />
              <span className="nm">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="row2">
        <div className="fd">
          <label htmlFor="f-name">
            이름
            <Require />
          </label>
          <input
            id="f-name"
            name="name"
            autoComplete="name"
            maxLength={100}
            required
          />
        </div>
        <div className="fd">
          <label htmlFor="f-mail">
            이메일
            <Require />
          </label>
          <input
            id="f-mail"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={255}
            required
          />
        </div>
      </div>
      <div className="fd">
        <label htmlFor="f-body">
          문의 내용
          <Require />
        </label>
        <textarea
          id="f-body"
          name="body"
          required
          minLength={5}
          maxLength={4000}
          placeholder="함께하고 싶은 작품이나 인물과 원하시는 일을 적어 주세요"
        />
      </div>
      <label className="agree" htmlFor="f-agree">
        <input id="f-agree" name="agree" type="checkbox" required />
        <span>
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener"
            className="policy-link"
          >
            개인정보 수집&nbsp;· 이용
          </Link>
          에 동의합니다
          <Require />
        </span>
      </label>
      <div className="row2 opt">
        <div className="fd">
          <label htmlFor="f-org">
            회사 또는 브랜드 <span className="op2">(선택)</span>
          </label>
          <input
            id="f-org"
            name="org"
            autoComplete="organization"
            maxLength={150}
          />
        </div>
        <div className="fd">
          <label htmlFor="f-tel">
            연락처 <span className="op2">(선택)</span>
          </label>
          <input
            id="f-tel"
            name="tel"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={30}
          />
        </div>
      </div>
      <div hidden>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {error && (
        <p className="submit-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn send" type="submit" disabled={busy}>
        {busy ? "보내는 중" : "문의 보내기"}
      </button>
    </form>
  );
}
