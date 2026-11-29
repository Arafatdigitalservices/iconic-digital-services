import { asc, count, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  contactSubmissions,
  projects,
  services,
  siteSettings,
  testimonials,
  uploadedMedia,
} from './schema.ts';
import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaults.ts';
import type {
  ContactSubmissionItem,
  InquiryStatus,
  ProjectItem,
  PublicSiteData,
  ServiceItem,
  SiteSettingsMap,
  TestimonialItem,
  UploadedImageItem,
} from '../types/agency.ts';

let seedPromise: Promise<void> | null = null;

function parseStringArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

function normalizeInquiryStatus(status: string): InquiryStatus {
  const map: Record<string, InquiryStatus> = {
    new: 'New',
    reviewed: 'Contacted',
    replied: 'Completed',
    New: 'New',
    Contacted: 'Contacted',
    'In Progress': 'In Progress',
    Completed: 'Completed',
    Archived: 'Archived',
  };
  return map[status] || 'New';
}

function mapProjectRow(row: typeof projects.$inferSelect): ProjectItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    highlights: parseStringArray(row.highlights),
    thumbnailUrl: row.thumbnailUrl,
    demoLink: row.demoLink,
    isDemo: row.isDemo,
    demoLabel: row.demoLabel,
    isPublished: row.isPublished,
    previewNotes: row.previewNotes,
    sortOrder: row.sortOrder,
  };
}

function mapServiceRow(row: typeof services.$inferSelect): ServiceItem {
  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    title: row.title,
    categoryGroup: row.categoryGroup,
    shortDescription: row.shortDescription,
    fullDescription: row.fullDescription,
    deliverables: parseStringArray(row.deliverables),
    imageUrl: row.imageUrl,
    pricing: row.pricing,
    isEnabled: row.isEnabled,
    iconKey: row.iconKey,
    sortOrder: row.sortOrder,
  };
}

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const [{ value: serviceCount }] = await db.select({ value: count() }).from(services);
      if (Number(serviceCount) === 0) {
        for (const svc of DEFAULT_SERVICES) {
          await db
            .insert(services)
            .values({
              code: svc.code,
              slug: svc.slug,
              title: svc.title,
              categoryGroup: svc.categoryGroup,
              shortDescription: svc.shortDescription,
              fullDescription: svc.fullDescription,
              deliverables: JSON.stringify(svc.deliverables),
              imageUrl: svc.imageUrl,
              pricing: svc.pricing,
              isEnabled: svc.isEnabled,
              iconKey: svc.iconKey,
              sortOrder: svc.sortOrder,
            })
            .onConflictDoNothing({ target: services.code });
        }
      }

      const [{ value: projectCount }] = await db.select({ value: count() }).from(projects);
      if (Number(projectCount) === 0) {
        for (const proj of DEFAULT_PROJECTS) {
          await db.insert(projects).values({
            title: proj.title,
            category: proj.category,
            description: proj.description,
            highlights: JSON.stringify(proj.highlights),
            thumbnailUrl: proj.thumbnailUrl,
            demoLink: proj.demoLink,
            isDemo: proj.isDemo,
            demoLabel: proj.demoLabel,
            isPublished: proj.isPublished,
            previewNotes: proj.previewNotes,
            sortOrder: proj.sortOrder,
          });
        }
      }

      const settingKeys = Object.keys(DEFAULT_SITE_SETTINGS) as Array<keyof SiteSettingsMap>;
      for (const key of settingKeys) {
        await db
          .insert(siteSettings)
          .values({
            key,
            value: JSON.stringify(DEFAULT_SITE_SETTINGS[key]),
          })
          .onConflictDoNothing({ target: siteSettings.key });
      }
    } catch (error) {
      seedPromise = null;
      throw error;
    }
  })();

  return seedPromise;
}

