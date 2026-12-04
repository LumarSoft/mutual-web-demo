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
    { titulo: "Orden de compra $250.000" },
    { titulo: "Smart TV 50\" 4K" },
  ],
};

// Summary of the padrón currently loaded (what the last Excel contained)
export const PADRON = {
  bonos: 3482,
  ganadores: 24,
  actualizado: "28 de noviembre de 2026",
};

export const CARGAS = [
  { archivo: "padron_noviembre_2026.xlsx", filas: 3482, fecha: "28 nov · 18:42", estado: "ok" as const },
  { archivo: "padron_octubre_2026.xlsx", filas: 3401, fecha: "30 oct · 17:15", estado: "ok" as const },
  { archivo: "padron_septiembre_2026.xlsx", filas: 3355, fecha: "29 sep · 16:20", estado: "ok" as const },
];
