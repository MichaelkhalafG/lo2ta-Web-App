"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useId, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { buyerCalcAction, sellerCalcAction, type CalcState } from "@/lib/actions/tools";
import { money } from "@/lib/listing";
import { percent, type BuyerResult, type SellerResult } from "@/lib/tools";
import { Field, Notice, Submit } from "../account/Form";
import { ExitDrawing } from "./ExitDrawing";
import { useFocusFirstError } from "@/lib/useFocusFirstError";

/*
 * The calculator's two tabs (PLAN 4.1, Phase 6). Each form posts to a server action that asks core; the answer is
 * drawn under the form. Without JavaScript the form still posts and the page comes back with the answer.
 * Nothing is stored and no sign-in is asked for (J12).
 */

const fieldClass =
  "lk-field w-full";

function SelectField({ label, name, hint, error, defaultValue, children }: { label: string; name: string; hint?: string; error?: string; defaultValue: string; children: React.ReactNode }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-small text-text-2">
        {label}
      </label>
      <select id={id} name={name} defaultValue={defaultValue} aria-invalid={error ? true : undefined} aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined} className={fieldClass}>
        {children}
      </select>
      {hint ? (
        <p id={hintId} className="text-small text-text-3">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-small text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const sellerInitial: CalcState<SellerResult> = {};
const buyerInitial: CalcState<BuyerResult> = {};

/**
 * `askYears`: the years paid matter only while the refund follows the payment period (refund_rule "mirror").
 * Market values only (K6): no developer is offered or named. `transferConditions` is the site text under the
 * transfer fee (K5).
 */
export function SellerCalculator({ deepLossBp, ctaHref, askYears, transferConditions }: { deepLossBp: number; ctaHref: string; askYears: boolean; transferConditions: string }) {
  const t = useTranslations("tools");
  const locale = useLocale();
  const [state, action] = useActionState(sellerCalcAction, sellerInitial);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state.errors);
  const e = state.errors ?? {};
  const v = state.values ?? {};
  const years = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
      <form ref={formRef} action={action} className="lk-panel grid gap-5 rounded-xl p-5 sm:grid-cols-2 md:p-6 lg:grid-cols-1" noValidate>
        <input type="hidden" name="locale" value={locale} />
        {state.message && Object.keys(e).length === 0 ? <div className="sm:col-span-2 lg:col-span-1"><Notice tone="error">{state.message}</Notice></div> : null}
        <Field label={t("seller.total")} name="total_price" inputMode="numeric" dir="ltr" required defaultValue={v.total_price} error={e.total_price} hint={t("seller.totalHint")} autoComplete="off" />
        <Field label={t("seller.paid")} name="paid_amount" inputMode="numeric" dir="ltr" required defaultValue={v.paid_amount} error={e.paid_amount} hint={t("seller.paidHint")} autoComplete="off" />
        {askYears ? (
          <SelectField label={t("seller.years")} name="years_paid" defaultValue={v.years_paid ?? "3"} hint={t("seller.yearsHint")} error={e.years_paid}>
            {years.map((n) => (
              <option key={n} value={n}>
                {t("seller.yearsOption", { count: n })}
              </option>
            ))}
          </SelectField>
        ) : (
          <input type="hidden" name="years_paid" value="1" />
        )}
        <Field label={t("seller.overdue")} name="overdue_amount" inputMode="numeric" dir="ltr" defaultValue={v.overdue_amount} error={e.overdue_amount} hint={t("seller.overdueHint")} autoComplete="off" />
        <div className="flex flex-col border-t border-line pt-5 sm:col-span-2 lg:col-span-1 [&>button]:w-full">
          <Submit pendingLabel={t("pending")} tone="line">{t("submit")}</Submit>
        </div>
      </form>

      <div aria-live="polite">
        {state.result ? (
          <SellerAnswer result={state.result} deepLossBp={deepLossBp} ctaHref={ctaHref} transferConditions={transferConditions} />
        ) : (
          <EmptyAnswer text={t("seller.waiting")} rows={[t("result.cancelTitle"), t("result.sellTitle"), t("result.difference")]} />
        )}
      </div>
    </div>
  );
}

