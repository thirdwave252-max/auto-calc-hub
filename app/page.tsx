import Link from "next/link";

const calculators = [
  {
    href: "/tax",
    badge: "세금 · 연납",
    badgeClass: "bg-blue-100 text-blue-700",
    title: "자동차세 & 연납 할인 계산기",
    desc: "차량 배기량과 차령을 입력하면 지방교육세까지 반영된 정확한 연간 자동차세와 1·3·6·9월 연납 신청 시 할인율별 실납부액을 계산합니다.",
  },
  {
    href: "/acquisition",
    badge: "취득 · 등록",
    badgeClass: "bg-amber-100 text-amber-700",
    title: "신차·중고차 취등록세 계산기",
    desc: "차종별 세율(승용차 7%, 경차·영업용 4%)과 친환경차 감면 한도를 반영한 취득세와 공채 할인 비용을 즉시 산출합니다.",
  },
  {
    href: "/fuel",
    badge: "주행 · 연비",
    badgeClass: "bg-emerald-100 text-emerald-700",
    title: "주행거리 유류비 & 연비 계산기",
    desc: "휘발유·경유·LPG·전기차 유종별 단가를 입력하면 주행거리 기준 예상 주유비, 왕복 비용, 1km당 주행 원가를 계산합니다.",
  },
  {
    href: "/installment",
    badge: "금융 · 할부",
    badgeClass: "bg-indigo-100 text-indigo-700",
    title: "신차·중고차 할부 월 납입금 계산기",
    desc: "차량 가격과 선수금을 입력하면 할부 원금, 이자율, 기간에 따른 월 평균 할부금과 총 이자·총 상환액을 비교합니다.",
  },
];

const guides = [
  { href: "/guide-tax.html", label: "2027년 자동차세 연납 할인 및 차령 감면 완벽 가이드" },
  { href: "/guide-acquisition.html", label: "신차·중고차 취등록세 세율과 경차·전기차 감면 기준 정리" },
  { href: "/guide-fuel.html", label: "유종별 연비와 유류비 계산, 1km당 주행 원가 절감법" },
  { href: "/guide-installment.html", label: "자동차 할부 이자 계산과 선수금·기간별 월 납입금 비교" },
];

export default function Home() {
  return (
    <>
      <header className="bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 px-5 py-14 text-center text-white">
        <h1 className="mb-3 text-3xl font-extrabold tracking-tight">
          2027 스마트 자동차 세금·유류비·할부 계산기
        </h1>
        <p className="mx-auto max-w-xl text-base text-slate-300">
          자동차세, 취등록세, 유류비, 할부 이자까지 복잡한 차량 관련 비용을
          설치 없이 브라우저에서 1초 만에 정확하게 계산하세요.
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <div className="mb-12 grid gap-6 sm:grid-cols-2">
          {calculators.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg"
            >
              <div>
                <span
                  className={`mb-3.5 inline-block w-fit rounded-full px-2.5 py-1 text-xs font-bold ${c.badgeClass}`}
                >
                  {c.badge}
                </span>
                <h2 className="mb-2.5 text-xl font-bold text-slate-900">
                  {c.title}
                </h2>
                <p className="mb-5 text-sm text-slate-600">{c.desc}</p>
              </div>
              <span className="inline-block rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-700">
                계산기 바로가기 →
              </span>
            </Link>
          ))}
        </div>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-8">
          <h3 className="mb-4 border-b-2 border-slate-100 pb-3 text-lg font-bold text-slate-900">
            2027 자동차 실무 가이드 칼럼
          </h3>
          <ul className="space-y-2">
            {guides.map((g) => (
              <li key={g.href}>
                <a
                  href={g.href}
                  className="font-semibold text-blue-600 no-underline hover:underline"
                >
                  • {g.label} →
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-8">
          <h3 className="mb-4 border-b-2 border-slate-100 pb-3 text-lg font-bold text-slate-900">
            계산기 이용 안내
          </h3>
          <p className="mb-3.5 text-sm text-slate-600">
            <strong>1. 개인정보 보호 및 보안:</strong> 본 포털의 모든 계산기는
            사용자의 브라우저 내부(Client-side)에서만 연산을 수행합니다.
            입력하신 차량 가격, 배기량, 유류비 단가 등 어떠한 정보도 외부
            서버로 전송되거나 저장되지 않습니다.
          </p>
          <p className="mb-3.5 text-sm text-slate-600">
            <strong>2. 최신 법정 기준 반영:</strong> 지방세법상 자동차세
            배기량별 세율과 지방교육세, 차령 감면 규정, 취득세법상 차종별 세율과
            경차·친환경차 감면 제도, 공채 매입 비율 등 2027년 기준 제도를
            반영하여 설계되었습니다.
          </p>
          <p className="text-sm text-slate-600">
            <strong>3. 면책 고지:</strong> 모든 계산 결과는 의사결정을 돕기
            위한 모의 산출치이며, 실제 세금 신고·차량 등록·대출 실행 시에는
            관할 지자체와 금융기관의 최종 확인을 거치시기 바랍니다.
          </p>
        </section>

        <section className="mx-auto mt-6 max-w-5xl rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="mb-3 text-base font-bold text-slate-900">
            개인정보처리방침 및 운영 정책
          </h3>
          <p className="mb-3 text-sm text-slate-600">
            <strong>쿠키 및 광고 안내:</strong> 본 사이트는 방문자 통계 분석
            (Google Analytics) 및 맞춤형 광고 게재(Google AdSense)를 위해
            브라우저 쿠키를 사용할 수 있습니다. 모든 계산 데이터는 서버에
            저장되지 않고 즉시 파기됩니다.
          </p>
          <p className="text-sm text-slate-600">
            <strong>운영 및 문의:</strong> 서비스 오류 제보 및 제휴 문의는
            관리자 이메일(thirdwave252@gmail.com)로 접수해 주시기 바랍니다.
          </p>
        </section>
      </main>
    </>
  );
}