function buildSettingsMap(settingRows: Array<typeof siteSettings.$inferSelect>): SiteSettingsMap {
  const settings: SiteSettingsMap = structuredClone(DEFAULT_SITE_SETTINGS);
  for (const row of settingRows) {
    const k = row.key as keyof SiteSettingsMap;
    if (k in settings) {
      try {
        const parsed = JSON.parse(row.value);
        (settings as unknown as Record<string, unknown>)[k] = {
          ...(settings[k] as unknown as Record<string, unknown>),
          ...parsed,
        };
      } catch {
        // Keep default if malformed
      }
    }
  }
  return settings;
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  try {
    await ensureSeeded();

    const [serviceRows, projectRows, testimonialRows, settingRows] = await Promise.all([
      db
        .select()
        .from(services)
        .where(eq(services.isEnabled, true))
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db
        .select()
        .from(projects)
        .where(eq(projects.isPublished, true))
        .orderBy(asc(projects.sortOrder), desc(projects.id)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isPublished, true))
        .orderBy(desc(testimonials.id)),
      db.select().from(siteSettings),
    ]);

    return {
      services: serviceRows.map(mapServiceRow),
      projects: projectRows.map(mapProjectRow),
      testimonials: testimonialRows.map((row) => ({
        id: row.id,
        authorName: row.authorName,
        authorRole: row.authorRole,
        company: row.company,
        quote: row.quote,
        isPublished: row.isPublished,
        createdAt: row.createdAt.toISOString(),
      })),
      settings: buildSettingsMap(settingRows),
    };
  } catch (error) {
    console.error('Failed to load site data:', error);
    throw new Error('Unable to load agency content right now.', { cause: error });
  }
}

function mapInquiryRow(row: typeof contactSubmissions.$inferSelect): ContactSubmissionItem {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    businessName: row.businessName,
    phoneNumber: row.phoneNumber,
    serviceRequired: row.serviceRequired,
    projectBudget: row.projectBudget,
    projectDescription: row.projectDescription,
    status: normalizeInquiryStatus(row.status),
    emailNotificationStatus: (row.emailNotificationStatus || 'pending') as ContactSubmissionItem['emailNotificationStatus'],
    emailNotificationError: row.emailNotificationError || '',
    clientConfirmationSent: Boolean(row.clientConfirmationSent),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function findRecentDuplicateInquiry(
  email: string,
  serviceRequired: string,
  projectDescription: string
): Promise<boolean> {
  try {
    const recent = await db
      .select()
      .from(contactSubmissions)
      .where(eq(contactSubmissions.email, email.trim().toLowerCase()))
      .orderBy(desc(contactSubmissions.createdAt))
      .limit(5);

    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
    return recent.some(
      (row) =>
        row.createdAt.getTime() >= tenMinutesAgo &&
        row.serviceRequired === serviceRequired &&
        row.projectDescription.trim() === projectDescription.trim()
    );
  } catch {
    return false;
  }
}

export async function createContactSubmission(input: {
  name: string;
  email: string;
  businessName: string;
  phoneNumber: string;
  serviceRequired: string;
  projectBudget: string;
  projectDescription: string;
}): Promise<ContactSubmissionItem> {
  try {
    const [inserted] = await db
      .insert(contactSubmissions)
      .values({
        name: input.name,
        email: input.email.trim().toLowerCase(),
        businessName: input.businessName,
        phoneNumber: input.phoneNumber,
        serviceRequired: input.serviceRequired,
        projectBudget: input.projectBudget,
        projectDescription: input.projectDescription,
        status: 'New',
        emailNotificationStatus: 'pending',
        emailNotificationError: '',
        clientConfirmationSent: false,
      })
      .returning();

    return mapInquiryRow(inserted);
  } catch (error) {
    console.error('Failed to save contact submission:', error);
    throw new Error('Unable to submit your inquiry right now.', { cause: error });
  }
}

export async function updateInquiryEmailDelivery(
  id: number,
  input: {
    emailNotificationStatus: 'sent' | 'failed' | 'not_configured';
    emailNotificationError: string;
    clientConfirmationSent: boolean;
  }
): Promise<ContactSubmissionItem | null> {
  try {
    const [updated] = await db
      .update(contactSubmissions)
      .set({
        emailNotificationStatus: input.emailNotificationStatus,
        emailNotificationError: input.emailNotificationError.slice(0, 500),
        clientConfirmationSent: input.clientConfirmationSent,
      })
      .where(eq(contactSubmissions.id, id))
      .returning();

    return updated ? mapInquiryRow(updated) : null;
  } catch (error) {
    console.error('Failed to update inquiry email delivery status:', error);
    return null;
  }
}

export async function getInquiryById(id: number): Promise<ContactSubmissionItem | null> {
  try {
    const [row] = await db
      .select()
      .from(contactSubmissions)
      .where(eq(contactSubmissions.id, id))
      .limit(1);
    return row ? mapInquiryRow(row) : null;
  } catch (error) {
    console.error('Failed to read inquiry by id:', error);
    throw new Error('Unable to load inquiry.', { cause: error });
  }
}

export async function getAdminDashboardData() {
  try {
    await ensureSeeded();

    const [serviceRows, projectRows, allTestimonials, inquiries, mediaRows, settingRows] =
      await Promise.all([
        db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
        db.select().from(projects).orderBy(asc(projects.sortOrder), desc(projects.id)),
        db.select().from(testimonials).orderBy(desc(testimonials.id)),
        db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt)),
        db
          .select({
            id: uploadedMedia.id,
            filename: uploadedMedia.filename,
            mimeType: uploadedMedia.mimeType,
            createdAt: uploadedMedia.createdAt,
          })
          .from(uploadedMedia)
          .orderBy(desc(uploadedMedia.id)),
        db.select().from(siteSettings),
      ]);

    return {
      services: serviceRows.map(mapServiceRow),
      projects: projectRows.map(mapProjectRow),
      testimonials: allTestimonials
        .filter((t) => t.isPublished)
        .map((row) => ({
          id: row.id,
          authorName: row.authorName,
          authorRole: row.authorRole,
          company: row.company,
          quote: row.quote,
          isPublished: row.isPublished,
          createdAt: row.createdAt.toISOString(),
        })),
      allTestimonials: allTestimonials.map((row) => ({
        id: row.id,
        authorName: row.authorName,
        authorRole: row.authorRole,
        company: row.company,
        quote: row.quote,
        isPublished: row.isPublished,
        createdAt: row.createdAt.toISOString(),
      })),
      inquiries: inquiries.map(mapInquiryRow),
      media: mediaRows.map(
        (m): UploadedImageItem => ({
          id: m.id,
          filename: m.filename,
          mimeType: m.mimeType,
          url: `/api/media/${m.id}`,
          createdAt: m.createdAt.toISOString(),
        })
      ),
      settings: buildSettingsMap(settingRows),
    };
  } catch (error) {
    console.error('Failed to load admin dashboard data:', error);
    throw new Error('Unable to load admin dashboard data.', { cause: error });
  }
}

