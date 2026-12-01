// Configuración única de la vista previa al compartir /registro-convenciones.
// El plugin de Vite la usa para generar el HTML estático que leen los crawlers
// (WhatsApp/Facebook no ejecutan JavaScript) y la página la aplica en el
// navegador para que ambos lugares usen exactamente la misma definición.
//
// La imagen NO se guarda en este archivo: og:image apunta a un endpoint público
// del servidor que redirige a la imagen cargada desde Configuración de login.
export const REGISTRATION_SOCIAL_PREVIEW = {
  siteUrl: 'https://somos.mcimanizales.com',
  path: '/registro-convenciones',
  title: 'Registro de Convenciones | Somos MCI Manizales',
  description:
    'Inscríbete en línea para las convenciones de Somos MCI Manizales. Consulta fechas, tipos de entrada y completa tu registro en unos minutos.',
  imagePath: '/api/login-setting/social-image',
  fallbackImage: '/og-convenciones.png',
  imageAlt: 'Registro de Convenciones — Somos MCI Manizales',
};

export const getSocialPreviewUrl = (preview = REGISTRATION_SOCIAL_PREVIEW) =>
  `${preview.siteUrl}${preview.path}`;

// Con apiUrl apuntamos al endpoint dinámico del servidor; sin él usamos la
// imagen estática del cliente para no dejar un og:image roto en el build.
export const getSocialPreviewImageUrl = (preview = REGISTRATION_SOCIAL_PREVIEW, apiUrl = '') => {
  const origin = (apiUrl || '').replace(/\/$/, '');
  if (!origin) return new URL(preview.fallbackImage, preview.siteUrl).toString();
  return new URL(preview.imagePath, origin).toString();
};
