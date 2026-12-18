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
    withCountry = `5591${digits}`;
  }

  if (!/^55\d{10,11}$/.test(withCountry)) {
    return null;
  }

  return withCountry;
}

export function buildWhatsAppLink(whatsapp: string, postTitle: string, tipo = 'produto'): string {
  const action =
    tipo === 'servico'
      ? 'quero um orçamento para'
      : tipo === 'oferta'
        ? 'quero aproveitar a oferta'
        : tipo === 'evento'
          ? 'quero saber mais sobre'
          : 'quero comprar';

  const text = `Oi! Vi no Bora Vizinho e ${action} *${postTitle}*. Bora fechar?`;
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
}
