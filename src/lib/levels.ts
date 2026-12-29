export const RESELLER_LEVELS = ["BRONCE", "PLATA", "ORO", "PLATINO"] as const;
export type ResellerLevel = (typeof RESELLER_LEVELS)[number];

export const LEVEL_LABELS: Record<ResellerLevel, string> = {
  BRONCE: "Bronce",
  PLATA: "Plata",
  ORO: "Oro",
  PLATINO: "Platino",
};

export function parseLevel(value: unknown): ResellerLevel {
  return RESELLER_LEVELS.find((l) => l === value) ?? "BRONCE";
}

type LevelSettings = {
  commissionBronce: number | null;
  commissionPlata: number | null;
  commissionOro: number | null;
  commissionPlatino: number | null;
};

/** % de comisión de un nivel, o null si el negocio todavía no lo definió. */
export function levelPercent(settings: LevelSettings, level: string): number | null {
  switch (parseLevel(level)) {
    case "BRONCE":
      return settings.commissionBronce;
    case "PLATA":
      return settings.commissionPlata;
    case "ORO":
      return settings.commissionOro;
    case "PLATINO":
      return settings.commissionPlatino;
  }
}

export function commissionFor(amount: number, percent: number | null): number | null {
  return percent === null ? null : Math.round((amount * percent) / 100);
}

export function formatPercent(percent: number): string {
  return `${percent.toLocaleString("es-AR", { maximumFractionDigits: 2 })}%`;
}
