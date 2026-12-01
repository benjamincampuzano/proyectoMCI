const path = require('path');
const fs = require('fs');
const prisma = require('../utils/database');
const { logActivity } = require('../utils/auditLogger');

const VALID_MEDIA_TYPES = ['IMAGE', 'VIDEO'];
const SOCIAL_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const SOCIAL_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const DEFAULT_SOCIAL_IMAGE_URL = 'https://somos.mcimanizales.com/og-convenciones.png';

const isRemoteUrl = (value) => /^https?:\/\//i.test(value);
const isMediaReference = (value) => value.startsWith('/media/') || isRemoteUrl(value);

const getPublicMediaUrl = (req, mediaUrl) => {
    if (!mediaUrl) return null;
    if (isRemoteUrl(mediaUrl)) return mediaUrl;
    if (mediaUrl.startsWith('/media/')) {
        const configuredOrigin = (process.env.PUBLIC_API_URL || '').replace(/\/$/, '');
        const origin = configuredOrigin || `${req.protocol}://${req.get('host')}`;
        return `${origin}${mediaUrl}`;
    }
    return null;
};

const getFallbackSocialImageUrl = () =>
    (process.env.SOCIAL_PREVIEW_FALLBACK_IMAGE_URL || DEFAULT_SOCIAL_IMAGE_URL).trim();

const getLoginSetting = async (req, res) => {
    try {
        const setting = await prisma.loginSetting.findFirst({
            orderBy: { id: 'asc' }
        });

        return res.json({
            mediaType: setting?.mediaType || 'IMAGE',
            mediaUrl: setting?.mediaUrl || null,
            socialImageUrl: setting?.socialImageUrl || null,
            welcomeTitle: setting?.welcomeTitle ?? 'Bienvenido a Somos MCI Manizales',
            welcomeSubtitle: setting?.welcomeSubtitle ?? 'Ingresa a tu cuenta para continuar',
            updatedAt: setting?.updatedAt ?? null
        });
    } catch (error) {
        console.error('Error obteniendo configuración de login:', error);
        return res.status(500).json({ message: 'Error al obtener la configuración de login' });
    }
};

const updateLoginSetting = async (req, res) => {
    try {
        const { mediaType, mediaUrl, socialImageUrl, welcomeTitle, welcomeSubtitle } = req.body;

        const normalizedType = (mediaType || 'IMAGE').toUpperCase();
        if (!VALID_MEDIA_TYPES.includes(normalizedType)) {
            return res.status(400).json({ message: 'Tipo de medio no válido. Solo se permiten IMAGE o VIDEO.' });
        }

        const normalizedSocialImageUrl = (socialImageUrl || '').trim() || null;
        if (normalizedSocialImageUrl && !isMediaReference(normalizedSocialImageUrl)) {
            return res.status(400).json({
                message: 'La imagen para compartir debe ser una URL http(s) o una ruta /media/archivo.'
            });
        }

        const existing = await prisma.loginSetting.findFirst({ orderBy: { id: 'asc' } });

        const data = {
            mediaType: normalizedType,
            mediaUrl: (mediaUrl || '').trim(),
            socialImageUrl: normalizedSocialImageUrl,
            welcomeTitle: (welcomeTitle || '').trim() || null,
            welcomeSubtitle: (welcomeSubtitle || '').trim() || null,
            updatedBy: req.user?.id ?? null,
        };

        const setting = existing
            ? await prisma.loginSetting.update({ where: { id: existing.id }, data })
            : await prisma.loginSetting.create({ data });

        try {
            await logActivity(
                req.user?.id,
                'UPDATE',
                'LOGIN_SETTING',
                setting.id,
                {
                    mediaType: normalizedType,
                    mediaUrl: data.mediaUrl,
                    socialImageUrl: data.socialImageUrl
                }
            );
        } catch (logErr) {
            console.error('Error registrando auditoría de login setting:', logErr);
        }

        return res.json({
            mediaType: setting.mediaType,
            mediaUrl: setting.mediaUrl,
            socialImageUrl: setting.socialImageUrl,
            welcomeTitle: setting.welcomeTitle,
            welcomeSubtitle: setting.welcomeSubtitle,
            updatedAt: setting.updatedAt
        });
    } catch (error) {
        console.error('Error actualizando configuración de login:', error);
        return res.status(500).json({ message: 'Error al guardar la configuración de login' });
    }
};

const uploadLoginMedia = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No se recibió ningún archivo.' });
        }

        const mediaType = (req.file.mimetype.startsWith('video/')) ? 'VIDEO' : 'IMAGE';

        return res.json({
            mediaType,
            mediaUrl: `/media/${req.file.filename}`,
            originalName: req.file.originalname
        });
    } catch (error) {
        console.error('Error subiendo medio de login:', error);
        return res.status(500).json({ message: 'Error al subir el archivo de bienvenida' });
    }
};

const uploadSocialImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No se recibió ningún archivo.' });
        }

        const extension = path.extname(req.file.originalname).toLowerCase();
        const isRasterImage =
            SOCIAL_IMAGE_EXTENSIONS.includes(extension) &&
            SOCIAL_IMAGE_MIME_TYPES.includes(req.file.mimetype);

        if (!isRasterImage) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (unlinkError) {
                console.error('Error eliminando imagen de redes rechazada:', unlinkError);
            }
            return res.status(400).json({
                message: 'La imagen para compartir debe ser JPG, PNG o WEBP (SVG y GIF no son compatibles con todos los crawlers).'
            });
        }

        return res.json({
            mediaType: 'IMAGE',
            mediaUrl: `/media/${req.file.filename}`,
            originalName: req.file.originalname
        });
    } catch (error) {
        console.error('Error subiendo imagen para compartir:', error);
        return res.status(500).json({ message: 'Error al subir la imagen para compartir' });
    }
};

// Endpoint público: los crawlers de WhatsApp/Facebook no pueden autenticarse.
// El HTML estático apunta a esta URL estable y aquí se resuelve la imagen
// cargada por el admin (o la imagen por defecto del cliente).
const getSocialImage = async (req, res) => {
    try {
        const setting = await prisma.loginSetting.findFirst({ orderBy: { id: 'asc' } });
        const configuredUrl = setting?.socialImageUrl?.trim();
        const targetUrl = (configuredUrl && getPublicMediaUrl(req, configuredUrl)) || getFallbackSocialImageUrl();

        res.set('Cache-Control', 'public, max-age=300');
        return res.redirect(302, targetUrl);
    } catch (error) {
        console.error('Error resolviendo imagen para compartir:', error);
        return res.redirect(302, getFallbackSocialImageUrl());
    }
};

module.exports = {
    getLoginSetting,
    updateLoginSetting,
    uploadLoginMedia,
    uploadSocialImage,
    getSocialImage
};
