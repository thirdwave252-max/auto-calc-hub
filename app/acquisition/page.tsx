"use client";

import { useMemo, useState } from "react";
import { won } from "@/lib/format";

type CarKind = "normal" | "compact" | "ev" | "hybrid" | "commercial";

const kinds: { value: CarKind; label: string; desc: string }[] = [
  { value: "normal", label: "비영업용 승용차", desc: "취득가액 × 7%" },
  { value: "compact", label: "경차", desc: "2,000만원 공제 후 × 4%" },
  { value: "ev", label: "전기·수소차", desc: "140만원 공제 (2026년 말까지)" },
  { value: "hybrid", label: "하이브리드", desc: "감면 종료 안내 포함 × 7%" },
  { value: "commercial", label: "영업용 승용차", desc: "취득가액 × 4%" },
];

const EV_CREDIT = 1_400_000; // 전기·수소차 취득세 140만원 공제
const COMPACT_DEDUCT = 20_000_000; // 경차 2,000만원 공제
const BOND_RATE = 0.1; // 공채(지방채) 매입 비용 추정 비율

export default function AcquisitionPage() {
  const [kind, setKind] = useState<CarKind>("normal");
  const [price, setPrice] = useState("4000"); // 차량 가격 (만 원 단위)
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const p = Number(price.replace(/[^0-9]/g, "")) || 0;
    if (p <= 0) return null;
    const priceWon = p * 10_000;

    let taxableBase = priceWon;
    let rate = 0.07;
    let deduction = 0;
    let evCreditApplied = 0;

    if (kind === "compact") {
      rate = 0.04;
      deduction = Math.min(priceWon, COMPACT_DEDUCT);
      taxableBase = priceWon - deduction;
    } else if (kind === "ev") {
      // 취득세액 140만원 이하 면제, 초과 시 140만원 공제 (2026.12.31까지)
      const gross = priceWon * 0.07;
      evCreditApplied = Math.min(gross, EV_CREDIT);
      const finalTax = Math.max(0, gross - EV_CREDIT);
      const bond = finalTax * BOND_RATE;
      return {
        p, priceWon, taxableBase, rate, deduction,
        gross, finalTax, bond,
        total: finalTax + bond,
        isEv: true, evCreditApplied,
      };
    } else if (kind === "commercial") {
      rate = 0.04;
    }

    const gross = taxableBase * rate;
    const bond = gross * BOND_RATE;
    return {
      p, priceWon, taxableBase, rate, deduction,
      gross, finalTax: gross, bond,
      total: gross + bond,
      isEv: false, evCreditApplied: 0,
    };
  }, [kind, price]);

  const summary = useMemo(() => {
    if (!result) return "";
    const k = kinds.find((x) => x.value === kind)!;
    return [
      "[취등록세 계산 결과]",
      `- 차량 구분: ${k.label}`,
      `- 차량 매매가격: ${won(result.priceWon)}`,
      result.deduction > 0
        ? `- 공제액: ${won(result.deduction)}`
        : "",
      `- 과세표준: ${won(result.taxableBase)}`,
      `- 세율: ${(result.rate * 100).toFixed(0)}%`,
      result.isEv
        ? `- 산출 취득세: ${won(result.gross)} → 친환경 감면 적용 후: ${won(result.finalTax)}`
        : `- 취득세: ${won(result.finalTax)}`,
      `- 공채 할인 비용(추정 ${BOND_RATE * 100}%): ${won(result.bond)}`,
      `- 취득세 + 공채 총비용: ${won(result.total)}`,
      "",
      "※ 실제 취득세는 차량 가격(부가세 포함), 감면 요건, 지자체 조례에 따라 달라질 수 있습니다.",
    ]
      .filter((l) => l !== "")
      .join("\n");
  }, [result, kind]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = summary;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base font-semibold outline-none focus:border-blue-500";

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-2 text-2xl font-extrabold text-slate-900">
        신차·중고차 취등록세 계산기
      </h1>
      <p className="mb-8 text-sm text-slate-500">
        차종과 차량 가격을 입력하면 취득세와 공채 할인 비용을 즉시 계산합니다.
      </p>

      <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <p className="mb-3 text-sm font-bold text-slate-700">차량 구분</p>
        <div className="mb-6 grid gap-2.5 sm:grid-cols-2">
          {kinds.map((k) => (
            <button
              key={k.value}
              type="button"
              onClick={() => setKind(k.value)}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                kind === k.value
                  ? "border-amber-500 bg-amber-50 ring-2 ring-amber-200"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="text-sm font-bold text-slate-900">{k.label}</div>
              <div className="mt-0.5 text-xs text-slate-500">{k.desc}</div>
            </button>
          ))}
        </div>

        <label className="mb-1.5 block text-sm font-bold text-slate-700">
          차량 매매가격 (만 원 단위)
        </label>
        <input
          type="text"
          inputMode="numeric"
          value={price}
          onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ""))}
          className={`${inputCls} mb-6`}
          placeholder="예: 4000 (4,000만원)"
        />

        {result && (
          <div className="rounded-xl bg-slate-50 p-5">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">차량 가격</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.priceWon)}
                  </td>
                </tr>
                {result.deduction > 0 && (
                  <tr className="border-t border-slate-200">
                    <td className="py-2 text-slate-600">공제액 (경차 2,000만원)</td>
                    <td className="py-2 text-right font-semibold text-slate-800">
                      -{won(result.deduction)}
                    </td>
                  </tr>
                )}
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">
                    과세표준 × 세율 {(result.rate * 100).toFixed(0)}%
                  </td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.taxableBase)}
                  </td>
                </tr>
                {result.isEv && (
                  <tr className="border-t border-slate-200">
                    <td className="py-2 text-slate-600">
                      친환경차 감면 (140만원 공제, ~2026.12)
                    </td>
                    <td className="py-2 text-right font-semibold text-emerald-700">
                      -{won(result.evCreditApplied)}
                    </td>
                  </tr>
                )}
                <tr className="border-t border-slate-200">
                  <td className="py-2 font-bold text-slate-900">최종 취득세</td>
                  <td className="py-2 text-right font-bold text-slate-900">
                    {won(result.finalTax)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">
                    공채 할인 비용 (추정 {BOND_RATE * 100}%)
                  </td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.bond)}
                  </td>
                </tr>
                <tr className="border-t-2 border-slate-300">
                  <td className="py-2.5 font-bold text-slate-900">
                    취득세 + 공채 총비용
                  </td>
                  <td className="py-2.5 text-right text-xl font-extrabold text-amber-700">
                    {won(result.total)}
                  </td>
                </tr>
              </tbody>
            </table>
            {kind === "hybrid" && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                하이브리드차 취득세 감면(40만원 공제)은 2024년 말 종료되어
                2027년 기준으로는 적용되지 않습니다.
              </p>
            )}
          </div>
        )}
      </section>

      {result && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">결과 복사</h2>
            <button
              type="button"
              onClick={copy}
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
            >
              {copied ? "복사됨!" : "결과 복사"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            {summary}
          </pre>
        </section>
      )}

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7">
        <h3 className="mb-3 text-base font-bold text-slate-900">
          취등록세 계산 기준 안내
        </h3>
        <p className="mb-3 text-sm text-slate-600">
          자동차 취득세는 취득가액(차량 가격, 부가세 포함)을 과세표준으로 하며,
          비영업용 승용차는 7%, 영업용 승용차는 4%의 세율이 적용됩니다. 경차는
          취득가액에서 2,000만원을 공제한 뒤 4% 세율이 적용되고, 전기·수소차는
          취득세액 140만원까지 감면(2026년 12월 31일까지, 초과 시 140만원 공제)
          됩니다. 하이브리드차 감면은 2024년 말 종료되었습니다. 취득 시에는
          취득세 외에 지방교육세 및 공채(지방채) 매입 비용이 추가로 발생하며,
          공채 비용은 취득세액의 일정 비율로 지자체·차종에 따라 다릅니다(본
          계산은 10% 추정치). 실제 세액은 관할 구청에서 확인하시기 바랍니다.
        </p>
        <p className="text-sm text-slate-600">
          관련 가이드:{" "}
          <a
            href="/guide-acquisition.html"
            className="font-semibold text-blue-600"
          >
            신차·중고차 취등록세 세율과 경차·전기차 감면 기준 정리 →
          </a>
        </p>
      </section>
    </main>
  );
}
