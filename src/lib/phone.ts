// Características argentinas de 3 dígitos. "11" tiene 2 y el resto tiene 4.
const THREE_DIGIT_AREA_CODES = new Set(
  (
    "220 221 223 230 236 237 249 260 261 263 264 266 280 291 294 297 298 299 336 341 342 343 " +
    "345 348 351 353 358 362 364 370 376 379 380 381 383 385 387 388"
  ).split(" ")
);

function areaCodeLength(digits: string): number {
  if (digits.startsWith("11")) return 2;
  return THREE_DIGIT_AREA_CODES.has(digits.slice(0, 3)) ? 3 : 4;
}

/**
 * Convierte un teléfono escrito a mano ("0249 15-444-4444", "+54 9 2281 44-4444")
 * al formato que usa wa.me (549 + característica + número).
 * Devuelve null si no parece un celular completo.
 */
export function toWhatsappNumber(phone: string | null): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  const international = phone.trim().startsWith("+") || digits.startsWith("00");
  digits = digits.replace(/^00/, "");

  if (international && !digits.startsWith("54")) {
    return digits.length >= 8 && digits.length <= 15 ? digits : null;
  }

  if (digits.startsWith("54") && digits.length >= 12) digits = digits.slice(2);
  if (digits.startsWith("9") && digits.length >= 11) digits = digits.slice(1);
  digits = digits.replace(/^0/, "");

  if (digits.length === 12) {
    const area = areaCodeLength(digits);
    if (digits.slice(area, area + 2) === "15") {
      digits = digits.slice(0, area) + digits.slice(area + 2);
    }
  }

  return /^[1-3]\d{9}$/.test(digits) ? `549${digits}` : null;
}