/** Before the first answer: what the answer will show, its figures still dashes (nothing is invented). */
function EmptyAnswer({ text, rows }: { text: string; rows: string[] }) {
  return (
    <div className="lk-panel flex flex-col gap-5 rounded-xl p-6 sm:p-8">
      <p className="text-body text-text-2">{text}</p>
      <dl aria-hidden="true" className="flex flex-col">
        {rows.map((row, i) => (
          <div key={row} className="flex items-center justify-between gap-4 border-t border-line py-3.5">
            <dt className={i === rows.length - 1 ? "font-medium text-text-1" : "text-text-2"}>{row}</dt>
            <dd className="flex items-center gap-3">
              <span className="h-1.5 w-24 rounded-full bg-surface-3 sm:w-40" />
              <span className="font-mono text-text-3">—</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Line({ label, value, note, strong = false }: { label: string; value: string; note?: string | undefined; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-3">
      <dt className={strong ? "font-medium text-text-1" : "text-text-2"}>
        {label}
        {note ? <span className="mt-0.5 block text-micro font-normal text-text-3">{note}</span> : null}
      </dt>
      <dd className={`shrink-0 tabular ${strong ? "text-lead font-medium text-text-1" : "font-medium text-text-1"}`} dir="ltr">
        {value}
      </dd>
    </div>
  );
}

function SellerAnswer({ result, deepLossBp, ctaHref, transferConditions }: { result: SellerResult; deepLossBp: number; ctaHref: string; transferConditions: string }) {
  const t = useTranslations("tools");
  const { cancel, transfer } = result;
  const currency = t("currency");
  const paid = transfer.receive;
  const range = (a: number, b: number) => (a === b ? money(a) : `${money(a)} – ${money(b)}`);
  const zone = cancel.zone === "deep_loss" ? t("result.zone.deep_loss", { line: percent(deepLossBp) }) : t(`result.zone.${cancel.zone}`);

  return (
    <section className="lk-panel flex flex-col gap-7 rounded-xl p-6 sm:p-8" aria-labelledby="seller-answer">
      <header className="flex flex-col gap-2">
        <h2 id="seller-answer" className="text-h2-m md:text-h2">
          {t("result.title")}
        </h2>
        <p className={`text-small font-semibold ${cancel.zone === "moderate_loss" ? "text-text-2" : "text-error"}`}>{zone}</p>
      </header>

      <div className="flex flex-col gap-1 rounded-lg bg-surface-2 px-5 py-4">
        <span className="text-small text-text-2">{t("result.difference")}</span>
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[2.25rem] leading-tight font-light text-success tabular md:text-[3rem]" dir="ltr">
            {range(result.advantage_min, result.advantage_max)}
          </span>
          <span className="text-body text-text-2">{currency}</span>
        </span>
      </div>

      <ExitDrawing paid={paid} refundMin={cancel.refund_min} refundMax={cancel.refund_max} net={transfer.net} currency={currency} labels={{ paid: t("result.paid"), cancel: t("result.cancelTitle"), sell: t("result.sellTitle") }} />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col text-small">
          <h3 className="pb-2 text-body font-medium">{t("result.cancelTitle")}</h3>
          <dl className="flex flex-col">
            <Line
              label={t("result.deduction")}
              value={`− ${range(cancel.penalty_min, cancel.penalty_max)}`}
              note={t(cancel.penalty_basis === "paid" ? "result.basisPaid" : "result.basisTotal")}
            />
            {cancel.late_fees > 0 ? <Line label={t("result.lateFees")} value={`− ${money(cancel.late_fees)}`} /> : null}
            <Line label={t("result.refund")} value={range(cancel.refund_min, cancel.refund_max)} note={cancel.refund_rule === "lump" ? t("result.refundLump") : t("result.refundYears", { years: cancel.refund_years })} strong />
            {cancel.refund_pv_min !== null ? <Line label={t("result.refundToday")} value={money(cancel.refund_pv_min)} note={t("result.refundTodayNote")} /> : null}
          </dl>
        </div>
        <div className="flex flex-col text-small">
          <h3 className="pb-2 text-body font-medium">{t("result.sellTitle")}</h3>
          <dl className="flex flex-col">
            <Line label={t("result.receive")} value={money(transfer.receive)} />
            <Line label={t("result.transferFee")} value={`− ${money(transfer.transfer_fee)}`} note={t("result.transferFeeNote")} />
            {transfer.arrears_to_developer > 0 ? <Line label={t("result.arrears")} value={`− ${money(transfer.arrears_to_developer)}`} /> : null}
            {transfer.late_fees > 0 ? <Line label={t("result.lateFees")} value={`− ${money(transfer.late_fees)}`} note={t("result.lateFeesNote")} /> : null}
            <Line label={t("result.loktaFee")} value={money(transfer.lokta_fee)} />
            <Line label={t("result.net")} value={money(transfer.net)} strong />
          </dl>
          <p className="border-t border-line pt-3 text-micro text-text-3">{transferConditions}</p>
        </div>
      </div>

      {result.provisional.length > 0 ? <p className="text-micro text-text-3">{t("result.provisional")}</p> : null}

      <div className="flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:gap-4">
        <Link href={ctaHref} className="lk-btn lk-btn-gold">
          {t("result.cta")}
        </Link>
        <span className="text-small text-text-3">{t("result.ctaHint")}</span>
      </div>
    </section>
  );
}

export function BuyerCalculator() {
  const t = useTranslations("tools");
  const locale = useLocale();
  const [state, action] = useActionState(buyerCalcAction, buyerInitial);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state.errors);
  const e = state.errors ?? {};
  const v = state.values ?? {};

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
      <form ref={formRef} action={action} className="lk-panel grid gap-5 rounded-xl p-5 sm:grid-cols-2 md:p-6 lg:grid-cols-1" noValidate>
        <input type="hidden" name="locale" value={locale} />
        {state.message && Object.keys(e).length === 0 ? <div className="sm:col-span-2 lg:col-span-1"><Notice tone="error">{state.message}</Notice></div> : null}
        <Field label={t("buyer.contract")} name="contract_price" inputMode="numeric" dir="ltr" required defaultValue={v.contract_price} error={e.contract_price} hint={t("buyer.contractHint")} autoComplete="off" />
        <Field label={t("buyer.today")} name="price_today" inputMode="numeric" dir="ltr" required defaultValue={v.price_today} error={e.price_today} hint={t("buyer.todayHint")} autoComplete="off" />
        <div className="flex flex-col border-t border-line pt-5 sm:col-span-2 lg:col-span-1 [&>button]:w-full">
          <Submit pendingLabel={t("pending")} tone="line">{t("submit")}</Submit>
        </div>
      </form>

      <div aria-live="polite">
        {state.result ? <BuyerAnswer result={state.result} /> : <EmptyAnswer text={t("buyer.waiting")} rows={[t("buyer.result.today"), t("buyer.result.contract"), t("buyer.result.gain")]} />}
      </div>
    </div>
  );
}

function BuyerAnswer({ result }: { result: BuyerResult }) {
  const t = useTranslations("tools");
  const currency = t("currency");
  const ahead = result.gain >= 0;

  return (
    <section className="lk-panel flex flex-col gap-6 rounded-xl p-6 sm:p-8" aria-labelledby="buyer-answer">
      <h2 id="buyer-answer" className="text-h2-m md:text-h2">
        {t("buyer.result.title")}
      </h2>
      <dl className="flex flex-col text-small">
        <Line label={t("buyer.result.today")} value={money(result.price_today)} />
        <Line label={t("buyer.result.contract")} value={`− ${money(result.contract_price)}`} />
        <Line label={t("buyer.result.fee", { rate: percent(result.fee_bp) })} value={`− ${money(result.fee + result.fee_vat)}`} note={t("buyer.result.feeNote")} />
      </dl>
      <div className="flex flex-col gap-1.5 border-t border-line pt-6">
        <span className="text-small text-text-2">{t(ahead ? "buyer.result.gain" : "buyer.result.loss")}</span>
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className={`text-[2.25rem] leading-tight font-light tabular md:text-[2.75rem] ${ahead ? "text-success" : "text-error"}`} dir="ltr">
            {money(Math.abs(result.gain))}
          </span>
          <span className="text-body text-text-2">{currency}</span>
        </span>
        {ahead ? <span className="text-small text-text-2">{t("buyer.result.gainShare", { share: percent(result.gain_bp) })}</span> : null}
      </div>
      <p className="text-micro text-text-3">{t("buyer.result.noTransferFee")}</p>
      <div>
        <Link href="/opportunities" className="lk-btn lk-btn-gold">
          {t("buyer.result.cta")}
        </Link>
      </div>
    </section>
  );
}
