/**
 * Normaliza um número de telefone brasileiro para o formato `5591XXXXXXXXX` (ou `55 + DDD + número`).
 */
export function normalizeWhatsApp(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;

  let withCountry = digits;
  if (digits.length === 10 || digits.length === 11) {
    withCountry = `55${digits}`;
  } else if (digits.length === 8 || digits.length === 9) {
    // Assume DDD 91 (Belém-PA) se o usuário informou sem DDD
    withCountry = `5591${digits}`;
  }

  // Formato válido esperado: 55 + 2 dígitos DDD + 8 ou 9 dígitos
  if (!/^55\d{10,11}$/.test(withCountry)) {
    return null;
  }

  return withCountry;
}

export function buildWhatsAppLink(whatsapp: string, postTitle: string): string {
  const text = `Oi! Vi seu anúncio *${postTitle}* no Bora Vizinho e quero saber mais.`;
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
}
