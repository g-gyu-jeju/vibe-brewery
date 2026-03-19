import { ReactNode } from "react";
import { Beer, ChevronRight, ShoppingBag, Sparkles, UserRound } from "lucide-react";

export default function LandingPage({
  onStart,
  onGoToGallery,
}: {
  onStart: () => void;
  onGoToGallery: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="grain-overlay" />
      <header className="flex justify-between items-center px-6 md:px-10 py-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brew-amber text-brew-black flex items-center justify-center">
            <Beer size={20} />
          </div>
          <span className="text-2xl font-display">Jeju Vibe Brewery</span>
        </div>
        <button onClick={onGoToGallery} className="text-sm text-brew-cream/70 hover:text-brew-amber">
          브루어리 갤러리
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-5">
        <div className="max-w-4xl text-center space-y-8">
          <h1 className="text-5xl md:text-8xl leading-tight">
            제주 여행의 기분을
            <br />
            <span className="text-brew-amber">나만의 맥주</span>로
          </h1>
          <p className="text-lg md:text-2xl text-brew-cream/75 leading-relaxed">
            스타일을 몰라도 괜찮습니다. 장소, 시간, 함께한 사람, 감정을 입력하면 페르소나 기반으로
            레시피와 맥주 이미지를 만듭니다.
          </p>
          <div>
            <button
              onClick={onStart}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-brew-amber text-brew-black font-semibold"
            >
              체험 시작하기
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </main>

      <section className="grid md:grid-cols-3 gap-4 px-6 md:px-10 pb-10">
        <Feature
          icon={<UserRound size={18} className="text-brew-amber" />}
          title="페르소나 기반 생성"
          description="성별, 나이, 국적, 종교, 생각까지 반영해 맥주를 추천합니다."
        />
        <Feature
          icon={<Sparkles size={18} className="text-brew-amber" />}
          title="레시피 + 이미지 자동화"
          description="20L 기준 브루잉 레시피와 맥주 색, 어울리는 잔 이미지를 제공합니다."
        />
        <Feature
          icon={<ShoppingBag size={18} className="text-brew-amber" />}
          title="판매 수익 쉐어"
          description="판매 선택 시 금액의 5%를 제조자에게 정산합니다."
        />
      </section>
    </div>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-brew-cream/10 bg-brew-cream/5 p-5 space-y-2">
      <div>{icon}</div>
      <h3 className="text-xl">{title}</h3>
      <p className="text-sm text-brew-cream/70">{description}</p>
    </div>
  );
}
