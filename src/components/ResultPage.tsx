import { useMemo, useState } from "react";
import { Lock, Store, Wallet } from "lucide-react";
import { updateCreatedBeer } from "../services/storageService";
import { BeerResult, SellingMode } from "../types";

export default function ResultPage({ beer, onReset }: { beer: BeerResult; onReset: () => void }) {
  const [mode, setMode] = useState<SellingMode | undefined>(beer.decision);
  const [priceInput, setPriceInput] = useState<string>(beer.listedPriceKrw ? String(beer.listedPriceKrw) : "12000");

  const listedPrice = Number(priceInput) || 0;
  const makerShare = useMemo(() => Math.round(listedPrice * 0.05), [listedPrice]);

  const handleSell = () => {
    if (listedPrice <= 0) {
      alert("판매금액을 입력해 주세요.");
      return;
    }
    setMode("sell");
    updateCreatedBeer(beer.id, {
      decision: "sell",
      listedPriceKrw: listedPrice,
      makerShareKrw: makerShare,
    });
  };

  const handlePrivate = () => {
    setMode("private");
    updateCreatedBeer(beer.id, {
      decision: "private",
      listedPriceKrw: undefined,
      makerShareKrw: undefined,
    });
  };

  return (
    <div className="min-h-screen pb-24 px-4 pt-10 md:pt-14 max-w-5xl mx-auto space-y-10">
      <div className="grain-overlay" />

      <header className="space-y-3 text-center">
        <p className="inline-block px-3 py-1 text-xs uppercase tracking-widest rounded-full border border-brew-amber/30 text-brew-amber">
          {beer.style}
        </p>
        <h1 className="text-4xl md:text-6xl">{beer.beer_name}</h1>
        <p className="text-brew-cream/70 max-w-2xl mx-auto">{beer.description}</p>
      </header>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl overflow-hidden border border-brew-cream/10 bg-brew-cream/5">
          <img src={beer.glass_url} alt={beer.beer_name} className="w-full aspect-square object-cover" />
          <div className="p-4 text-sm text-brew-cream/70">
            추천 잔: {beer.glass_type} / 색상:{" "}
            <span className="inline-block w-3 h-3 rounded-full align-middle" style={{ backgroundColor: beer.color_hex }} />
            {" "}{beer.color_hex}
          </div>
        </div>
        <div className="rounded-2xl overflow-hidden border border-brew-cream/10 bg-brew-cream/5">
          <img src={beer.label_url} alt={`${beer.beer_name} 라벨`} className="w-full aspect-square object-cover" />
          <div className="p-4 text-sm text-brew-cream/70">AI가 생성한 전용 라벨 이미지</div>
        </div>
      </section>

      <section className="grid md:grid-cols-4 gap-4">
        <Metric label="ABV" value={`${beer.abv}%`} />
        <Metric label="IBU" value={String(beer.ibu)} />
        <Metric label="SRM" value={String(beer.srm)} />
        <Metric label="배치" value={`${beer.recipe.batch_size_liters}L`} />
      </section>

      <section className="rounded-2xl border border-brew-cream/10 bg-brew-cream/5 p-6 space-y-4">
        <h3 className="text-2xl">레시피 하이라이트</h3>
        <p className="text-brew-cream/70">매싱 {beer.recipe.mash_temp_celsius}°C / 보일 {beer.recipe.boil_time_min}분 / OG {beer.recipe.og} / FG {beer.recipe.fg}</p>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <h4 className="text-brew-amber">몰트</h4>
            {beer.recipe.fermentables.map((item, index) => (
              <p key={`${item.name}-${index}`} className="text-brew-cream/80">
                {item.name} {item.amount_kg ? `${item.amount_kg}kg` : ""}
              </p>
            ))}
          </div>
          <div className="space-y-2">
            <h4 className="text-brew-amber">홉</h4>
            {beer.recipe.hops.map((item, index) => (
              <p key={`${item.name}-${index}`} className="text-brew-cream/80">
                {item.name} {item.amount_g ? `${item.amount_g}g` : ""} {item.timing ? `(${item.timing})` : ""}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-brew-amber/30 bg-brew-amber/5 p-6 space-y-5">
        <h3 className="text-2xl">판매 또는 개인소장 선택</h3>
        <p className="text-brew-cream/70">판매를 선택하면 판매금액의 5%를 제조자에게 쉐어합니다.</p>
        <div className="grid md:grid-cols-2 gap-4">
          <button
            onClick={handleSell}
            className={`rounded-2xl border p-5 text-left space-y-3 ${mode === "sell" ? "border-brew-amber bg-brew-amber/20" : "border-brew-cream/20 bg-brew-cream/5"}`}
          >
            <div className="flex items-center gap-2 text-brew-amber">
              <Store size={18} />
              <span className="font-semibold">판매하기</span>
            </div>
            <label className="block text-sm text-brew-cream/70">
              판매금액 (KRW)
              <input
                type="number"
                min={0}
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="mt-2 w-full rounded-xl border border-brew-cream/20 bg-brew-black/30 px-3 py-2"
              />
            </label>
            <p className="text-sm text-brew-cream/80">
              제조자 수익(5%): <span className="text-brew-amber font-semibold">{makerShare.toLocaleString()}원</span>
            </p>
          </button>

          <button
            onClick={handlePrivate}
            className={`rounded-2xl border p-5 text-left space-y-3 ${mode === "private" ? "border-brew-amber bg-brew-amber/20" : "border-brew-cream/20 bg-brew-cream/5"}`}
          >
            <div className="flex items-center gap-2 text-brew-cream">
              <Lock size={18} />
              <span className="font-semibold">개인소장</span>
            </div>
            <p className="text-sm text-brew-cream/80">개인소장을 선택하면 해당 레시피는 만든 사람만 마실 수 있도록 비공개로 저장됩니다.</p>
          </button>
        </div>

        {mode && (
          <div className="rounded-xl border border-brew-cream/20 bg-brew-black/30 px-4 py-3 text-sm flex items-center gap-2">
            <Wallet size={16} className="text-brew-amber" />
            {mode === "sell"
              ? `판매 모드가 저장되었습니다. 판매가 ${listedPrice.toLocaleString()}원, 제조자 쉐어 ${makerShare.toLocaleString()}원`
              : "개인소장 모드가 저장되었습니다. 해당 맥주는 제조자 전용으로 관리됩니다."}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-brew-cream/10 bg-brew-cream/5 p-6 space-y-2 text-sm">
        <h3 className="text-xl">페르소나 요약</h3>
        <p className="text-brew-cream/80">{beer.persona.drinkerName} / {beer.persona.gender} / {beer.persona.age}세 / {beer.persona.nationality}</p>
        <p className="text-brew-cream/70">{beer.persona.place} · {beer.persona.time} · {beer.persona.companion}</p>
        <p className="text-brew-cream/70">기분: {beer.persona.mood} / 생각: {beer.persona.thoughts}</p>
      </section>

      <div className="text-center">
        <button onClick={onReset} className="underline underline-offset-4 text-brew-cream/70 hover:text-brew-amber">
          처음으로 돌아가기
        </button>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-brew-cream/10 bg-brew-cream/5 p-4 text-center">
      <p className="text-xs uppercase tracking-widest text-brew-cream/50">{label}</p>
      <p className="text-2xl text-brew-amber font-semibold">{value}</p>
    </div>
  );
}
