"use client";

import { useMemo, useState } from "react";
import { won, num } from "@/lib/format";

const TERMS = [12, 24, 36, 48, 60];

export default function InstallmentPage() {
  const [price, setPrice] = useState("4000"); // 차량 가격 (만 원)
  const [down, setDown] = useState("1000"); // 선수금 (만 원)
  const [rate, setRate] = useState("4.5"); // 연 이자율 %
  const [months, setMonths] = useState("48");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const p = Number(price.replace(/[^0-9]/g, "")) || 0;
    const d = Number(down.replace(/[^0-9]/g, "")) || 0;
    const annual = Number(rate.replace(/[^0-9.]/g, "")) || 0;
    const n = Number(months) || 0;
    if (p <= 0 || n <= 0) return null;

    const carPrice = p * 10_000;
    const downPay = Math.min(d * 10_000, carPrice);
    const principal = carPrice - downPay;
    if (principal <= 0) return null;

    const r = annual / 100 / 12;
    const monthly =
      r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
    const totalInterest = monthly * n - principal;
    const totalRepay = principal + totalInterest;
    const totalCost = carPrice + totalInterest; // 차량가격 + 총 이자

    return {
      carPrice,
      downPay,
      principal,
      monthly,
      totalInterest,
      totalRepay,
      totalCost,
      n,
      rate: annual,
    };
  }, [price, down, rate, months]);

  const summary = useMemo(() => {
    if (!result) return "";
    return [
      "[자동차 할부 계산 결과]",
      `- 차량 가격: ${won(result.carPrice)}`,
      `- 선수금: ${won(result.downPay)}`,
      `- 할부 원금: ${won(result.principal)}`,
      `- 연 이자율: ${result.rate}% / 기간: ${result.n}개월`,
      `- 월 평균 할부금(원리금균등): ${won(result.monthly)}`,
      `- 총 이자액: ${won(result.totalInterest)}`,
      `- 할부 총 상환액: ${won(result.totalRepay)}`,
      `- 차량 구매 총비용(가격+이자): ${won(result.totalCost)}`,
      "",
      "※ 실제 할부 조건은 금융사별 금리·수수료·중도상환 조건에 따라 달라집니다.",
    ].join("\n");
  }, [result]);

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
    "w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base font-semibold outline-none focus:border-indigo-500";

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-2 text-2xl font-extrabold text-slate-900">
        신차·중고차 할부 월 납입금 계산기
      </h1>
      <p className="mb-8 text-sm text-slate-500">
        차량 가격과 선수금을 입력하면 할부 원금과 이자율, 기간에 따른 월
        납입금을 계산합니다.
      </p>

      <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              차량 가격 (만 원)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ""))}
              className={inputCls}
              placeholder="예: 4000"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              선수금·선납금 (만 원)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={down}
              onChange={(e) => setDown(e.target.value.replace(/[^0-9]/g, ""))}
              className={inputCls}
              placeholder="예: 1000"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              연 이자율 (%)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={rate}
              onChange={(e) =>
                setRate(e.target.value.replace(/[^0-9.]/g, ""))
              }
              className={inputCls}
              placeholder="예: 4.5"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              할부 기간
            </label>
            <select
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              className={inputCls}
            >
              {TERMS.map((t) => (
                <option key={t} value={t}>
                  {t}개월 ({Math.floor(t / 12)}년)
                </option>
              ))}
            </select>
          </div>
        </div>

        {result && (
          <div className="mt-6 rounded-xl bg-slate-50 p-5">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">차량 가격 / 선수금</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.carPrice)} / {won(result.downPay)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">할부 원금 ({result.n}개월)</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.principal)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 font-bold text-slate-900">
                    월 평균 할부금 (원리금균등)
                  </td>
                  <td className="py-2 text-right font-bold text-indigo-700">
                    {won(result.monthly)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">총 이자액</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.totalInterest)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">할부 총 상환액</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.totalRepay)}
                  </td>
                </tr>
                <tr className="border-t-2 border-slate-300">
                  <td className="py-2.5 font-bold text-slate-900">
                    차량 구매 총비용 (가격 + 이자)
                  </td>
                  <td className="py-2.5 text-right text-xl font-extrabold text-slate-900">
                    {won(result.totalCost)}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-slate-500">
              {num(result.n)}개월 기준 월 {won(result.monthly)} ×{" "}
              {num(result.n)}회 = 총 상환 {won(result.totalRepay)}
            </p>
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
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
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
          자동차 할부 계산 안내
        </h3>
        <p className="mb-3 text-sm text-slate-600">
          할부 원금은 차량 가격에서 선수금·선납금을 뺀 금액입니다. 월 납입금은
          원리금균등방식(매월 원금+이자 일정액)으로 산출되며, 연 이자율을 12로
          나눈 월 이자율을 적용합니다. 할부 기간이 길수록 월 납입금은 줄지만 총
          이자액은 늘어나므로, 본인 예산과 총비용을 함께 비교해 기간을 선택하는
          것이 좋습니다. 중도상환 수수료, 잔존가치 보장, 볼금렌트와의 비교도
          계약 전 확인하세요. 본 결과는 참고용 추정치입니다.
        </p>
        <p className="text-sm text-slate-600">
          관련 가이드:{" "}
          <a
            href="/guide-installment.html"
            className="font-semibold text-blue-600"
          >
            자동차 할부 이자 계산과 선수금·기간별 월 납입금 비교 →
          </a>
        </p>
      </section>
    </main>
  );
}
