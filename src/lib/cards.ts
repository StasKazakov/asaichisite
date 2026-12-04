import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";

export const MAX_CARDS = 15;

export type MetricValue = number | string;

export interface CardItem {
  id: string;
  name: string;
  plan: MetricValue;
  noplan: MetricValue;
  expired: MetricValue;
  problem: boolean;
}

export interface LoadCardsResult {
  cards: CardItem[];
  sourceFile: string | null;
}

function normalizeMetric(value: unknown): MetricValue {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || "—";
  }
  return "—";
}

function normalizeEntry(entry: unknown, index: number): CardItem | null {
  if (!entry || typeof entry !== "object") {
    return null;
  }

  const record = entry as Record<string, unknown>;
  const rawName = record.name ?? record.title;
  const name = typeof rawName === "string" ? rawName.trim() : "";

  if (!name) {
    return null;
  }

  const idValue = record.id;
  const id =
    typeof idValue === "string" || typeof idValue === "number"
      ? String(idValue)
      : `card-${index + 1}-${name}`;

  return {
    id,
    name,
    plan: normalizeMetric(record.plan),
    noplan: normalizeMetric(record.noplan),
    expired: normalizeMetric(record.expired),
    problem: Boolean(record.problem),
  };
}

function extractEntries(parsed: unknown): unknown[] {
  if (Array.isArray(parsed)) {
    return parsed;
  }

  if (parsed && typeof parsed === "object") {
    const record = parsed as Record<string, unknown>;
    if (Array.isArray(record.cards)) {
      return record.cards;
    }
    if (Array.isArray(record.items)) {
      return record.items;
    }
  }

  return [];
}

/**
 * Loads up to MAX_CARDS items from the first JSON file (preferring cards.json) in /data.
 */
export async function loadCardsFromDataDir(): Promise<LoadCardsResult> {
  await connection();

  const dataDir = path.join(process.cwd(), "data");
  let files: string[];

  try {
    files = await readdir(dataDir);
  } catch {
    return { cards: [], sourceFile: null };
  }

  const jsonFiles = files
    .filter((file) => file.toLowerCase().endsWith(".json"))
    .sort((a, b) => a.localeCompare(b));

  if (jsonFiles.length === 0) {
    return { cards: [], sourceFile: null };
  }

  const preferred =
    jsonFiles.find((file) => file.toLowerCase() === "cards.json") ?? jsonFiles[0];
  const filePath = path.join(dataDir, preferred);

  try {
    const raw = await readFile(filePath, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    const cards = extractEntries(parsed)
      .map((entry, index) => normalizeEntry(entry, index))
      .filter((card): card is CardItem => card !== null)
      .slice(0, MAX_CARDS);

    return { cards, sourceFile: preferred };
  } catch {
    return { cards: [], sourceFile: preferred };
  }
}
