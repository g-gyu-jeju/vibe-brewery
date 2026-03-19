import { ReactNode, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { generateBeerImages, generateBeerRecipe } from "../services/geminiService";
import { saveCreatedBeer } from "../services/storageService";
import { BeerResult, PersonaData } from "../types";

const INITIAL_PERSONA: PersonaData = {
  drinkerName: "",
  place: "",
  time: "",
  companion: "",
  mood: "",
  gender: "",
  age: "",
  nationality: "",
  religion: "",
  thoughts: "",
  flavorKeywords: "",
  styleHint: "",
  extraNote: "",
};

const TOTAL_STEPS = 4;

export default function CreatePage({ onComplete }: { onComplete: (result: BeerResult) => void }) {
  const [step, setStep] = useState(1);
  const [persona, setPersona] = useState<PersonaData>(INITIAL_PERSONA);
  const [makerName, setMakerName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("페르소나를 분석하는 중입니다...");

  const progress = useMemo(() => (step / TOTAL_STEPS) * 100, [step]);

  const updatePersona = (updates: Partial<PersonaData>) => {
    setPersona((prev) => ({ ...prev, ...updates }));
  };

  const canGoNext = useMemo(() => {
    if (step === 1) {
      return Boolean(persona.drinkerName && persona.place && persona.time && persona.companion && persona.mood);
    }
    if (step === 2) {
      return Boolean(persona.gender && persona.age && persona.nationality && persona.religion && persona.thoughts);
    }
    if (step === 3) {
      return Boolean(persona.flavorKeywords && persona.styleHint);
    }
    if (step === 4) {
      return Boolean(makerName);
    }
    return false;
  }, [makerName, persona, step]);

  const nextStep = () => {
    if (!canGoNext) {
      alert("필수 항목을 먼저 입력해 주세요.");
      return;
    }
    setStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
  };

  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleSubmit = async () => {
    if (!canGoNext) {
      alert("제조자 이름을 입력해 주세요.");
      return;
    }

    setIsLoading(true);
    try {
      setLoadingText("페르소나를 맥주 레시피로 변환 중입니다...");
      const beerData = await generateBeerRecipe(persona);

      setLoadingText("맥주 색감과 잔 이미지를 만드는 중입니다...");
      const images = await generateBeerImages(beerData.image_prompt, beerData.label_prompt);

      const finalResult: BeerResult = {
        ...beerData,
        ...images,
        persona,
        makerName,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };

      saveCreatedBeer(finalResult);
      onComplete(finalResult);
    } catch (error) {
      console.error(error);
      alert("레시피 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen px-4 flex flex-col items-center justify-center text-center gap-5">
        <div className="grain-overlay" />
        <Loader2 className="animate-spin text-brew-amber" size={56} />
        <h2 className="text-2xl md:text-3xl">브루잉 콘셉트 생성 중</h2>
        <p className="text-brew-cream/70">{loadingText}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-10 md:py-14 max-w-4xl mx-auto relative">
      <div className="grain-overlay" />
      <div className="mb-10">
        <p className="text-sm tracking-widest uppercase text-brew-amber">Step {step} / {TOTAL_STEPS}</p>
        <div className="h-2 mt-3 rounded-full bg-brew-cream/10 overflow-hidden">
          <motion.div
            className="h-full bg-brew-amber"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -20, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          {step === 1 && <PersonaSceneStep persona={persona} updatePersona={updatePersona} />}
          {step === 2 && <PersonaIdentityStep persona={persona} updatePersona={updatePersona} />}
          {step === 3 && <PersonaTasteStep persona={persona} updatePersona={updatePersona} />}
          {step === 4 && <SubmitStep makerName={makerName} setMakerName={setMakerName} persona={persona} />}
        </motion.section>
      </AnimatePresence>

      <div className="mt-10 flex items-center justify-between">
        <button
          onClick={prevStep}
          disabled={step === 1}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brew-cream/20 disabled:opacity-30"
        >
          <ChevronLeft size={18} />
          이전
        </button>
        {step < TOTAL_STEPS ? (
          <button
            onClick={nextStep}
            className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-brew-amber text-brew-black font-semibold"
          >
            다음
            <ChevronRight size={18} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="px-6 py-2 rounded-full bg-brew-amber text-brew-black font-semibold"
          >
            레시피 생성하기
          </button>
        )}
      </div>
    </div>
  );
}

function PersonaSceneStep({
  persona,
  updatePersona,
}: {
  persona: PersonaData;
  updatePersona: (updates: Partial<PersonaData>) => void;
}) {
  return (
    <>
      <header className="space-y-2">
        <h2 className="text-3xl md:text-4xl">누가, 어디서, 어떤 순간에 마시나요?</h2>
        <p className="text-brew-cream/70">장소와 시간을 구체화할수록 맥주 캐릭터가 선명해집니다.</p>
      </header>
      <Field label="마시는 사람 이름">
        <input
          value={persona.drinkerName}
          onChange={(e) => updatePersona({ drinkerName: e.target.value })}
          className="form-input"
          placeholder="예: 민지"
        />
      </Field>
      <Field label="상세 장소">
        <input
          value={persona.place}
          onChange={(e) => updatePersona({ place: e.target.value })}
          className="form-input"
          placeholder="예: 제주 애월 바다 앞 루프탑"
        />
      </Field>
      <Field label="시간">
        <input
          value={persona.time}
          onChange={(e) => updatePersona({ time: e.target.value })}
          className="form-input"
          placeholder="예: 일몰 직후 저녁 7시"
        />
      </Field>
      <Field label="함께하는 사람">
        <input
          value={persona.companion}
          onChange={(e) => updatePersona({ companion: e.target.value })}
          className="form-input"
          placeholder="예: 대학 친구 2명"
        />
      </Field>
      <Field label="현재 기분">
        <input
          value={persona.mood}
          onChange={(e) => updatePersona({ mood: e.target.value })}
          className="form-input"
          placeholder="예: 여행 첫날의 설렘"
        />
      </Field>
    </>
  );
}

function PersonaIdentityStep({
  persona,
  updatePersona,
}: {
  persona: PersonaData;
  updatePersona: (updates: Partial<PersonaData>) => void;
}) {
  return (
    <>
      <header className="space-y-2">
        <h2 className="text-3xl md:text-4xl">페르소나 정체성을 구체화해요</h2>
        <p className="text-brew-cream/70">국적·종교·연령 정보는 향/재료 선호를 추론하는 데 활용됩니다.</p>
      </header>
      <Field label="성별">
        <input
          value={persona.gender}
          onChange={(e) => updatePersona({ gender: e.target.value })}
          className="form-input"
          placeholder="예: 여성"
        />
      </Field>
      <Field label="나이">
        <input
          value={persona.age}
          onChange={(e) => updatePersona({ age: e.target.value })}
          className="form-input"
          placeholder="예: 34"
        />
      </Field>
      <Field label="국적">
        <input
          value={persona.nationality}
          onChange={(e) => updatePersona({ nationality: e.target.value })}
          className="form-input"
          placeholder="예: 대한민국"
        />
      </Field>
      <Field label="종교">
        <input
          value={persona.religion}
          onChange={(e) => updatePersona({ religion: e.target.value })}
          className="form-input"
          placeholder="예: 무교"
        />
      </Field>
      <Field label="어떤 생각을 하나요?">
        <textarea
          value={persona.thoughts}
          onChange={(e) => updatePersona({ thoughts: e.target.value })}
          className="form-textarea"
          placeholder="예: 오랜만에 쉬는 날이라 지금을 오래 기억하고 싶다."
        />
      </Field>
    </>
  );
}

function PersonaTasteStep({
  persona,
  updatePersona,
}: {
  persona: PersonaData;
  updatePersona: (updates: Partial<PersonaData>) => void;
}) {
  return (
    <>
      <header className="space-y-2">
        <h2 className="text-3xl md:text-4xl">원하는 느낌을 말해 주세요</h2>
        <p className="text-brew-cream/70">스타일을 몰라도 키워드만으로 레시피를 생성합니다.</p>
      </header>
      <Field label="맛/향 키워드">
        <textarea
          value={persona.flavorKeywords}
          onChange={(e) => updatePersona({ flavorKeywords: e.target.value })}
          className="form-textarea"
          placeholder="예: 시트러스, 가벼운 바디, 깨끗한 피니시"
        />
      </Field>
      <Field label="원하는 맥주 스타일 느낌">
        <input
          value={persona.styleHint}
          onChange={(e) => updatePersona({ styleHint: e.target.value })}
          className="form-input"
          placeholder="예: 여름에 마시기 좋은 상쾌한 에일"
        />
      </Field>
      <Field label="추가 요청">
        <textarea
          value={persona.extraNote}
          onChange={(e) => updatePersona({ extraNote: e.target.value })}
          className="form-textarea"
          placeholder="예: 맵지 않은 제주 음식과 페어링 좋게"
        />
      </Field>
    </>
  );
}

function SubmitStep({
  makerName,
  setMakerName,
  persona,
}: {
  makerName: string;
  setMakerName: (name: string) => void;
  persona: PersonaData;
}) {
  return (
    <>
      <header className="space-y-2">
        <h2 className="text-3xl md:text-4xl">생성 전 마지막 확인</h2>
        <p className="text-brew-cream/70">완성된 맥주의 제조자 이름과 핵심 페르소나를 확인합니다.</p>
      </header>
      <Field label="제조자 이름">
        <input
          value={makerName}
          onChange={(e) => setMakerName(e.target.value)}
          className="form-input"
          placeholder="예: 김현우"
        />
      </Field>
      <div className="rounded-2xl border border-brew-cream/10 bg-brew-cream/5 p-5 text-sm text-brew-cream/80 space-y-2">
        <p>페르소나: {persona.drinkerName || "-"} / {persona.age || "-"}세 / {persona.nationality || "-"}</p>
        <p>상황: {persona.place || "-"} / {persona.time || "-"} / {persona.companion || "-"}</p>
        <p>키워드: {persona.flavorKeywords || "-"}</p>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm tracking-wide text-brew-cream/80">{label}</span>
      {children}
    </label>
  );
}
