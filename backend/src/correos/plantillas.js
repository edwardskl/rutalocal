// Plantillas de correo en varios idiomas (i18n, Fase 6).
// Cada plantilla es una función por idioma que recibe datos y devuelve { asunto, texto }.
// Si falta un idioma, se usa español.
//
// Intl.NumberFormat e Intl.DateTimeFormat formatean dinero y fechas según el idioma:
//   es-MX → $99.00   |   en-US → MX$99.00
//   es-MX → 14 de diciembre de 2026   |   en-US → December 14, 2026

const LOCALES = { es: 'es-MX', en: 'en-US' };

const dinero = (idioma, centavos, moneda) =>
  new Intl.NumberFormat(LOCALES[idioma], { style: 'currency', currency: moneda.toUpperCase() }).format(centavos / 100);

const fecha = (idioma, valor) => new Intl.DateTimeFormat(LOCALES[idioma], { dateStyle: 'long' }).format(new Date(valor));

const plantillas = {
  bienvenida: {
    es: (d) => ({
      asunto: '¡Bienvenido a RutaLocal! 📍',
      texto: `Hola ${d.email}:\n\nGracias por registrarte. Ya puedes publicar tu negocio en el mapa:\n${d.url}/mis-negocios\n\nEl equipo de RutaLocal`,
    }),
    en: (d) => ({
      asunto: 'Welcome to RutaLocal! 📍',
      texto: `Hi ${d.email},\n\nThanks for signing up. You can now add your business to the map:\n${d.url}/mis-negocios\n\nThe RutaLocal team`,
    }),
  },

  pago_confirmado: {
    es: (d) => ({
      asunto: `"${d.negocio}" ya está destacado ⭐`,
      texto: `Recibimos tu pago de ${dinero('es', d.centavos, d.moneda)}.\n"${d.negocio}" aparecerá destacado en el mapa hasta el ${fecha('es', d.hasta)}.`,
    }),
    en: (d) => ({
      asunto: `"${d.negocio}" is now featured ⭐`,
      texto: `We received your payment of ${dinero('en', d.centavos, d.moneda)}.\n"${d.negocio}" will be featured on the map until ${fecha('en', d.hasta)}.`,
    }),
  },

  resumen_semanal: {
    es: (d) => ({
      asunto: `Tu resumen semanal: ${d.visitas} visitas`,
      texto: `Hola ${d.email}:\n\nEsta semana tus negocios tuvieron ${d.visitas} visitas en RutaLocal.\n\n${d.detalle
        .map((n) => `• ${n.nombre}: ${n.visitas}`)
        .join('\n')}`,
    }),
    // EJERCICIO (Fase 6): agrega aquí la versión "en" de este correo.
    // Hoy, a un usuario con idioma 'en' le llega en español. Hay un test marcado como "todo"
    // en test/correos.test.js que pasará cuando lo hagas.
  },
};

export function renderizar(nombre, idioma, datos) {
  const plantilla = plantillas[nombre];
  if (!plantilla) throw new Error(`No existe la plantilla de correo "${nombre}"`);
  const generar = plantilla[idioma] ?? plantilla.es;
  return generar(datos);
}
