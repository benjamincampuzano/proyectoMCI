// Configuración única de la vista previa al compartir /registro-convenciones.
// El plugin de Vite la usa para generar el HTML estático que leen los crawlers
// (WhatsApp/Facebook no ejecutan JavaScript) y la página la aplica en el
// navegador para que ambos lugares usen exactamente la misma definición.
export const REGISTRATION_SOCIAL_PREVIEW = {
  siteUrl: 'https://somos.mcimanizales.com',
  path: '/registro-convenciones',
  title: 'Registro de Convenciones | Somos MCI Manizales',
  description:
    'Inscríbete en línea para las convenciones de Somos MCI Manizales. Consulta fechas, tipos de entrada y completa tu registro en unos minutos.',
  // Archivo en client/public (se copia tal cual al build).
  image: '/og-convenciones.png',
  imageAlt: 'Registro de Convenciones — Somos MCI Manizales',
};

export const getSocialPreviewUrl = (preview = REGISTRATION_SOCIAL_PREVIEW) =>
  `${preview.siteUrl}${preview.path}`;

export const getSocialPreviewImageUrl = (preview = REGISTRATION_SOCIAL_PREVIEW) =>
  new URL(preview.image, preview.siteUrl).toString();
