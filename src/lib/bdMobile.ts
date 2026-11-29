/**
 * Bangladeshi mobile numbers. Buyers type them every way: with Bangla digits
 * (০১৭…), with +880 / 880, with spaces or dashes. Everything is normalised to
 * the 11-digit local form 01XXXXXXXXX. (Client-safe.)
 */

/** Bangla digits (০–৯) → ASCII digits; other characters unchanged. */
export function asciiDigits(s: string): string {
  return (s || "").replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
}

/** Normalise to 01XXXXXXXXX, or "" when it is not a valid BD mobile number. */
export function normalizeBdMobile(input: string): string {
  let d = asciiDigits(input).replace(/\D/g, "");
  if (d.startsWith("880")) d = d.slice(2); // 8801XXXXXXXXX → 01XXXXXXXXX
  else if (/^1[3-9]\d{8}$/.test(d)) d = `0${d}`; // typed without the leading 0
  return /^01[3-9]\d{8}$/.test(d) ? d : "";
}

export const BD_MOBILE_HINT = "১১ সংখ্যার নম্বর, 01 দিয়ে শুরু";
export const BD_MOBILE_ERROR = "সঠিক মোবাইল নম্বর দিন — ১১ সংখ্যা, 01 দিয়ে শুরু।";
