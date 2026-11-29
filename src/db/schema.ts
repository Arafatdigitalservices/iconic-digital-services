import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').default('').notNull(),
  role: text('role').default('viewer').notNull(), // 'admin' | 'viewer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const adminCredentials = pgTable('admin_credentials', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').default('Administrator').notNull(),
  passwordHash: text('password_hash').notNull(),
  salt: text('salt').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  highlights: text('highlights').default('[]').notNull(), // JSON string array
  thumbnailUrl: text('thumbnail_url').default('').notNull(),
  demoLink: text('demo_link').default('').notNull(),
  isDemo: boolean('is_demo').default(true).notNull(),
  demoLabel: text('demo_label').default('Demo Project').notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  previewNotes: text('preview_notes').default('').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  categoryGroup: text('category_group').notNull(),
  shortDescription: text('short_description').notNull(),
  fullDescription: text('full_description').notNull(),
  deliverables: text('deliverables').default('[]').notNull(), // JSON string array
  imageUrl: text('image_url').default('').notNull(),
  pricing: text('pricing').default('').notNull(),
  isEnabled: boolean('is_enabled').default(true).notNull(),
  iconKey: text('icon_key').default('globe').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(),
  company: text('company').notNull(),
  quote: text('quote').notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value').notNull(), // JSON object
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contactSubmissions = pgTable('contact_submissions', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  businessName: text('business_name').default('').notNull(),
  phoneNumber: text('phone_number').default('').notNull(),
  serviceRequired: text('service_required').notNull(),
  projectBudget: text('project_budget').default('').notNull(),
  projectDescription: text('project_description').notNull(),
  status: text('status').default('New').notNull(), // 'New' | 'Contacted' | 'In Progress' | 'Completed' | 'Archived'
  emailNotificationStatus: text('email_notification_status').default('pending').notNull(), // 'sent' | 'failed' | 'not_configured' | 'pending'
  emailNotificationError: text('email_notification_error').default('').notNull(),
  clientConfirmationSent: boolean('client_confirmation_sent').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const uploadedMedia = pgTable('uploaded_media', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  dataBase64: text('data_base64').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
