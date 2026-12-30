"use client";

import { useMemo, useState } from "react";
import { won, num } from "@/lib/format";

// 비영업용 승용차 배기량별 세율 (지방세법 시행령 별표2, 구간별 초과분 적용)
const BRACKETS: [number, number][] = [
  [1000, 80], // 1,000cc 이하: cc당 80원
  [1600, 140], // 1,001~1,600cc: cc당 140원
  [Infinity, 200], // 1,600cc 초과: cc당 200원
];

const YEARLY_DISCOUNT: Record<string, number> = {
  "1": 0.1,
  "3": 0.07,
  "6": 0.05,
  "9": 0.03,
};

const TAX_YEAR = 2027;

function engineTax(cc: number): number {
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of BRACKETS) {
    const portion = Math.min(cc, limit) - prev;
    if (portion <= 0) break;
    tax += portion * rate;
    prev = limit;
    if (limit === Infinity) break;
  }
  return tax;
}

export default function TaxPage() {
  const [kind, setKind] = useState<"gas" | "ev">("gas");
  const [cc, setCc] = useState("1999");
  const [regYear, setRegYear] = useState("2020");
  const [annualMonth, setAnnualMonth] = useState("none");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const year = Number(regYear) || 0;
    const carAge = year > 0 ? TAX_YEAR - year + 1 : 0; // 차령 (등록연도 = 1년차)
    const ageDiscount =
      carAge >= 3 ? Math.min(50, (carAge - 2) * 5) : 0; // 3년차부터 매년 5%, 최대 50%

    let base = 0;
    if (kind === "ev") {
      base = 130_000; // 전기차 고정세액
    } else {
      const c = Number(cc.replace(/[^0-9]/g, "")) || 0;
      if (c <= 0) return null;
      base = engineTax(c);
    }

    const afterAge = base * (1 - ageDiscount / 100);
    const eduTax = afterAge * 0.3; // 지방교육세 30%
    const total = afterAge + eduTax;
    const annualRate = YEARLY_DISCOUNT[annualMonth] ?? 0;
    const annualDiscount = total * annualRate;
    const payable = total - annualDiscount;

    return {
      carAge,
      ageDiscount,
      base,
      afterAge,
      eduTax,
      total,
      annualRate,
      annualDiscount,
      payable,
    };
  }, [kind, cc, regYear, annualMonth]);

  const summary = useMemo(() => {
    if (!result) return "";
    return [
      "[2027년 자동차세 계산 결과]",
      `- 차량 구분: ${kind === "ev" ? "전기차(고정세액)" : `비영업용 승용차 ${cc}cc`}`,
      `- 최초 등록연도: ${regYear}년 (차령 ${num(result.carAge)}년차, 감경 ${result.ageDiscount}%)`,
      `- 표준세액: ${won(result.base)}`,
      `- 차령 감경 후: ${won(result.afterAge)}`,
      `- 지방교육세(30%): ${won(result.eduTax)}`,
      `- 연간 합계: ${won(result.total)}`,
      annualMonth !== "none"
        ? `- 연납(${annualMonth}월 신청, ${result.annualRate * 100}% 공제): 할인 ${won(result.annualDiscount)} → 실납부 ${won(result.payable)}`
        : `- 납부 방법: 연납 미신청 (연납 시 최대 10% 할인 가능)`,
    ].join("\n");
  }, [result, kind, cc, regYear, annualMonth]);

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
        자동차세 & 연납 할인 계산기
      </h1>
      <p className="mb-8 text-sm text-slate-500">
        배기량과 차령을 입력하면 지방교육세와 차령 감면이 반영된 정확한 연간
        자동차세를 계산합니다.
      </p>

      <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-5 grid grid-cols-2 gap-3">
          {(
            [
              ["gas", "승용차 (배기량)"],
              ["ev", "전기차 (고정세액)"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setKind(v)}
              className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
                kind === v
                  ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {kind === "gas" && (
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                배기량 (cc)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={cc}
                onChange={(e) => setCc(e.target.value.replace(/[^0-9]/g, ""))}
                className={inputCls}
                placeholder="예: 1999"
              />
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              최초 등록연도
            </label>
            <input
              type="number"
              value={regYear}
              onChange={(e) => setRegYear(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              연납 신청 시기
            </label>
            <select
              value={annualMonth}
              onChange={(e) => setAnnualMonth(e.target.value)}
              className={inputCls}
            >
              <option value="none">연납 미신청 (할부 납부)</option>
              <option value="1">1월 신청 — 10% 공제</option>
              <option value="3">3월 신청 — 7% 공제</option>
              <option value="6">6월 신청 — 5% 공제</option>
              <option value="9">9월 신청 — 3% 공제</option>
            </select>
          </div>
        </div>

        {result && (
          <div className="mt-6 rounded-xl bg-slate-50 p-5">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">차령 / 감경률</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {num(result.carAge)}년차 / {result.ageDiscount}%
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">표준세액</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.base)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">차령 감경 후 세액</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.afterAge)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">지방교육세 (30%)</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.eduTax)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 font-bold text-slate-900">연간 합계</td>
                  <td className="py-2 text-right font-bold text-slate-900">
                    {won(result.total)}
                  </td>
                </tr>
                {annualMonth !== "none" && (
                  <>
                    <tr className="border-t border-slate-200">
                      <td className="py-2 text-slate-600">
                        연납 할인 ({result.annualRate * 100}%)
                      </td>
                      <td className="py-2 text-right font-semibold text-emerald-700">
                        -{won(result.annualDiscount)}
                      </td>
                    </tr>
                    <tr className="border-t-2 border-slate-300">
                      <td className="py-2.5 font-bold text-slate-900">연납 실납부액</td>
                      <td className="py-2.5 text-right text-xl font-extrabold text-blue-700">
                        {won(result.payable)}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
            {annualMonth === "none" && (
              <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                연납 신청 시 최대 10%(1월)까지 할인됩니다. 위택스·지자체
                홈페이지에서 차량번호로 간편 신청할 수 있습니다.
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
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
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
          자동차세 계산 기준 안내
        </h3>
        <p className="mb-3 text-sm text-slate-600">
          비영업용 승용자동차의 자동차세는 배기량 구간별 초과분에 세율을 적용해
          산출하며(1,000cc 이하 cc당 80원, 1,600cc 이하 cc당 140원, 1,600cc
          초과 cc당 200원), 여기에 지방교육세 30%가 가산됩니다. 차령 3년차부터
          매년 5%씩 최대 50%까지 세액이 감경되고, 전기자동차는 연 130,000원의
          고정세액이 적용됩니다. 연납은 매년 1·3·6·9월에 신청할 수 있으며
          신청 시기에 따라 10%·7%·5%·3%의 세액 공제를 받습니다. 본 결과는
          참고용 추정치이므로 실제 납부액은 관할 지자체 확인이 필요합니다.
        </p>
        <p className="text-sm text-slate-600">
          관련 가이드:{" "}
          <a href="/guide-tax.html" className="font-semibold text-blue-600">
            2027년 자동차세 연납 할인 및 차령 감면 완벽 가이드 →
          </a>
        </p>
      </section>
    </main>
  );
}
