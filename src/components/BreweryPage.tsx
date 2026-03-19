import { useMemo } from "react";
import { ArrowLeft, Lock, ShoppingBag, User } from "lucide-react";
import { loadCreatedBeers } from "../services/storageService";

export default function BreweryPage({ onBack }: { onBack: () => void }) {
  const beers = useMemo(() => loadCreatedBeers(), []);
  const publicBeers = beers.filter((item) => item.decision === "sell");
  const privateCount = beers.filter((item) => item.decision === "private").length;

  return (
    <div className="min-h-screen px-4 md:px-8 py-8 max-w-6xl mx-auto space-y-8">
      <div className="grain-overlay" />

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-full border border-brew-cream/20">
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-3xl">브루어리 갤러리</h1>
        </div>
        <p className="text-sm text-brew-cream/70">
          공개 판매 맥주 {publicBeers.length}개 / 개인소장 맥주 {privateCount}개
        </p>
      </header>

      {publicBeers.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-brew-cream/20 p-10 text-center text-brew-cream/70">
          아직 공개 판매로 전환된 맥주가 없습니다. 결과 화면에서 판매하기를 선택해 보세요.
        </section>
      ) : (
        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {publicBeers.map((beer) => (
            <article key={beer.id} className="rounded-2xl overflow-hidden border border-brew-cream/10 bg-brew-cream/5">
              <img src={beer.glass_url} alt={beer.beer_name} className="w-full aspect-square object-cover" />
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl">{beer.beer_name}</h2>
                  <span className="text-xs px-2 py-1 rounded-full bg-brew-amber/20 text-brew-amber">{beer.style}</span>
                </div>
                <p className="text-sm text-brew-cream/70 line-clamp-2">{beer.description}</p>
                <div className="text-xs text-brew-cream/70 space-y-1">
                  <p className="flex items-center gap-1">
                    <User size={14} />
                    제조자: {beer.makerName}
                  </p>
                  <p className="flex items-center gap-1">
                    <ShoppingBag size={14} />
                    판매가: {(beer.listedPriceKrw || 0).toLocaleString()}원
                  </p>
                  <p className="flex items-center gap-1">
                    <Lock size={14} />
                    제조자 쉐어: {(beer.makerShareKrw || 0).toLocaleString()}원 (5%)
                  </p>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
