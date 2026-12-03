// Fictional data used across the demo. None of it comes from the real system.

export const INSTITUTION = {
  name: "Centro de Suboficiales Retirados y Pensionados",
  subtitle: "Personal de Gendarmería Nacional",
  legal:
    "Centro de Suboficiales Retirados y Pensionados de la República Argentina Civil del Personal de Gendarmería Nacional",
  igj: "Inscripción I.G.J. N.º 1556096 · Resolución General N.º 000831",
  cuit: "CUIT 30-71211776-8",
  whatsapp: "11 3148 9197",
  whatsappUrl: "https://wa.me/5491131489197",
  whatsappHours: "Lun a vie · 10 a 13 h y 14 a 16 h",
  instagram: "@centroretiradosgn",
  instagramUrl: "https://www.instagram.com/centroretiradosgn/",
};

export const SOCIO = {
  apellido: "Fernández",
  nombre: "Ricardo",
  bono: "048213",
  documento: "14.582.907",
  cuotasPagas: 9,
  cuotasTotales: 12,
  ultimaActualizacion: "Noviembre 2026",
  premios: [
    { titulo: "Orden de compra $250.000", sorteo: "Sorteo N.º 14" },
    { titulo: "Smart TV 50\" 4K", sorteo: "Sorteo N.º 31" },
  ],
};

// Next draw: first Saturday after today at 11:00 local time
export function nextDrawDate(from = new Date()) {
  const d = new Date(from);
  d.setHours(11, 0, 0, 0);
  let add = (6 - d.getDay() + 7) % 7;
  if (add === 0 && from >= d) add = 7;
  d.setDate(d.getDate() + add);
  return d;
}

export const KPIS = [
  { label: "Socios activos", value: 3482, delta: "+4,2%", trend: [22, 24, 23, 27, 29, 31, 30, 34, 36, 38] },
  { label: "Bonos al día", value: 91, suffix: "%", delta: "+1,8 pts", trend: [80, 82, 81, 84, 86, 85, 88, 89, 90, 91] },
  { label: "WhatsApp registrados", value: 2104, delta: "+312", trend: [10, 12, 15, 17, 20, 24, 27, 31, 36, 42] },
  { label: "Premios entregados", value: 148, delta: "+12 este mes", trend: [4, 6, 5, 8, 9, 11, 10, 13, 12, 15] },
];

export const COBRANZA = [
  { mes: "Jun", valor: 71 },
  { mes: "Jul", valor: 78 },
  { mes: "Ago", valor: 74 },
  { mes: "Sep", valor: 83 },
  { mes: "Oct", valor: 88 },
  { mes: "Nov", valor: 91 },
];

export const CARGAS = [
  { archivo: "padron_noviembre_2026.xlsx", filas: 3482, fecha: "28 nov · 18:42", estado: "ok" as const },
  { archivo: "padron_octubre_2026.xlsx", filas: 3401, fecha: "30 oct · 17:15", estado: "ok" as const },
  { archivo: "ganadores_sorteo_31.xlsx", filas: 24, fecha: "19 oct · 12:03", estado: "ok" as const },
];

export const GANADORES = [
  { bono: "048213", apellido: "Fernández, Ricardo", premio: "Smart TV 50\" 4K", sorteo: 31, provincia: "Buenos Aires" },
  { bono: "011907", apellido: "Acosta, Mirta", premio: "Orden de compra $250.000", sorteo: 31, provincia: "Córdoba" },
  { bono: "103554", apellido: "Ledesma, Juan C.", premio: "Bicicleta rodado 29", sorteo: 31, provincia: "Salta" },
  { bono: "072610", apellido: "Ríos, Norma", premio: "Heladera no frost", sorteo: 30, provincia: "Misiones" },
  { bono: "090311", apellido: "Benítez, Héctor", premio: "Orden de compra $150.000", sorteo: 30, provincia: "Corrientes" },
  { bono: "035872", apellido: "Sosa, Graciela", premio: "Notebook 15\"", sorteo: 30, provincia: "Santa Fe" },
  { bono: "120045", apellido: "Villalba, Oscar", premio: "Lavarropas automático", sorteo: 29, provincia: "Chaco" },
  { bono: "064418", apellido: "Gutiérrez, Ana M.", premio: "Orden de compra $100.000", sorteo: 29, provincia: "Mendoza" },
];
