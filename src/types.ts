export type SellingMode = "sell" | "private";

export type PersonaData = {
  drinkerName: string;
  place: string;
  time: string;
  companion: string;
  mood: string;
  gender: string;
  age: string;
  nationality: string;
  religion: string;
  thoughts: string;
  flavorKeywords: string;
  styleHint: string;
  extraNote: string;
};

export type RecipeItem = {
  name: string;
  amount_kg?: number;
  amount_g?: number;
  type?: string;
  description?: string;
  timing?: string;
  purpose?: string;
};

export type BeerRecipe = {
  batch_size_liters: number;
  boil_time_min: number;
  mash_temp_celsius: number;
  og: number;
  fg: number;
  fermentables: RecipeItem[];
  hops: RecipeItem[];
  yeast: {
    name: string;
    lab: string;
    attenuation_percent: number;
    description: string;
  };
  brewing_steps: string[];
};

export type BeerResult = {
  id: string;
  persona: PersonaData;
  beer_name: string;
  style: string;
  abv: number;
  ibu: number;
  srm: number;
  description: string;
  recipe: BeerRecipe;
  glass_type: string;
  color_hex: string;
  serving_temp_celsius: number;
  food_pairing: string[];
  glass_url: string;
  label_url: string;
  image_prompt?: string;
  label_prompt?: string;
  makerName: string;
  decision?: SellingMode;
  listedPriceKrw?: number;
  makerShareKrw?: number;
  createdAt: string;
};
