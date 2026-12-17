export function whatsappLink(phone: string, text: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function consultationGreeting(companyName: string): string {
  return `Здравствуйте! Хочу получить консультацию в ${companyName}.`;
}
