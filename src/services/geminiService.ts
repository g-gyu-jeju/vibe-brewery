import { GoogleGenAI, Type } from "@google/genai";
import { BeerResult, PersonaData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const OPEN_SOURCE_STYLE_GUIDES = [
  {
    source: "BJCP Style Guidelines (open reference)",
    summary: "style range for IBU, ABV, color, fermentation profile",
  },
  {
    source: "Brewer's Friend community recipes (open community reference)",
    summary: "popular grain/hop/yeast combinations by style",
  },
  {
    source: "BeerXML ecosystem (open schema reference)",
    summary: "structured recipe format for fermentables, hops, yeast and process",
  },
];

type GenerateRecipeResponse = Omit<BeerResult, "id" | "makerName" | "persona" | "createdAt">;

function buildPrompt(persona: PersonaData) {
  return `
다음 페르소나를 바탕으로 20L 기준 수제맥주 레시피를 설계하세요.

[페르소나]
- 이름: ${persona.drinkerName}
- 장소: ${persona.place}
- 시간: ${persona.time}
- 함께하는 사람: ${persona.companion}
- 기분: ${persona.mood}
- 성별: ${persona.gender}
- 나이: ${persona.age}
- 국적: ${persona.nationality}
- 종교: ${persona.religion}
- 현재 생각: ${persona.thoughts}
- 원하는 맛/향 키워드: ${persona.flavorKeywords}
- 원하는 스타일 느낌: ${persona.styleHint}
- 추가 메모: ${persona.extraNote}

[오픈소스 스타일 참고]
${OPEN_SOURCE_STYLE_GUIDES.map((item) => `- ${item.source}: ${item.summary}`).join("\n")}

[규칙]
1) 위 페르소나에 맞춰 스타일이 자동 선택되거나 창의적으로 조합되어야 함
2) 재료/공정은 실제 브루잉 가능한 수치여야 함
3) 설명은 한국어, image_prompt/label_prompt는 영어
4) 결과는 JSON만 반환
`;
}

export async function generateBeerRecipe(persona: PersonaData): Promise<GenerateRecipeResponse> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: buildPrompt(persona),
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          beer_name: { type: Type.STRING },
          style: { type: Type.STRING },
          abv: { type: Type.NUMBER },
          ibu: { type: Type.NUMBER },
          srm: { type: Type.NUMBER },
          description: { type: Type.STRING },
          recipe: {
            type: Type.OBJECT,
            properties: {
              batch_size_liters: { type: Type.NUMBER },
              boil_time_min: { type: Type.NUMBER },
              mash_temp_celsius: { type: Type.NUMBER },
              og: { type: Type.NUMBER },
              fg: { type: Type.NUMBER },
              fermentables: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    amount_kg: { type: Type.NUMBER },
                    type: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                },
              },
              hops: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    amount_g: { type: Type.NUMBER },
                    alpha_acid_percent: { type: Type.NUMBER },
                    timing: { type: Type.STRING },
                    purpose: { type: Type.STRING },
                  },
                },
              },
              yeast: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  lab: { type: Type.STRING },
                  attenuation_percent: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                },
              },
              brewing_steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
          glass_type: { type: Type.STRING },
          color_hex: { type: Type.STRING },
          serving_temp_celsius: { type: Type.NUMBER },
          food_pairing: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          image_prompt: { type: Type.STRING },
          label_prompt: { type: Type.STRING },
        },
        required: [
          "beer_name",
          "style",
          "abv",
          "ibu",
          "srm",
          "description",
          "recipe",
          "glass_type",
          "color_hex",
          "serving_temp_celsius",
          "food_pairing",
          "image_prompt",
          "label_prompt",
        ],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateBeerImages(imagePrompt: string, labelPrompt: string) {
  const [glassResponse, labelResponse] = await Promise.all([
    ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: imagePrompt,
      config: { imageConfig: { aspectRatio: "1:1" } },
    }),
    ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: labelPrompt,
      config: { imageConfig: { aspectRatio: "1:1" } },
    }),
  ]);

  let glass_url = "";
  let label_url = "";

  for (const part of glassResponse.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      glass_url = `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  for (const part of labelResponse.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      label_url = `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  return { glass_url, label_url };
}
