import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  authenticateWithEmailPassword,
  claimInitialAdmin,
  getAdminAuthStatus,
  updateAdminPassword,
} from './src/lib/admin-auth.ts';
import {
  createContactSubmission,
  createProject,
  createService,
  createTestimonial,
  deleteInquiry,
  deleteProject,
  deleteService,
  deleteTestimonial,
  deleteUploadedMedia,
  findRecentDuplicateInquiry,
  getAdminDashboardData,
  getInquiryById,
  getPublicSiteData,
  getUploadedMediaById,
  listUploadedMedia,
  replaceUploadedMedia,
  saveUploadedMedia,
  updateInquiryEmailDelivery,
  updateInquiryStatus,
  updateProject,
  updateService,
  updateTestimonial,
  upsertSetting,
} from './src/db/repository.ts';
import {
  getEmailProviderStatus,
  sendInquiryEmails,
  sendTestNotificationEmail,
} from './src/lib/mailer.ts';
import { DEFAULT_SITE_SETTINGS } from './src/data/defaults.ts';
import type { InquiryStatus, SiteSettingsMap } from './src/types/agency.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_SETTING_KEYS = new Set<keyof SiteSettingsMap>(
  Object.keys(DEFAULT_SITE_SETTINGS) as Array<keyof SiteSettingsMap>
);

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_INQUIRY_STATUSES = new Set<InquiryStatus>([
  'New',
  'Contacted',
  'In Progress',
  'Completed',
  'Archived',
]);

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/api/media/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeExternalLink(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function isValidOptionalPhone(phone: string): boolean {
  if (!phone) return true;
  return /^[0-9+\-\s()]{6,40}$/.test(phone);
}

const CONTACT_RATE_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_RATE_MAX_REQUESTS = 6;
const contactRateLimiter = new Map<string, number[]>();

function isContactRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const windowStart = now - CONTACT_RATE_WINDOW_MS;
  const existing = (contactRateLimiter.get(clientKey) || []).filter((ts) => ts >= windowStart);
  if (existing.length >= CONTACT_RATE_MAX_REQUESTS) {
    contactRateLimiter.set(clientKey, existing);
    return true;
  }
  existing.push(now);
  contactRateLimiter.set(clientKey, existing);
  if (contactRateLimiter.size > 500) {
    for (const [k, stamps] of contactRateLimiter.entries()) {
      const fresh = stamps.filter((ts) => ts >= windowStart);
      if (fresh.length === 0) contactRateLimiter.delete(k);
      else contactRateLimiter.set(k, fresh);
    }
  }
  return false;
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeStringList(val: unknown, maxItems = 15, maxLen = 140): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => sanitizeText(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function slugify(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '4mb' }));

  // SEO endpoints
  app.get('/robots.txt', (req, res) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /admin/login',
        'Disallow: /api/',
        `Sitemap: ${origin.replace(/\/$/, '')}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const routes = [
      '/',
      '/about',
      '/services',
      '/projects',
      '/industries',
      '/process',
      '/contact',
      '/privacy',
      '/terms',
    ];
    const urls = routes
      .map(
        (route) =>
          `  <url>\n    <loc>${origin}${route}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${route === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
      )
      .join('\n');

    res.type('application/xml');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
    );
  });

  // Public site content API
  app.get('/api/site-data', async (_req, res) => {
    try {
      const data = await getPublicSiteData();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load website data.' });
    }
  });

  // Public media retrieval for uploaded images
  app.get('/api/media/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid media ID.' });
    }
    try {
      const media = await getUploadedMediaById(id);
      if (!media) {
        return res.status(404).json({ error: 'Image not found.' });
      }
      const buffer = Buffer.from(media.dataBase64, 'base64');
      res.setHeader('Content-Type', media.mimeType);
      res.setHeader('Cache-Control', 'no-cache');
      res.send(buffer);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to retrieve image.' });
    }
  });

  // Public contact form endpoint with spam protection, DB persistence & email notifications
  app.post('/api/contact', async (req, res) => {
    const honeypot = sanitizeText(req.body?.companyWebsite, 120);
    if (honeypot) {
      return res.status(400).json({ error: 'Unable to process request.' });
    }

    if (typeof req.body?.formLoadedAt === 'number' && Number.isFinite(req.body.formLoadedAt)) {
      const elapsedMs = Date.now() - req.body.formLoadedAt;
      if (elapsedMs >= 0 && elapsedMs < 800) {
        return res.status(400).json({
          error: 'Please take a moment to review your inquiry before submitting.',
        });
      }
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isContactRateLimited(clientIp)) {
      return res.status(429).json({
        error: 'Too many submissions received. Please wait a few minutes before trying again.',
      });
    }

    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 160);
    const businessName = sanitizeText(req.body?.businessName, 160);
    const phoneNumber = sanitizeText(req.body?.phoneNumber, 40);
    const serviceRequired = sanitizeText(req.body?.serviceRequired, 160);
    const projectBudget = sanitizeText(req.body?.projectBudget, 100);
    const projectDescription = sanitizeText(req.body?.projectDescription, 3000);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!isValidOptionalPhone(phoneNumber)) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (!serviceRequired) {
      return res.status(400).json({ error: 'Please select the service you are interested in.' });
    }
    if (!projectDescription || projectDescription.length < 10) {
      return res.status(400).json({
        error: 'Please provide your project details (at least 10 characters).',
      });
    }

    try {
      const isDuplicate = await findRecentDuplicateInquiry(
        email,
        serviceRequired,
        projectDescription
      );
      if (isDuplicate) {
        return res.status(409).json({
          error:
            'This inquiry was already submitted recently. We already have your request on file.',
        });
      }

      const saved = await createContactSubmission({
        name,
        email,
        businessName,
        phoneNumber,
        serviceRequired,
        projectBudget,
        projectDescription,
      });

      const dispatch = await sendInquiryEmails({
        id: saved.id,
        name: saved.name,
        email: saved.email,
        businessName: saved.businessName,
        phoneNumber: saved.phoneNumber,
        serviceRequired: saved.serviceRequired,
        projectBudget: saved.projectBudget,
        projectDescription: saved.projectDescription,
        submittedAt: new Date(saved.createdAt),
      });

      await updateInquiryEmailDelivery(saved.id, {
        emailNotificationStatus: dispatch.adminStatus,
        emailNotificationError: dispatch.adminError,
        clientConfirmationSent: dispatch.clientConfirmationSent,
      });

      res.status(201).json({
        success: true,
        id: saved.id,
        emailNotificationStatus: dispatch.adminStatus,
        clientConfirmationSent: dispatch.clientConfirmationSent,
        message:
          'Thank you for contacting Iconic Digital Services! Your inquiry has been successfully submitted. We will review your request and get back to you as soon as possible.',
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Unable to submit inquiry.' });
    }
  });

  // Admin Email/Password Auth Endpoints
  app.get('/api/admin/auth/status', async (_req, res) => {
    try {
      const status = await getAdminAuthStatus();
      res.json(status);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to check admin auth status.' });
    }
  });

  app.post('/api/admin/auth/claim', async (req, res) => {
    const email = sanitizeText(req.body?.email, 160);
    const name = sanitizeText(req.body?.name, 120);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid admin email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    try {
      const session = await claimInitialAdmin({ email, password, name });
      res.status(201).json({
        token: session.token,
        user: { email: session.email, name: session.name, role: 'admin' },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Unable to claim admin account.' });
    }
  });

  app.post('/api/admin/auth/login', async (req, res) => {
    const email = sanitizeText(req.body?.email, 160);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
      const session = await authenticateWithEmailPassword(email, password);
      if (!session) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      res.json({
        token: session.token,
        user: { email: session.email, name: session.name, role: 'admin' },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Authentication failed.' });
    }
  });

  app.post('/api/admin/auth/password', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    }
    const email = req.dbUser?.email;
    if (!email) {
      return res.status(400).json({ error: 'Account email missing.' });
    }
    try {
      await updateAdminPassword(email, newPassword);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update password.' });
    }
  });

  // Auth user profile check
  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({
      user: {
        uid: req.dbUser?.uid,
        email: req.dbUser?.email,
        name: req.dbUser?.name,
        role: req.dbUser?.role,
      },
    });
  });

  // Admin Dashboard Data
  app.get('/api/admin/dashboard', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const data = await getAdminDashboardData();
      res.json({
        ...data,
        emailConfig: getEmailProviderStatus(),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load admin dashboard.' });
    }
  });

  // Admin: Image Management
  app.get('/api/admin/uploads', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const items = await listUploadedMedia();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to list images.' });
    }
  });

  app.post('/api/admin/uploads', requireAuth, requireAdmin, async (req, res) => {
    const filename = sanitizeText(req.body?.filename, 140) || 'agency-image';
    const mimeType = sanitizeText(req.body?.mimeType, 50);
    const dataBase64Raw = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';

    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
    }

    const base64Clean = dataBase64Raw.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
    if (!base64Clean || base64Clean.length > 3_500_000) {
      return res.status(400).json({ error: 'Image file is empty or exceeds the 2.5MB upload limit.' });
    }

    try {
      const saved = await saveUploadedMedia({
        filename,
        mimeType,
        dataBase64: base64Clean,
      });
      res.status(201).json(saved);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Image upload failed.' });
    }
  });

  app.put('/api/admin/uploads/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid media ID.' });
    }

    const filename = sanitizeText(req.body?.filename, 140) || 'agency-image';
    const mimeType = sanitizeText(req.body?.mimeType, 50);
    const dataBase64Raw = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';

    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
    }

    const base64Clean = dataBase64Raw.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
    if (!base64Clean || base64Clean.length > 3_500_000) {
      return res.status(400).json({ error: 'Image file is empty or exceeds the 2.5MB upload limit.' });
    }

    try {
      const updated = await replaceUploadedMedia(id, {
        filename,
        mimeType,
        dataBase64: base64Clean,
      });
      if (!updated) {
        return res.status(404).json({ error: 'Image not found.' });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Image replacement failed.' });
    }
  });

  app.delete('/api/admin/uploads/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid media ID.' });
    }

    try {
      const removed = await deleteUploadedMedia(id);
      if (!removed) {
        return res.status(404).json({ error: 'Image not found.' });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete image.' });
    }
  });

  // Admin: Projects CRUD
  app.post('/api/admin/projects', requireAuth, requireAdmin, async (req, res) => {
    const title = sanitizeText(req.body?.title, 160);
    const category = sanitizeText(req.body?.category, 80);
    const description = sanitizeText(req.body?.description, 1000);
    const highlights = sanitizeStringList(req.body?.highlights, 10, 140);
    const thumbnailUrl = sanitizeText(req.body?.thumbnailUrl, 500);
    const demoLink = sanitizeText(req.body?.demoLink, 500);
    const isDemo = req.body?.isDemo !== false;
    const demoLabel = sanitizeText(req.body?.demoLabel, 60) || (isDemo ? 'Demo Project' : 'Client Project');
    const isPublished = req.body?.isPublished !== false;
    const previewNotes = sanitizeText(req.body?.previewNotes, 1500);
    const sortOrder = Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body?.sortOrder) : 0;

    if (!title || !category || !description) {
      return res.status(400).json({ error: 'Project title, category, and description are required.' });
    }
    if (!isSafeImageUrl(thumbnailUrl)) {
      return res.status(400).json({ error: 'Invalid thumbnail image URL.' });
    }
    if (!isSafeExternalLink(demoLink)) {
      return res.status(400).json({ error: 'Invalid project demo link URL.' });
    }

    try {
      const created = await createProject({
        title,
        category,
        description,
        highlights,
        thumbnailUrl,
        demoLink,
        isDemo,
        demoLabel,
        isPublished,
        previewNotes,
        sortOrder,
      });
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create project.' });
    }
  });

  app.put('/api/admin/projects/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }

    const title = sanitizeText(req.body?.title, 160);
    const category = sanitizeText(req.body?.category, 80);
    const description = sanitizeText(req.body?.description, 1000);
    const highlights = sanitizeStringList(req.body?.highlights, 10, 140);
    const thumbnailUrl = sanitizeText(req.body?.thumbnailUrl, 500);
    const demoLink = sanitizeText(req.body?.demoLink, 500);
    const isDemo = req.body?.isDemo !== false;
    const demoLabel = sanitizeText(req.body?.demoLabel, 60) || (isDemo ? 'Demo Project' : 'Client Project');
    const isPublished = req.body?.isPublished !== false;
    const previewNotes = sanitizeText(req.body?.previewNotes, 1500);
    const sortOrder = Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body?.sortOrder) : 0;

    if (!title || !category || !description) {
      return res.status(400).json({ error: 'Project title, category, and description are required.' });
    }
    if (!isSafeImageUrl(thumbnailUrl)) {
      return res.status(400).json({ error: 'Invalid thumbnail image URL.' });
    }
    if (!isSafeExternalLink(demoLink)) {
      return res.status(400).json({ error: 'Invalid project demo link URL.' });
    }

    try {
      const updated = await updateProject(id, {
        title,
        category,
        description,
        highlights,
        thumbnailUrl,
        demoLink,
        isDemo,
        demoLabel,
        isPublished,
        previewNotes,
        sortOrder,
      });
      if (!updated) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update project.' });
    }
  });

  app.delete('/api/admin/projects/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }

    try {
      const removed = await deleteProject(id);
      if (!removed) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete project.' });
    }
  });

  // Admin: Services CRUD
  app.post('/api/admin/services', requireAuth, requireAdmin, async (req, res) => {
    const title = sanitizeText(req.body?.title, 140);
    const categoryGroup = sanitizeText(req.body?.categoryGroup, 80) || 'Digital Solutions';
    const shortDescription = sanitizeText(req.body?.shortDescription, 500);
    const fullDescription = sanitizeText(req.body?.fullDescription, 1500) || shortDescription;
    const deliverables = sanitizeStringList(req.body?.deliverables, 12, 120);
    const imageUrl = sanitizeText(req.body?.imageUrl, 500);
    const pricing = sanitizeText(req.body?.pricing, 100);
    const isEnabled = req.body?.isEnabled !== false;
    const iconKey = sanitizeText(req.body?.iconKey, 40) || 'globe';
    const sortOrder = Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body?.sortOrder) : 20;
    const rawCode = sanitizeText(req.body?.code, 10);
    const code = rawCode || `S${Date.now().toString().slice(-4)}`;
    const slug = `${slugify(title) || 'service'}-${Date.now().toString().slice(-4)}`;

    if (!title || !shortDescription) {
      return res.status(400).json({ error: 'Service title and short description are required.' });
    }
    if (!isSafeImageUrl(imageUrl)) {
      return res.status(400).json({ error: 'Invalid service image URL.' });
    }

    try {
      const created = await createService({
        code,
        slug,
        title,
        categoryGroup,
        shortDescription,
        fullDescription,
        deliverables,
        imageUrl,
        pricing,
        isEnabled,
        iconKey,
        sortOrder,
      });
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to create service.' });
    }
  });

  app.put('/api/admin/services/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid service ID.' });
    }

    const title = sanitizeText(req.body?.title, 140);
    const categoryGroup = sanitizeText(req.body?.categoryGroup, 80);
    const shortDescription = sanitizeText(req.body?.shortDescription, 500);
    const fullDescription = sanitizeText(req.body?.fullDescription, 1500);
    const deliverables = sanitizeStringList(req.body?.deliverables, 12, 120);
    const imageUrl = sanitizeText(req.body?.imageUrl, 500);
    const pricing = sanitizeText(req.body?.pricing, 100);
    const isEnabled = req.body?.isEnabled !== false;
    const iconKey = sanitizeText(req.body?.iconKey, 40) || undefined;

    if (!title || !shortDescription || !fullDescription) {
      return res.status(400).json({ error: 'Service title and descriptions are required.' });
    }
    if (!isSafeImageUrl(imageUrl)) {
      return res.status(400).json({ error: 'Invalid service image URL.' });
    }

    try {
      const updated = await updateService(id, {
        title,
        categoryGroup,
        shortDescription,
        fullDescription,
        deliverables,
        imageUrl,
        pricing,
        isEnabled,
        iconKey,
      });
      if (!updated) {
        return res.status(404).json({ error: 'Service not found.' });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update service.' });
    }
  });

  app.delete('/api/admin/services/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid service ID.' });
    }

    try {
      const removed = await deleteService(id);
      if (!removed) {
        return res.status(404).json({ error: 'Service not found.' });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete service.' });
    }
  });

  // Admin: Site settings update
  app.put('/api/admin/settings/:key', requireAuth, requireAdmin, async (req, res) => {
    const key = req.params.key as keyof SiteSettingsMap;
    if (!ALLOWED_SETTING_KEYS.has(key)) {
      return res.status(400).json({ error: 'Unsupported settings key.' });
    }
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Invalid settings payload.' });
    }

    try {
      await upsertSetting(key, req.body);
      res.json({ success: true, key });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save settings.' });
    }
  });

  // Admin: Testimonials CRUD
  app.post('/api/admin/testimonials', requireAuth, requireAdmin, async (req, res) => {
    const authorName = sanitizeText(req.body?.authorName, 120);
    const authorRole = sanitizeText(req.body?.authorRole, 120);
    const company = sanitizeText(req.body?.company, 140);
    const quote = sanitizeText(req.body?.quote, 1000);
    const isPublished = req.body?.isPublished !== false;

    if (!authorName || !quote) {
      return res.status(400).json({ error: 'Author name and testimonial quote are required.' });
    }

    try {
      const created = await createTestimonial({
        authorName,
        authorRole,
        company,
        quote,
        isPublished,
      });
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to add testimonial.' });
    }
  });

  app.put('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid testimonial ID.' });
    }

    const authorName = sanitizeText(req.body?.authorName, 120);
    const authorRole = sanitizeText(req.body?.authorRole, 120);
    const company = sanitizeText(req.body?.company, 140);
    const quote = sanitizeText(req.body?.quote, 1000);
    const isPublished = req.body?.isPublished !== false;

    if (!authorName || !quote) {
      return res.status(400).json({ error: 'Author name and testimonial quote are required.' });
    }

    try {
      const updated = await updateTestimonial(id, {
        authorName,
        authorRole,
        company,
        quote,
        isPublished,
      });
      if (!updated) {
        return res.status(404).json({ error: 'Testimonial not found.' });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update testimonial.' });
    }
  });

  app.delete('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid testimonial ID.' });
    }

    try {
      const removed = await deleteTestimonial(id);
      if (!removed) {
        return res.status(404).json({ error: 'Testimonial not found.' });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete testimonial.' });
    }
  });

  // Admin: Contact inquiries management
  app.patch('/api/admin/inquiries/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }
    const status = sanitizeText(req.body?.status, 40) as InquiryStatus;
    if (!ALLOWED_INQUIRY_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    try {
      const updated = await updateInquiryStatus(id, status);
      if (!updated) {
        return res.status(404).json({ error: 'Inquiry not found.' });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update inquiry.' });
    }
  });

  app.post('/api/admin/inquiries/:id/resend-email', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }

    try {
      const inquiry = await getInquiryById(id);
      if (!inquiry) {
        return res.status(404).json({ error: 'Inquiry not found.' });
      }

      const dispatch = await sendInquiryEmails({
        id: inquiry.id,
        name: inquiry.name,
        email: inquiry.email,
        businessName: inquiry.businessName,
        phoneNumber: inquiry.phoneNumber,
        serviceRequired: inquiry.serviceRequired,
        projectBudget: inquiry.projectBudget,
        projectDescription: inquiry.projectDescription,
        submittedAt: new Date(inquiry.createdAt),
      });

      const updated = await updateInquiryEmailDelivery(inquiry.id, {
        emailNotificationStatus: dispatch.adminStatus,
        emailNotificationError: dispatch.adminError,
        clientConfirmationSent: dispatch.clientConfirmationSent,
      });

      res.json({
        inquiry: updated ?? inquiry,
        dispatch,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to resend notification email.' });
    }
  });

  app.post('/api/admin/email/test', requireAuth, requireAdmin, async (_req, res) => {
    try {
      const result = await sendTestNotificationEmail();
      if (result.status !== 'sent') {
        return res.status(400).json({
          error: result.error,
          status: result.status,
          recipient: result.recipient,
          provider: result.provider,
        });
      }
      res.json({
        success: true,
        recipient: result.recipient,
        provider: result.provider,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to run test email.' });
    }
  });

  app.delete('/api/admin/inquiries/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }

    try {
      const removed = await deleteInquiry(id);
      if (!removed) {
        return res.status(404).json({ error: 'Inquiry not found.' });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete inquiry.' });
    }
  });

  // Vite dev middleware vs static production serving
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Iconic Digital Services server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
