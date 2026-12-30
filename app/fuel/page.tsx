"use client";

import { useMemo, useState } from "react";
import { won, num } from "@/lib/format";

type Fuel = "gasoline" | "diesel" | "lpg" | "ev";

const fuels: {
  value: Fuel;
  label: string;
  unit: string;
  defaultPrice: string;
}[] = [
  { value: "gasoline", label: "휘발유", unit: "원/L", defaultPrice: "1800" },
  { value: "diesel", label: "경유", unit: "원/L", defaultPrice: "1700" },
  { value: "lpg", label: "LPG", unit: "원/L", defaultPrice: "1100" },
  { value: "ev", label: "전기", unit: "원/kWh", defaultPrice: "300" },
];

const DEFAULT_EFFICIENCY = "12"; // km/L
const DEFAULT_EV_KWH = "16"; // kWh/100km

export default function FuelPage() {
  const [fuel, setFuel] = useState<Fuel>("gasoline");
  const [distance, setDistance] = useState("500");
  const [efficiency, setEfficiency] = useState(DEFAULT_EFFICIENCY);
  const [evKwh, setEvKwh] = useState(DEFAULT_EV_KWH);
  const [price, setPrice] = useState(fuels[0].defaultPrice);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const km = Number(distance.replace(/[^0-9.]/g, "")) || 0;
    const unitPrice = Number(price.replace(/[^0-9.]/g, "")) || 0;
    if (km <= 0 || unitPrice <= 0) return null;

    let fuelAmount = 0;
    let basis = "";
    if (fuel === "ev") {
      const kwhPer100 = Number(evKwh.replace(/[^0-9.]/g, "")) || 0;
      if (kwhPer100 <= 0) return null;
      fuelAmount = (km * kwhPer100) / 100;
      basis = `전비 ${num(kwhPer100)}kWh/100km`;
    } else {
      const eff = Number(efficiency.replace(/[^0-9.]/g, "")) || 0;
      if (eff <= 0) return null;
      fuelAmount = km / eff;
      basis = `복합연비 ${eff}km/L`;
    }

    const cost = fuelAmount * unitPrice;
    const roundTrip = cost * 2;
    const perKm = cost / km;
    return { fuelAmount, cost, roundTrip, perKm, basis };
  }, [fuel, distance, efficiency, evKwh, price]);

  const summary = useMemo(() => {
    if (!result) return "";
    const f = fuels.find((x) => x.value === fuel)!;
    return [
      "[주행거리 유류비 계산 결과]",
      `- 유종: ${f.label} (단가 ${price}원/${f.unit === "원/kWh" ? "kWh" : "L"})`,
      `- 주행거리: ${num(Number(distance) || 0)}km (${result.basis})`,
      `- 필요 연료량: ${result.fuelAmount.toFixed(1)}${fuel === "ev" ? "kWh" : "L"}`,
      `- 예상 주유비: ${won(result.cost)}`,
      `- 왕복 유류비: ${won(result.roundTrip)}`,
      `- 1km당 주행 원가: ${won(result.perKm)}`,
    ].join("\n");
  }, [result, fuel, distance, price]);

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
    "w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base font-semibold outline-none focus:border-emerald-500";

  const selectFuel = (v: Fuel) => {
    setFuel(v);
    setPrice(fuels.find((x) => x.value === v)!.defaultPrice);
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-2 text-2xl font-extrabold text-slate-900">
        주행거리 유류비 & 연비 계산기
      </h1>
      <p className="mb-8 text-sm text-slate-500">
        유종과 단가를 입력하면 주행거리 기준 예상 주유비와 1km당 주행 원가를
        계산합니다.
      </p>

      <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <p className="mb-3 text-sm font-bold text-slate-700">유종 선택</p>
        <div className="mb-6 grid grid-cols-4 gap-2.5">
          {fuels.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => selectFuel(f.value)}
              className={`rounded-xl border px-2 py-3 text-sm font-bold transition-colors ${
                fuel === f.value
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              주행거리 (km)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={distance}
              onChange={(e) =>
                setDistance(e.target.value.replace(/[^0-9]/g, ""))
              }
              className={inputCls}
              placeholder="예: 500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              {fuel === "ev" ? "차량 전비 (kWh/100km)" : "복합연비 (km/L)"}
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={fuel === "ev" ? evKwh : efficiency}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.]/g, "");
                if (fuel === "ev") setEvKwh(v);
                else setEfficiency(v);
              }}
              className={inputCls}
              placeholder={fuel === "ev" ? "예: 16" : "예: 12"}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              유종 단가 ({fuels.find((x) => x.value === fuel)!.unit})
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={price}
              onChange={(e) =>
                setPrice(e.target.value.replace(/[^0-9.]/g, ""))
              }
              className={inputCls}
              placeholder="예: 1800"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              ※ 단가는 매주 유가에 따라 변동됩니다. 오피넷·한국석유공사 고시
              가격을 참고하세요.
            </p>
          </div>
        </div>

        {result && (
          <div className="mt-6 rounded-xl bg-slate-50 p-5">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">
                    필요 연료량 ({result.basis})
                  </td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {result.fuelAmount.toFixed(1)}
                    {fuel === "ev" ? "kWh" : "L"}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 font-bold text-slate-900">예상 주유비</td>
                  <td className="py-2 text-right font-bold text-emerald-700">
                    {won(result.cost)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">왕복 유류비</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.roundTrip)}
                  </td>
                </tr>
                <tr className="border-t-2 border-slate-300">
                  <td className="py-2.5 font-bold text-slate-900">1km당 주행 원가</td>
                  <td className="py-2.5 text-right text-xl font-extrabold text-slate-900">
                    {won(result.perKm)}
                  </td>
                </tr>
              </tbody>
            </table>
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
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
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
          유류비·연비 계산 안내
        </h3>
        <p className="mb-3 text-sm text-slate-600">
          주유비는 주행거리를 차량의 복합연비로 나눈 연료 소모량에 리터당 단가를
          곱해 계산합니다. 전기차는 연비 대신 100km당 소비전력(kWh)을 곱해
          산출하며, 급속충전과 완속충전의 단가 차이가 있으므로 실제 충전
          환경에 맞는 kWh당 단가를 입력하세요. 복합연비는 시내·고속 주행을
          종합한 공인연비를 사용하는 것이 일반적이며, 운전 습관과 적재 중량에
          따라 실연비는 달라집니다. 본 결과는 참고용 추정치입니다.
        </p>
        <p className="text-sm text-slate-600">
          관련 가이드:{" "}
          <a href="/guide-fuel.html" className="font-semibold text-blue-600">
            유종별 연비와 유류비 계산, 1km당 주행 원가 절감법 →
          </a>
        </p>
      </section>
    </main>
  );
}
