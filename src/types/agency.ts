export interface ServiceItem {
  id: number;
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
}

export interface ProjectItem {
  id: number;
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

export interface TestimonialItem {
  id: number;
  authorName: string;
  authorRole: string;
  company: string;
  quote: string;
  isPublished: boolean;
  createdAt?: string;
}

export type InquiryStatus =
  | 'New'
  | 'Contacted'
  | 'In Progress'
  | 'Completed'
  | 'Archived';

export interface ContactSubmissionItem {
  id: number;
  name: string;
  email: string;
  businessName: string;
  phoneNumber: string;
  serviceRequired: string;
  projectBudget: string;
  projectDescription: string;
  status: InquiryStatus;
  emailNotificationStatus: 'sent' | 'failed' | 'not_configured' | 'pending';
  emailNotificationError: string;
  clientConfirmationSent: boolean;
  createdAt: string;
}

export interface UploadedImageItem {
  id: number;
  filename: string;
  mimeType: string;
  url: string;
  createdAt: string;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

export interface AboutContent {
  summary: string;
  extendedStory: string;
  mission: string;
  vision: string;
  coreValues: Array<{ title: string; description: string }>;
  businessGoals: string[];
}

export interface BusinessInfo {
  businessName: string;
  founder: string;
  businessType: string;
  location: string;
  businessModel: string;
  targetMarkets: string;
  targetCustomers: string;
}

export interface ContactInfo {
  email: string;
  whatsapp: string;
  whatsappDisplay: string;
  location: string;
  responseNote: string;
}

export interface FooterContent {
  summary: string;
  copyrightName: string;
  tagline: string;
}

export interface SocialLinks {
  facebook: string;
  linkedin: string;
  instagram: string;
  github: string;
  x: string;
}

export interface SeoMetadata {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  keywords: string;
}

export interface SiteSettingsMap {
  hero_content: HeroContent;
  about_content: AboutContent;
  business_info: BusinessInfo;
  contact_info: ContactInfo;
  footer_content: FooterContent;
  social_links: SocialLinks;
  seo_metadata: SeoMetadata;
}

export interface PublicSiteData {
  services: ServiceItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  settings: SiteSettingsMap;
}