export async function createProject(input: {
  title: string;
  category: string;
  description: string;
  highlights: string[];
  thumbnailUrl: string;
  demoLink: string;
  isDemo: boolean;
  demoLabel: string;
  isPublished: boolean;
  previewNotes: string;
  sortOrder: number;
}): Promise<ProjectItem> {
  try {
    const [row] = await db
      .insert(projects)
      .values({
        title: input.title,
        category: input.category,
        description: input.description,
        highlights: JSON.stringify(input.highlights),
        thumbnailUrl: input.thumbnailUrl,
        demoLink: input.demoLink,
        isDemo: input.isDemo,
        demoLabel: input.demoLabel || (input.isDemo ? 'Demo Project' : 'Client Project'),
        isPublished: input.isPublished,
        previewNotes: input.previewNotes,
        sortOrder: input.sortOrder,
      })
      .returning();

    return mapProjectRow(row);
  } catch (error) {
    console.error('Failed to create project:', error);
    throw new Error('Unable to create project.', { cause: error });
  }
}

export async function updateProject(
  id: number,
  input: {
    title: string;
    category: string;
    description: string;
    highlights: string[];
    thumbnailUrl: string;
    demoLink: string;
    isDemo: boolean;
    demoLabel: string;
    isPublished: boolean;
    previewNotes: string;
    sortOrder: number;
  }
): Promise<ProjectItem | null> {
  try {
    const [row] = await db
      .update(projects)
      .set({
        title: input.title,
        category: input.category,
        description: input.description,
        highlights: JSON.stringify(input.highlights),
        thumbnailUrl: input.thumbnailUrl,
        demoLink: input.demoLink,
        isDemo: input.isDemo,
        demoLabel: input.demoLabel || (input.isDemo ? 'Demo Project' : 'Client Project'),
        isPublished: input.isPublished,
        previewNotes: input.previewNotes,
        sortOrder: input.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();

    return row ? mapProjectRow(row) : null;
  } catch (error) {
    console.error('Failed to update project:', error);
    throw new Error('Unable to update project.', { cause: error });
  }
}

export async function deleteProject(id: number): Promise<boolean> {
  try {
    const deleted = await db.delete(projects).where(eq(projects.id, id)).returning();
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete project:', error);
    throw new Error('Unable to delete project.', { cause: error });
  }
}

export async function createService(input: {
  code: string;
  slug: string;
  title: string;
  categoryGroup: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  imageUrl: string;
  pricing: string;
  isEnabled: boolean;
  iconKey: string;
  sortOrder: number;
}): Promise<ServiceItem> {
  try {
    const [row] = await db
      .insert(services)
      .values({
        code: input.code,
        slug: input.slug,
        title: input.title,
        categoryGroup: input.categoryGroup,
        shortDescription: input.shortDescription,
        fullDescription: input.fullDescription,
        deliverables: JSON.stringify(input.deliverables),
        imageUrl: input.imageUrl,
        pricing: input.pricing,
        isEnabled: input.isEnabled,
        iconKey: input.iconKey,
        sortOrder: input.sortOrder,
      })
      .returning();

    return mapServiceRow(row);
  } catch (error) {
    console.error('Failed to create service:', error);
    throw new Error('Unable to create service. Ensure the service code/slug is unique.', {
      cause: error,
    });
  }
}

export async function updateService(
  id: number,
  input: {
    title: string;
    categoryGroup: string;
    shortDescription: string;
    fullDescription: string;
    deliverables: string[];
    imageUrl: string;
    pricing: string;
    isEnabled: boolean;
    iconKey?: string;
  }
): Promise<ServiceItem | null> {
  try {
    const updatePayload: Partial<typeof services.$inferInsert> = {
      title: input.title,
      categoryGroup: input.categoryGroup,
      shortDescription: input.shortDescription,
      fullDescription: input.fullDescription,
      deliverables: JSON.stringify(input.deliverables),
      imageUrl: input.imageUrl,
      pricing: input.pricing,
      isEnabled: input.isEnabled,
      updatedAt: new Date(),
    };
    if (input.iconKey) {
      updatePayload.iconKey = input.iconKey;
    }

    const [row] = await db
      .update(services)
      .set(updatePayload)
      .where(eq(services.id, id))
      .returning();

    return row ? mapServiceRow(row) : null;
  } catch (error) {
    console.error('Failed to update service:', error);
    throw new Error('Unable to update service.', { cause: error });
  }
}

export async function deleteService(id: number): Promise<boolean> {
  try {
    const deleted = await db.delete(services).where(eq(services.id, id)).returning();
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete service:', error);
    throw new Error('Unable to delete service.', { cause: error });
  }
}

export async function upsertSetting(key: keyof SiteSettingsMap, value: unknown): Promise<void> {
  try {
    const serialized = JSON.stringify(value);
    await db
      .insert(siteSettings)
      .values({
        key,
        value: serialized,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: {
          value: serialized,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error('Failed to update setting:', error);
    throw new Error('Unable to save website settings.', { cause: error });
  }
}

export async function createTestimonial(input: {
  authorName: string;
  authorRole: string;
  company: string;
  quote: string;
  isPublished: boolean;
}): Promise<TestimonialItem> {
  try {
    const [row] = await db
      .insert(testimonials)
      .values({
        authorName: input.authorName,
        authorRole: input.authorRole,
        company: input.company,
        quote: input.quote,
        isPublished: input.isPublished,
      })
      .returning();

    return {
      id: row.id,
      authorName: row.authorName,
      authorRole: row.authorRole,
      company: row.company,
      quote: row.quote,
      isPublished: row.isPublished,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Failed to create testimonial:', error);
    throw new Error('Unable to add testimonial.', { cause: error });
  }
}

export async function updateTestimonial(
  id: number,
  input: {
    authorName: string;
    authorRole: string;
    company: string;
    quote: string;
    isPublished: boolean;
  }
): Promise<TestimonialItem | null> {
  try {
    const [row] = await db
      .update(testimonials)
      .set({
        authorName: input.authorName,
        authorRole: input.authorRole,
        company: input.company,
        quote: input.quote,
        isPublished: input.isPublished,
      })
      .where(eq(testimonials.id, id))
      .returning();

    if (!row) return null;
    return {
      id: row.id,
      authorName: row.authorName,
      authorRole: row.authorRole,
      company: row.company,
      quote: row.quote,
      isPublished: row.isPublished,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Failed to update testimonial:', error);
    throw new Error('Unable to update testimonial.', { cause: error });
  }
}

export async function deleteTestimonial(id: number): Promise<boolean> {
  try {
    const deleted = await db.delete(testimonials).where(eq(testimonials.id, id)).returning();
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete testimonial:', error);
    throw new Error('Unable to delete testimonial.', { cause: error });
  }
}

export async function updateInquiryStatus(
  id: number,
  status: InquiryStatus
): Promise<ContactSubmissionItem | null> {
  try {
    const [row] = await db
      .update(contactSubmissions)
      .set({ status })
      .where(eq(contactSubmissions.id, id))
      .returning();

    return row ? mapInquiryRow(row) : null;
  } catch (error) {
    console.error('Failed to update inquiry status:', error);
    throw new Error('Unable to update inquiry status.', { cause: error });
  }
}

export async function deleteInquiry(id: number): Promise<boolean> {
  try {
    const deleted = await db
      .delete(contactSubmissions)
      .where(eq(contactSubmissions.id, id))
      .returning();
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete inquiry:', error);
    throw new Error('Unable to delete inquiry.', { cause: error });
  }
}

export async function listUploadedMedia(): Promise<UploadedImageItem[]> {
  try {
    const rows = await db
      .select({
        id: uploadedMedia.id,
        filename: uploadedMedia.filename,
        mimeType: uploadedMedia.mimeType,
        createdAt: uploadedMedia.createdAt,
      })
      .from(uploadedMedia)
      .orderBy(desc(uploadedMedia.id));

    return rows.map((row) => ({
      id: row.id,
      filename: row.filename,
      mimeType: row.mimeType,
      url: `/api/media/${row.id}`,
      createdAt: row.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Failed to list uploaded media:', error);
    throw new Error('Unable to load uploaded images.', { cause: error });
  }
}

export async function saveUploadedMedia(input: {
  filename: string;
  mimeType: string;
  dataBase64: string;
}): Promise<UploadedImageItem> {
  try {
    const [row] = await db
      .insert(uploadedMedia)
      .values({
        filename: input.filename,
        mimeType: input.mimeType,
        dataBase64: input.dataBase64,
      })
      .returning({
        id: uploadedMedia.id,
        filename: uploadedMedia.filename,
        mimeType: uploadedMedia.mimeType,
        createdAt: uploadedMedia.createdAt,
      });

    return {
      id: row.id,
      filename: row.filename,
      mimeType: row.mimeType,
      url: `/api/media/${row.id}`,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Failed to store uploaded media:', error);
    throw new Error('Unable to upload image.', { cause: error });
  }
}

export async function replaceUploadedMedia(
  id: number,
  input: {
    filename: string;
    mimeType: string;
    dataBase64: string;
  }
): Promise<UploadedImageItem | null> {
  try {
    const [row] = await db
      .update(uploadedMedia)
      .set({
        filename: input.filename,
        mimeType: input.mimeType,
        dataBase64: input.dataBase64,
      })
      .where(eq(uploadedMedia.id, id))
      .returning({
        id: uploadedMedia.id,
        filename: uploadedMedia.filename,
        mimeType: uploadedMedia.mimeType,
        createdAt: uploadedMedia.createdAt,
      });

    if (!row) return null;
    return {
      id: row.id,
      filename: row.filename,
      mimeType: row.mimeType,
      url: `/api/media/${row.id}`,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Failed to replace uploaded media:', error);
    throw new Error('Unable to replace image.', { cause: error });
  }
}

export async function deleteUploadedMedia(id: number): Promise<boolean> {
  try {
    const deleted = await db
      .delete(uploadedMedia)
      .where(eq(uploadedMedia.id, id))
      .returning();
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete uploaded media:', error);
    throw new Error('Unable to delete image.', { cause: error });
  }
}

export async function getUploadedMediaById(id: number) {
  try {
    const [row] = await db
      .select()
      .from(uploadedMedia)
      .where(eq(uploadedMedia.id, id))
      .limit(1);
    return row ?? null;
  } catch (error) {
    console.error('Failed to read uploaded media:', error);
    throw new Error('Unable to fetch media.', { cause: error });
  }
}
