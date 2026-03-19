import { BeerResult } from "../types";

const CREATED_BEERS_KEY = "vibe_brewery_created_beers";

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadCreatedBeers(): BeerResult[] {
  if (!isBrowser()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(CREATED_BEERS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as BeerResult[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCreatedBeer(beer: BeerResult) {
  if (!isBrowser()) {
    return;
  }

  const current = loadCreatedBeers();
  const next = [beer, ...current.filter((item) => item.id !== beer.id)];
  window.localStorage.setItem(CREATED_BEERS_KEY, JSON.stringify(next));
}

export function updateCreatedBeer(beerId: string, updates: Partial<BeerResult>) {
  if (!isBrowser()) {
    return;
  }

  const current = loadCreatedBeers();
  const next = current.map((item) => (item.id === beerId ? { ...item, ...updates } : item));
  window.localStorage.setItem(CREATED_BEERS_KEY, JSON.stringify(next));
}
