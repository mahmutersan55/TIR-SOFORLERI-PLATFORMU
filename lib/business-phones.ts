export type BusinessPhoneContact = { label: string; number: string; href: string };

export function parseBusinessPhones(value: string | null | undefined): BusinessPhoneContact[] {
  if (!value?.trim()) return [];

  return value
    .split(/\s*(?:\||;|\n|\s-\s)\s*/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const match = entry.match(/(?:\+?\d[\d\s().-]{6,}\d)/);
      if (!match) return null;

      const number = match[0].trim();
      const digits = number.replace(/\D/g, "");
      if (digits.length < 7) return null;

      const label = entry.replace(match[0], "").replace(/[,:–—-]+$/g, "").trim();
      return {
        label,
        number,
        href: "tel:" + (number.startsWith("+") ? "+" : "") + digits,
      };
    })
    .filter((contact): contact is BusinessPhoneContact => contact !== null);
}
