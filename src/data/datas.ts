/** Datas no formato AAAA-MM-DD, no fuso do celular (só contas, sem React: dá para testar). */
export function diaDe(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

export function somarDias(dia: string, n: number) {
  const [a, m, d] = dia.split('-').map(Number);
  return diaDe(new Date(a, m - 1, d + n));
}
