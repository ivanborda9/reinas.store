function hasValidCheckDigit(block: string, weights: number[]): boolean {
  const sum = weights.reduce((acc, weight, i) => acc + weight * Number(block[i]), 0);
  return (10 - (sum % 10)) % 10 === Number(block[weights.length]);
}

/** Valida un CBU o CVU de 22 números con sus dos dígitos verificadores. */
export function isValidCbu(value: string): boolean {
  if (!/^\d{22}$/.test(value)) return false;
  return (
    hasValidCheckDigit(value.slice(0, 8), [7, 1, 3, 9, 7, 1, 3]) &&
    hasValidCheckDigit(value.slice(8), [3, 9, 7, 1, 3, 9, 7, 1, 3, 9, 7, 1, 3])
  );
}

/** Devuelve el CBU/CVU o alias normalizado, o null si no es válido. */
export function parseBankAccount(raw: string): string | null {
  const compact = raw.trim().replace(/\s/g, "");
  const digits = compact.replace(/-/g, "");
  if (/^\d+$/.test(digits)) return isValidCbu(digits) ? digits : null;
  return /^[A-Za-z0-9.-]{6,20}$/.test(compact) ? compact.toUpperCase() : null;
}
