import { useEffect } from 'react';
import { getSocialPreviewImageUrl, getSocialPreviewUrl } from '../config/socialPreview';
import { mediaOrigin } from './api';

const setMeta = (attribute, key, content) => {
    let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
    if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
};

// Los crawlers de redes sociales no ejecutan JS: la fuente de verdad para
// ellos es el HTML generado por Vite. Este helper mantiene el navegador
// sincronizado con esa misma configuración.
export const applySocialMeta = (preview) => {
    if (typeof document === 'undefined') return;

    document.title = preview.title;

    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = getSocialPreviewUrl(preview);

    const imageUrl = getSocialPreviewImageUrl(preview, mediaOrigin);
    setMeta('name', 'description', preview.description);
    setMeta('property', 'og:title', preview.title);
    setMeta('property', 'og:description', preview.description);
    setMeta('property', 'og:url', getSocialPreviewUrl(preview));
    setMeta('property', 'og:image', imageUrl);
    setMeta('property', 'og:image:alt', preview.imageAlt);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', preview.title);
    setMeta('name', 'twitter:description', preview.description);
    setMeta('name', 'twitter:image', imageUrl);
    setMeta('name', 'twitter:image:alt', preview.imageAlt);
};

export const useSocialMeta = (preview) => {
    useEffect(() => {
        applySocialMeta(preview);
    }, [preview]);
};
