import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Briefcase,
  CheckCircle2,
  Copy,
  ExternalLink,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog.tsx';
import type {
  ContactSubmissionItem,
  InquiryStatus,
  ProjectItem,
  ServiceItem,
  SiteSettingsMap,
  TestimonialItem,
  UploadedImageItem,
} from '../types/agency.ts';

interface AdminPageProps {
  adminEmail: string;
  getAuthToken: () => Promise<string>;
  onLogout: () => Promise<void>;
  onSiteDataUpdated: () => void;
}

type AdminTab =
  | 'overview'
  | 'inquiries'
  | 'projects'
  | 'services'
  | 'images'
  | 'content'
  | 'testimonials'
  | 'seo';

interface AdminDashboardPayload {
  services: ServiceItem[];
  projects: ProjectItem[];
  allTestimonials: TestimonialItem[];
  inquiries: ContactSubmissionItem[];
  media: UploadedImageItem[];
  settings: SiteSettingsMap;
  emailConfig?: {
    configured: boolean;
    provider: 'resend' | 'smtp' | 'none';
    recipient: string;
  };
}

const PROJECT_CATEGORIES = [
  'Restaurant Website',
  'Resort Website',
  'Clinic Website',
  'Gym Website',
  'E-commerce Website',
  'Corporate Website',
];

const INQUIRY_STATUSES: InquiryStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Completed',
  'Archived',
];

const SERVICE_ICON_KEYS = [
  'globe',
  'shopping-bag',
  'cpu',
  'trending-up',
  'search',
  'megaphone',
  'pen-tool',
  'video',
  'calendar',
  'workflow',
];

export function AdminPage({
  adminEmail,
  getAuthToken,
  onLogout,
  onSiteDataUpdated,
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [dashboard, setDashboard] = useState<AdminDashboardPayload | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Confirm Dialog State
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  // Inquiry Filters & Detail
  const [inquiryFilter, setInquiryFilter] = useState<'All' | InquiryStatus>('All');
  const [inquirySearch, setInquirySearch] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState<ContactSubmissionItem | null>(null);
  const [resendingInquiryId, setResendingInquiryId] = useState<number | null>(null);
  const [testingEmail, setTestingEmail] = useState(false);

  // Project Form State
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [projForm, setProjForm] = useState({
    title: '',
    category: PROJECT_CATEGORIES[0],
    description: '',
    highlightsText: '',
    thumbnailUrl: '',
    demoLink: '',
    isDemo: true,
    demoLabel: 'Demo Project',
    isPublished: true,
    previewNotes: '',
    sortOrder: 0,
  });
  const [uploadingProjectImg, setUploadingProjectImg] = useState(false);

  // Service Form State
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [creatingService, setCreatingService] = useState(false);
  const [svcForm, setSvcForm] = useState({
    code: '',
    title: '',
    categoryGroup: 'Web & E-Commerce',
    shortDescription: '',
    fullDescription: '',
    deliverablesText: '',
    imageUrl: '',
    pricing: '',
    isEnabled: true,
    iconKey: 'globe',
    sortOrder: 11,
  });
  const [uploadingServiceImg, setUploadingServiceImg] = useState(false);

  // Image Manager State
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [replacingMediaId, setReplacingMediaId] = useState<number | null>(null);

  // Testimonial Form State
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);
  const [testForm, setTestForm] = useState({
    authorName: '',
    authorRole: '',
    company: '',
    quote: '',
    isPublished: true,
  });

  // Site Settings Draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettingsMap | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setErrorBanner('');
    try {
      const token = await getAuthToken();
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 403) {
        await onLogout();
        return;
      }
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Unable to load dashboard data.');
      }
      const dashJson: AdminDashboardPayload = await res.json();
      setDashboard(dashJson);
      setSettingsDraft(structuredClone(dashJson.settings));
    } catch (err: any) {
      setErrorBanner(err.message || 'Unable to load dashboard.');
    } finally {
      setLoadingData(false);
    }
  }, [getAuthToken, onLogout]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const askConfirm = (opts: {
    title: string;
    description: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void>;
  }) => {
    setConfirmState({
      open: true,
      title: opts.title,
      description: opts.description,
      confirmLabel: opts.confirmLabel || 'Delete',
      onConfirm: opts.onConfirm,
    });
  };

  const executeConfirm = async () => {
    if (!confirmState) return;
    setConfirmLoading(true);
    try {
      await confirmState.onConfirm();
    } finally {
      setConfirmLoading(false);
      setConfirmState(null);
    }
  };

  // Helper: read & upload image file
  const uploadFileToServer = async (file: File, replaceId?: number) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Only JPEG, PNG, and WebP images are supported.');
    }
    if (file.size > 2.5 * 1024 * 1024) {
      throw new Error('Image must be 2.5MB or smaller.');
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });

    const token = await getAuthToken();
    const url = replaceId ? `/api/admin/uploads/${replaceId}` : '/api/admin/uploads';
    const method = replaceId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type,
        dataBase64: dataUrl,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Image upload failed.');
    return json as UploadedImageItem;
  };

  // Project Handlers
  const resetProjectForm = () => {
    setEditingProject(null);
    setProjForm({
      title: '',
      category: PROJECT_CATEGORIES[0],
      description: '',
      highlightsText: '',
      thumbnailUrl: '',
      demoLink: '',
      isDemo: true,
      demoLabel: 'Demo Project',
      isPublished: true,
      previewNotes: '',
      sortOrder: (dashboard?.projects.length ?? 0) + 1,
    });
  };

  const startEditProject = (p: ProjectItem) => {
    setEditingProject(p);
    setProjForm({
      title: p.title,
      category: p.category,
      description: p.description,
      highlightsText: p.highlights.join('\n'),
      thumbnailUrl: p.thumbnailUrl,
      demoLink: p.demoLink,
      isDemo: p.isDemo,
      demoLabel: p.demoLabel,
      isPublished: p.isPublished,
      previewNotes: p.previewNotes,
      sortOrder: p.sortOrder,
    });
  };

  const handleProjectImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProjectImg(true);
    try {
      const uploaded = await uploadFileToServer(file);
      setProjForm((prev) => ({ ...prev, thumbnailUrl: uploaded.url }));
      showToast('success', 'Project thumbnail uploaded.');
      await loadAdminData();
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setUploadingProjectImg(false);
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const token = await getAuthToken();
      const payload = {
        title: projForm.title,
        category: projForm.category,
        description: projForm.description,
        highlights: projForm.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        thumbnailUrl: projForm.thumbnailUrl,
        demoLink: projForm.demoLink,
        isDemo: projForm.isDemo,
        demoLabel: projForm.isDemo ? projForm.demoLabel || 'Demo Project' : 'Client Project',
        isPublished: projForm.isPublished,
        previewNotes: projForm.previewNotes,
        sortOrder: Number(projForm.sortOrder) || 0,
      };

      const url = editingProject
        ? `/api/admin/projects/${editingProject.id}`
        : '/api/admin/projects';
      const method = editingProject ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save project.');

      showToast('success', editingProject ? 'Project updated.' : 'Project added.');
      resetProjectForm();
      await loadAdminData();
      onSiteDataUpdated();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const toggleProjectPublished = async (p: ProjectItem) => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`/api/admin/projects/${p.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...p,
          isPublished: !p.isPublished,
        }),
      });
      if (!res.ok) throw new Error('Failed to update publish status.');
      showToast('success', !p.isPublished ? 'Project published.' : 'Project unpublished.');
      await loadAdminData();
      onSiteDataUpdated();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const confirmDeleteProject = (p: ProjectItem) => {
    askConfirm({
      title: 'Delete Project',
      description: `Are you sure you want to permanently delete "${p.title}"?`,
      onConfirm: async () => {
        const token = await getAuthToken();
        const res = await fetch(`/api/admin/projects/${p.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to delete project.');
        showToast('success', 'Project deleted.');
        if (editingProject?.id === p.id) resetProjectForm();
        await loadAdminData();
        onSiteDataUpdated();
      },
    });
  };

  // Service Handlers
  const startNewService = () => {
    setEditingService(null);
    setCreatingService(true);
    setSvcForm({
      code: `S${(dashboard?.services.length ?? 10) + 1}`,
      title: '',
      categoryGroup: 'Web & E-Commerce',
      shortDescription: '',
      fullDescription: '',
      deliverablesText: '',
      imageUrl: '',
      pricing: '',
      isEnabled: true,
      iconKey: 'globe',
      sortOrder: (dashboard?.services.length ?? 10) + 1,
    });
  };

  const startEditService = (s: ServiceItem) => {
    setCreatingService(false);
    setEditingService(s);
    setSvcForm({
      code: s.code,
      title: s.title,
      categoryGroup: s.categoryGroup,
      shortDescription: s.shortDescription,
      fullDescription: s.fullDescription,
      deliverablesText: s.deliverables.join('\n'),
      imageUrl: s.imageUrl,
      pricing: s.pricing,
      isEnabled: s.isEnabled,
      iconKey: s.iconKey,
      sortOrder: s.sortOrder,
    });
  };

  const handleServiceImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingServiceImg(true);
    try {
      const uploaded = await uploadFileToServer(file);
      setSvcForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
      showToast('success', 'Service image uploaded.');
      await loadAdminData();
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setUploadingServiceImg(false);
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const token = await getAuthToken();
      const deliverables = svcForm.deliverablesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      if (creatingService) {
        const res = await fetch('/api/admin/services', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            code: svcForm.code,
            title: svcForm.title,
            categoryGroup: svcForm.categoryGroup,
            shortDescription: svcForm.shortDescription,
            fullDescription: svcForm.fullDescription || svcForm.shortDescription,
            deliverables,
            imageUrl: svcForm.imageUrl,
            pricing: svcForm.pricing,
            isEnabled: svcForm.isEnabled,
            iconKey: svcForm.iconKey,
            sortOrder: Number(svcForm.sortOrder) || 20,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to add service.');
        showToast('success', 'Service added.');
        setCreatingService(false);
      } else if (editingService) {
        const res = await fetch(`/api/admin/services/${editingService.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: svcForm.title,
            categoryGroup: svcForm.categoryGroup,
            shortDescription: svcForm.shortDescription,
            fullDescription: svcForm.fullDescription,
            deliverables,
            imageUrl: svcForm.imageUrl,
            pricing: svcForm.pricing,
            isEnabled: svcForm.isEnabled,
            iconKey: svcForm.iconKey,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to update service.');
        showToast('success', 'Service updated.');
        setEditingService(null);
      }

      await loadAdminData();
      onSiteDataUpdated();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const toggleServiceEnabled = async (s: ServiceItem) => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`/api/admin/services/${s.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: s.title,
          categoryGroup: s.categoryGroup,
          shortDescription: s.shortDescription,
          fullDescription: s.fullDescription,
          deliverables: s.deliverables,
          imageUrl: s.imageUrl,
          pricing: s.pricing,
          isEnabled: !s.isEnabled,
        }),
      });
      if (!res.ok) throw new Error('Failed to update service status.');
      showToast('success', !s.isEnabled ? 'Service enabled.' : 'Service disabled.');
      await loadAdminData();
      onSiteDataUpdated();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const confirmDeleteService = (s: ServiceItem) => {
    askConfirm({
      title: 'Delete Service',
      description: `Are you sure you want to delete "${s.title}"?`,
      onConfirm: async () => {
        const token = await getAuthToken();
        const res = await fetch(`/api/admin/services/${s.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to delete service.');
        showToast('success', 'Service deleted.');
        if (editingService?.id === s.id) setEditingService(null);
        await loadAdminData();
        onSiteDataUpdated();
      },
    });
  };

  // Image Manager Handlers
  const handleUploadNewImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      await uploadFileToServer(file);
      showToast('success', 'Image uploaded to media library.');
      await loadAdminData();
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleReplaceMedia = async (id: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReplacingMediaId(id);
    try {
      await uploadFileToServer(file, id);
      showToast('success', 'Image replaced cleanly.');
      await loadAdminData();
      onSiteDataUpdated();
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setReplacingMediaId(null);
    }
  };

  const confirmDeleteMedia = (item: UploadedImageItem) => {
    askConfirm({
      title: 'Delete Uploaded Image',
      description: `Remove "${item.filename}" (${item.url})? Any project or service pointing to it will show the fallback graphic.`,
      onConfirm: async () => {
        const token = await getAuthToken();
        const res = await fetch(`/api/admin/uploads/${item.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to delete image.');
        showToast('success', 'Image deleted.');
        await loadAdminData();
      },
    });
  };

  // Settings Save
  const handleSaveSettingsKey = async (key: keyof SiteSettingsMap) => {
    if (!settingsDraft) return;
    try {
      const token = await getAuthToken();
      const res = await fetch(`/api/admin/settings/${key}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsDraft[key]),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save settings.');

      showToast('success', 'Website content saved and published.');
      await loadAdminData();
      onSiteDataUpdated();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('error', 'New password must be at least 8 characters.');
      return;
    }
    try {
      const token = await getAuthToken();
      const res = await fetch('/api/admin/auth/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update password.');
      setNewPassword('');
      showToast('success', 'Administrator password updated.');
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  // Inquiries Handlers
  const handleInquiryStatus = async (id: number, status: InquiryStatus) => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update inquiry status.');
      showToast('success', `Inquiry marked as ${status}.`);
      await loadAdminData();
      if (selectedInquiry?.id === id) {
        setSelectedInquiry((prev) => (prev ? { ...prev, status } : null));
      }
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const handleResendInquiryEmail = async (inquiryId: number) => {
    setResendingInquiryId(inquiryId);
    try {
      const token = await getAuthToken();
      const res = await fetch(`/api/admin/inquiries/${inquiryId}/resend-email`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to resend notification.');

      if (json.inquiry) {
        setSelectedInquiry(json.inquiry);
      }
      await loadAdminData();

      if (json.dispatch?.adminStatus === 'sent') {
        showToast('success', `Notification sent to ${json.dispatch.recipient}.`);
      } else {
        showToast(
          'error',
          json.dispatch?.adminError || 'Email provider is not configured in Secrets yet.'
        );
      }
    } catch (err: any) {
      showToast('error', err.message || 'Unable to resend email notification.');
    } finally {
      setResendingInquiryId(null);
    }
  };

  const handleSendTestEmail = async () => {
    setTestingEmail(true);
    try {
      const token = await getAuthToken();
      const res = await fetch('/api/admin/email/test', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Test email could not be sent.');
      }
      showToast('success', `Test notification sent to ${json.recipient} via ${json.provider}.`);
    } catch (err: any) {
      showToast('error', err.message || 'Test email failed.');
    } finally {
      setTestingEmail(false);
    }
  };

  const confirmDeleteInquiry = (inq: ContactSubmissionItem) => {
    askConfirm({
      title: 'Delete Inquiry',
      description: `Delete customer inquiry from ${inq.name} (${inq.email})?`,
      onConfirm: async () => {
        const token = await getAuthToken();
        const res = await fetch(`/api/admin/inquiries/${inq.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to delete inquiry.');
        showToast('success', 'Inquiry deleted.');
        if (selectedInquiry?.id === inq.id) setSelectedInquiry(null);
        await loadAdminData();
      },
    });
  };

  // Testimonials Handlers
  const handleSaveTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const token = await getAuthToken();
      const url = editingTestimonial
        ? `/api/admin/testimonials/${editingTestimonial.id}`
        : '/api/admin/testimonials';
      const method = editingTestimonial ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(testForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save testimonial.');

      showToast('success', editingTestimonial ? 'Testimonial updated.' : 'Testimonial added.');
      setEditingTestimonial(null);
      setTestForm({
        authorName: '',
        authorRole: '',
        company: '',
        quote: '',
        isPublished: true,
      });
      await loadAdminData();
      onSiteDataUpdated();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const confirmDeleteTestimonial = (t: TestimonialItem) => {
    askConfirm({
      title: 'Delete Testimonial',
      description: `Remove testimonial from ${t.authorName}?`,
      onConfirm: async () => {
        const token = await getAuthToken();
        const res = await fetch(`/api/admin/testimonials/${t.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to delete testimonial.');
        showToast('success', 'Testimonial deleted.');
        await loadAdminData();
        onSiteDataUpdated();
      },
    });
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inquiries', label: 'Inquiries', icon: Inbox },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'content', label: 'Content & Footer', icon: Globe },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { id: 'seo', label: 'SEO', icon: Search },
  ];

  const filteredInquiries =
    dashboard?.inquiries.filter((inq) => {
      const statusMatch = inquiryFilter === 'All' || inq.status === inquiryFilter;
      const q = inquirySearch.trim().toLowerCase();
      const textMatch =
        !q ||
        inq.name.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.businessName.toLowerCase().includes(q) ||
        inq.serviceRequired.toLowerCase().includes(q);
      return statusMatch && textMatch;
    }) ?? [];

  return (
    <div className="min-h-[82vh] bg-[#F8FAFC]">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside className="w-full shrink-0 border-b border-slate-200 bg-white p-4 lg:w-64 lg:border-b-0 lg:border-r lg:p-6">
          <div className="flex items-center justify-between lg:block">
            <div>
              <p className="font-display text-sm font-bold text-[#0B1220]">
                Iconic Admin Panel
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500 max-w-[200px]">
                {adminEmail}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 lg:mt-4 lg:w-full lg:justify-center"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>

          <nav aria-label="Admin navigation" className="mt-5 flex flex-wrap gap-1.5 lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1220]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-8 space-y-6">
          {/* Top Breadcrumb + Feedback */}
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-slate-500">
                Admin /{' '}
                <span className="font-semibold text-[#0B1220]">
                  {navItems.find((n) => n.id === activeTab)?.label}
                </span>
              </p>
              <h1 className="mt-1 font-display text-xl font-bold text-[#0B1220]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {feedback && (
                <div
                  role="status"
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                    feedback.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-800'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="button"
                onClick={loadAdminData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {errorBanner && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {errorBanner}
            </div>
          )}

          {loadingData && !dashboard ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200" />
                ))}
              </div>
              <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
            </div>
          ) : (
            dashboard && (
              <>
                {/* TAB 1: OVERVIEW */}
                {activeTab === 'overview' && (
                  <div className="space-y-8">
                    {/* Summary KPI Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-xs font-medium text-slate-500">Total Projects</p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#0B1220] tabular-nums">
                          {dashboard.projects.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 tabular-nums">
                          {dashboard.projects.filter((p) => p.isPublished).length} published ·{' '}
                          {dashboard.projects.filter((p) => !p.isPublished).length} hidden
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-xs font-medium text-slate-500">Total Services</p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#0B1220] tabular-nums">
                          {dashboard.services.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 tabular-nums">
                          {dashboard.services.filter((s) => s.isEnabled).length} enabled ·{' '}
                          {dashboard.services.filter((s) => !s.isEnabled).length} disabled
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-xs font-medium text-slate-500">Total Inquiries</p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
                          {dashboard.inquiries.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 tabular-nums">
                          {dashboard.inquiries.filter((i) => i.status === 'New').length} new
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-5">
                        <p className="text-xs font-medium text-slate-500">Uploaded Images</p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#0B1220] tabular-nums">
                          {dashboard.media.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Managed media library</p>
                      </div>
                    </div>

                    {/* Quick Management Actions */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                      <h2 className="font-display text-base font-bold text-[#0B1220]">
                        Quick Management Actions
                      </h2>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            resetProjectForm();
                            setActiveTab('projects');
                          }}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add New Project</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            startNewService();
                            setActiveTab('services');
                          }}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#0B1220] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add New Service</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('inquiries')}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Manage Inquiries
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('content')}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Edit Website Content
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('images')}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Upload Images
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('seo')}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Update SEO Metadata
                        </button>
                      </div>
                    </div>

                    {/* Recent Inquiries + Content Overview Split */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <h2 className="font-display text-base font-bold text-[#0B1220]">
                            Recent Inquiries
                          </h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('inquiries')}
                            className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                          >
                            View All
                          </button>
                        </div>

                        {dashboard.inquiries.length === 0 ? (
                          <p className="py-6 text-center text-sm text-slate-500">
                            No inquiries received yet.
                          </p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="border-b border-slate-200 text-slate-500">
                                  <th className="py-2 pr-3 font-semibold">Client</th>
                                  <th className="py-2 pr-3 font-semibold">Service</th>
                                  <th className="py-2 pr-3 font-semibold">Status</th>
                                  <th className="py-2 font-semibold text-right">Date</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {dashboard.inquiries.slice(0, 5).map((inq) => (
                                  <tr key={inq.id} className="hover:bg-slate-50">
                                    <td className="py-2.5 pr-3">
                                      <p className="font-semibold text-[#0B1220]">{inq.name}</p>
                                      <p className="text-slate-500">{inq.businessName || inq.email}</p>
                                    </td>
                                    <td className="py-2.5 pr-3 text-slate-700">
                                      {inq.serviceRequired}
                                    </td>
                                    <td className="py-2.5 pr-3 font-semibold text-[#2563EB]">
                                      {inq.status}
                                    </td>
                                    <td className="py-2.5 text-right font-mono text-slate-500 tabular-nums">
                                      {new Date(inq.createdAt).toLocaleDateString()}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Website Content Overview */}
                      <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          Website Content Overview
                        </h2>
                        <dl className="divide-y divide-slate-100 text-xs">
                          <div className="py-2.5">
                            <dt className="text-slate-500">Hero Headline</dt>
                            <dd className="mt-0.5 font-semibold text-[#0B1220]">
                              {dashboard.settings.hero_content.headline}
                            </dd>
                          </div>
                          <div className="py-2.5">
                            <dt className="text-slate-500">Contact Email &amp; WhatsApp</dt>
                            <dd className="mt-0.5 text-slate-700">
                              {dashboard.settings.contact_info.email} ·{' '}
                              <span className="font-mono tabular-nums">
                                {dashboard.settings.contact_info.whatsapp}
                              </span>
                            </dd>
                          </div>
                          <div className="py-2.5">
                            <dt className="text-slate-500">Business Location</dt>
                            <dd className="mt-0.5 text-slate-700">
                              {dashboard.settings.business_info.location}
                            </dd>
                          </div>
                          <div className="py-2.5">
                            <dt className="text-slate-500">SEO Page Title</dt>
                            <dd className="mt-0.5 text-slate-700">
                              {dashboard.settings.seo_metadata.title}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: INQUIRIES */}
                {activeTab === 'inquiries' && (
                  <div className="space-y-5">
                    {/* Email Notification Configuration Banner */}
                    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                        <div className="text-xs">
                          <p className="font-semibold text-[#0B1220]">
                            Admin Notification Target:{' '}
                            <span className="font-mono text-[#2563EB]">
                              {dashboard.emailConfig?.recipient || 'iconicdigitalservics@gmail.com'}
                            </span>
                          </p>
                          <p className="mt-0.5 text-slate-600">
                            {dashboard.emailConfig?.configured
                              ? `Automated email notifications are active via ${dashboard.emailConfig.provider.toUpperCase()}.`
                              : 'Email provider not yet configured in Secrets. Add RESEND_API_KEY (or SMTP_HOST, SMTP_USER, SMTP_PASS) in Settings -> Secrets to enable live outgoing emails.'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={testingEmail}
                        onClick={handleSendTestEmail}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1220] hover:bg-slate-50 disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5 text-[#2563EB]" />
                        <span>{testingEmail ? 'Sending Test...' : 'Send Test Email'}</span>
                      </button>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(['All', ...INQUIRY_STATUSES] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setInquiryFilter(status)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              inquiryFilter === status
                                ? 'bg-[#0B1220] text-white'
                                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>

                      <input
                        type="search"
                        value={inquirySearch}
                        onChange={(e) => setInquirySearch(e.target.value)}
                        placeholder="Search name, email, business..."
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:w-64"
                      />
                    </div>

                    {filteredInquiries.length === 0 ? (
                      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                        No matching customer inquiries found.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-7 overflow-hidden rounded-xl border border-slate-200 bg-white">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600">
                                <tr>
                                  <th className="px-4 py-3 font-semibold">Customer</th>
                                  <th className="px-4 py-3 font-semibold">Service</th>
                                  <th className="px-4 py-3 font-semibold">Status</th>
                                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {filteredInquiries.map((inq) => (
                                  <tr
                                    key={inq.id}
                                    onClick={() => setSelectedInquiry(inq)}
                                    className={`cursor-pointer hover:bg-blue-50/40 ${
                                      selectedInquiry?.id === inq.id ? 'bg-blue-50/70' : ''
                                    }`}
                                  >
                                    <td className="px-4 py-3">
                                      <p className="font-semibold text-[#0B1220]">{inq.name}</p>
                                      <p className="text-slate-500">
                                        {inq.businessName ? `${inq.businessName} · ` : ''}
                                        {inq.email}
                                      </p>
                                      {inq.phoneNumber && (
                                        <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                                          {inq.phoneNumber}
                                        </p>
                                      )}
                                    </td>
                                    <td className="px-4 py-3 text-slate-700">
                                      <p>{inq.serviceRequired}</p>
                                      <p className="text-slate-400 font-mono tabular-nums">
                                        {new Date(inq.createdAt).toLocaleDateString()} ·{' '}
                                        <span
                                          className={
                                            inq.emailNotificationStatus === 'sent'
                                              ? 'text-emerald-600'
                                              : inq.emailNotificationStatus === 'failed'
                                                ? 'text-red-600'
                                                : 'text-amber-600'
                                          }
                                        >
                                          {inq.emailNotificationStatus === 'sent'
                                            ? 'Email Sent'
                                            : inq.emailNotificationStatus === 'failed'
                                              ? 'Email Failed'
                                              : inq.emailNotificationStatus === 'not_configured'
                                                ? 'Email Not Configured'
                                                : 'Pending'}
                                        </span>
                                      </p>
                                    </td>
                                    <td
                                      className="px-4 py-3"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <select
                                        aria-label={`Status for ${inq.name}`}
                                        value={inq.status}
                                        onChange={(e) =>
                                          handleInquiryStatus(
                                            inq.id,
                                            e.target.value as InquiryStatus
                                          )
                                        }
                                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-[#0B1220]"
                                      >
                                        {INQUIRY_STATUSES.map((st) => (
                                          <option key={st} value={st}>
                                            {st}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                    <td
                                      className="px-4 py-3 text-right"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <button
                                        type="button"
                                        aria-label={`Delete inquiry from ${inq.name}`}
                                        onClick={() => confirmDeleteInquiry(inq)}
                                        className="inline-flex rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:text-red-600"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="lg:col-span-5">
                          {selectedInquiry ? (
                            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
                                <div>
                                  <p className="font-mono text-xs text-slate-500 tabular-nums">
                                    Inquiry #{selectedInquiry.id} ·{' '}
                                    {new Date(selectedInquiry.createdAt).toLocaleString()}
                                  </p>
                                  <h3 className="mt-1 font-display text-lg font-bold text-[#0B1220]">
                                    {selectedInquiry.name}
                                  </h3>
                                  <p className="text-xs text-slate-600">
                                    {selectedInquiry.email}
                                  </p>
                                </div>
                                <span className="text-xs font-semibold text-[#2563EB]">
                                  {selectedInquiry.status}
                                </span>
                              </div>

                              <dl className="space-y-2 text-xs">
                                <div>
                                  <dt className="text-slate-500">Business Name</dt>
                                  <dd className="font-medium text-[#0B1220]">
                                    {selectedInquiry.businessName || 'Not specified'}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Phone Number</dt>
                                  <dd className="font-mono font-medium text-[#0B1220] tabular-nums">
                                    {selectedInquiry.phoneNumber || 'Not provided'}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Service Interested In</dt>
                                  <dd className="font-medium text-[#0B1220]">
                                    {selectedInquiry.serviceRequired}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Budget Range</dt>
                                  <dd className="font-medium text-[#0B1220]">
                                    {selectedInquiry.projectBudget || 'Not specified'}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-slate-500">Email Notification Status</dt>
                                  <dd className="mt-0.5 font-medium">
                                    <span
                                      className={
                                        selectedInquiry.emailNotificationStatus === 'sent'
                                          ? 'text-emerald-700'
                                          : selectedInquiry.emailNotificationStatus === 'failed'
                                            ? 'text-red-700'
                                            : 'text-amber-700'
                                      }
                                    >
                                      {selectedInquiry.emailNotificationStatus === 'sent'
                                        ? 'Admin notification delivered'
                                        : selectedInquiry.emailNotificationStatus === 'failed'
                                          ? 'Admin notification failed'
                                          : selectedInquiry.emailNotificationStatus ===
                                              'not_configured'
                                            ? 'Email provider not configured'
                                            : 'Pending'}
                                    </span>
                                    {' · '}
                                    <span className="text-slate-600">
                                      Client confirmation:{' '}
                                      {selectedInquiry.clientConfirmationSent ? 'Sent' : 'Not sent'}
                                    </span>
                                    {selectedInquiry.emailNotificationError && (
                                      <p className="mt-1 text-[11px] font-normal text-red-600">
                                        {selectedInquiry.emailNotificationError}
                                      </p>
                                    )}
                                  </dd>
                                </div>
                              </dl>

                              <div className="border-t border-slate-100 pt-4">
                                <p className="text-xs font-semibold text-slate-500">
                                  Project Details / Message
                                </p>
                                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                                  {selectedInquiry.projectDescription}
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                                <a
                                  href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                                    `Re: ${selectedInquiry.serviceRequired} - Iconic Digital Services`
                                  )}`}
                                  className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                                >
                                  Reply by Email
                                </a>
                                <button
                                  type="button"
                                  disabled={resendingInquiryId === selectedInquiry.id}
                                  onClick={() => handleResendInquiryEmail(selectedInquiry.id)}
                                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#0B1220] hover:bg-slate-50 disabled:opacity-60"
                                >
                                  {resendingInquiryId === selectedInquiry.id
                                    ? 'Resending...'
                                    : 'Resend Notification'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => confirmDeleteInquiry(selectedInquiry)}
                                  className="rounded-lg border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                                >
                                  Delete Inquiry
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                              Select any inquiry row to inspect full details and customer message.
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: PROJECTS */}
                {activeTab === 'projects' && (
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <form
                      onSubmit={handleSaveProject}
                      className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4 h-fit"
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          {editingProject ? 'Edit Project' : 'Add New Project'}
                        </h2>
                        {editingProject && (
                          <button
                            type="button"
                            onClick={resetProjectForm}
                            className="text-xs font-semibold text-[#2563EB]"
                          >
                            + Create New
                          </button>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Project Title
                        </label>
                        <input
                          type="text"
                          required
                          value={projForm.title}
                          onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Category
                        </label>
                        <select
                          value={projForm.category}
                          onChange={(e) => setProjForm({ ...projForm, category: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          {PROJECT_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Short Description
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={projForm.description}
                          onChange={(e) =>
                            setProjForm({ ...projForm, description: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Project Thumbnail (Upload, URL, or Library)
                        </label>
                        <div className="mt-1 flex items-center gap-2">
                          <input
                            type="text"
                            value={projForm.thumbnailUrl}
                            onChange={(e) =>
                              setProjForm({ ...projForm, thumbnailUrl: e.target.value })
                            }
                            placeholder="/api/media/1 or https://..."
                            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                          />
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap">
                            <Upload className="h-3.5 w-3.5" />
                            <span>{uploadingProjectImg ? 'Uploading...' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleProjectImageUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                        {dashboard.media.length > 0 && (
                          <select
                            aria-label="Pick from uploaded images"
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                setProjForm({ ...projForm, thumbnailUrl: e.target.value });
                              }
                            }}
                            className="mt-2 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-slate-600"
                          >
                            <option value="">Choose from uploaded image library...</option>
                            {dashboard.media.map((m) => (
                              <option key={m.id} value={m.url}>
                                {m.filename} ({m.url})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Demo / Live URL (optional)
                        </label>
                        <input
                          type="url"
                          value={projForm.demoLink}
                          onChange={(e) =>
                            setProjForm({ ...projForm, demoLink: e.target.value })
                          }
                          placeholder="https://example.com"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Key Highlights (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={projForm.highlightsText}
                          onChange={(e) =>
                            setProjForm({ ...projForm, highlightsText: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Concept / Preview Notes
                        </label>
                        <textarea
                          rows={2}
                          value={projForm.previewNotes}
                          onChange={(e) =>
                            setProjForm({ ...projForm, previewNotes: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={projForm.isDemo}
                            onChange={(e) =>
                              setProjForm({ ...projForm, isDemo: e.target.checked })
                            }
                          />
                          <span>Demo Project (uncheck = Client)</span>
                        </label>

                        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={projForm.isPublished}
                            onChange={(e) =>
                              setProjForm({ ...projForm, isPublished: e.target.checked })
                            }
                          />
                          <span>Published on site</span>
                        </label>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">Display order</span>
                        <input
                          type="number"
                          value={projForm.sortOrder}
                          onChange={(e) =>
                            setProjForm({ ...projForm, sortOrder: Number(e.target.value) })
                          }
                          className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{editingProject ? 'Save Project Changes' : 'Add Project'}</span>
                      </button>
                    </form>

                    {/* Projects Table/List */}
                    <div className="lg:col-span-7 space-y-3">
                      {dashboard.projects.map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-semibold text-[#2563EB]">
                                {p.isDemo ? 'Demo Project' : 'Client Project'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{p.category}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  p.isPublished
                                    ? 'text-emerald-700 font-semibold'
                                    : 'text-amber-700 font-semibold'
                                }
                              >
                                {p.isPublished ? 'Published' : 'Hidden'}
                              </span>
                            </div>
                            <h3 className="font-display text-base font-bold text-[#0B1220]">
                              {p.title}
                            </h3>
                            <p className="text-xs text-slate-600 line-clamp-2">{p.description}</p>
                            {p.demoLink && (
                              <a
                                href={p.demoLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-[#2563EB] hover:underline"
                              >
                                <span>{p.demoLink}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleProjectPublished(p)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {p.isPublished ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditProject(p)}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-slate-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${p.title}`}
                              onClick={() => confirmDeleteProject(p)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 4: SERVICES */}
                {activeTab === 'services' && (
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-6 space-y-3">
                      <div className="flex items-center justify-between pb-2">
                        <h2 className="font-display text-sm font-bold text-[#0B1220]">
                          All Services ({dashboard.services.length})
                        </h2>
                        <button
                          type="button"
                          onClick={startNewService}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Service</span>
                        </button>
                      </div>

                      {dashboard.services.map((s) => (
                        <div
                          key={s.id}
                          className={`flex items-start justify-between gap-4 rounded-xl border p-4 bg-white ${
                            editingService?.id === s.id
                              ? 'border-[#2563EB]'
                              : 'border-slate-200'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono font-semibold text-[#2563EB]">
                                {s.code}. {s.categoryGroup}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  s.isEnabled
                                    ? 'text-emerald-700 font-semibold'
                                    : 'text-amber-700 font-semibold'
                                }
                              >
                                {s.isEnabled ? 'Enabled' : 'Disabled'}
                              </span>
                              {s.pricing && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-slate-600">{s.pricing}</span>
                                </>
                              )}
                            </div>
                            <h3 className="font-display text-sm font-bold text-[#0B1220]">
                              {s.title}
                            </h3>
                            <p className="text-xs text-slate-600 line-clamp-2">
                              {s.shortDescription}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleServiceEnabled(s)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              {s.isEnabled ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditService(s)}
                              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${s.title}`}
                              onClick={() => confirmDeleteService(s)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="lg:col-span-6">
                      {creatingService || editingService ? (
                        <form
                          onSubmit={handleSaveService}
                          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 sticky top-20"
                        >
                          <h2 className="font-display text-base font-bold text-[#0B1220]">
                            {creatingService
                              ? 'Add New Service'
                              : `Editing ${editingService?.code}: ${editingService?.title}`}
                          </h2>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {creatingService && (
                              <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                  Code
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={svcForm.code}
                                  onChange={(e) =>
                                    setSvcForm({ ...svcForm, code: e.target.value })
                                  }
                                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                              </div>
                            )}
                            <div className={creatingService ? 'sm:col-span-2' : 'sm:col-span-2'}>
                              <label className="block text-xs font-semibold text-slate-700">
                                Service Title
                              </label>
                              <input
                                type="text"
                                required
                                value={svcForm.title}
                                onChange={(e) =>
                                  setSvcForm({ ...svcForm, title: e.target.value })
                                }
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                            </div>
                            <div className={creatingService ? 'sm:col-span-3' : 'sm:col-span-1'}>
                              <label className="block text-xs font-semibold text-slate-700">
                                Category Group
                              </label>
                              <input
                                type="text"
                                required
                                value={svcForm.categoryGroup}
                                onChange={(e) =>
                                  setSvcForm({ ...svcForm, categoryGroup: e.target.value })
                                }
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs font-semibold text-slate-700">
                                Pricing Label (optional)
                              </label>
                              <input
                                type="text"
                                value={svcForm.pricing}
                                onChange={(e) =>
                                  setSvcForm({ ...svcForm, pricing: e.target.value })
                                }
                                placeholder="e.g. Starting from $250"
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-700">
                                Icon
                              </label>
                              <select
                                value={svcForm.iconKey}
                                onChange={(e) =>
                                  setSvcForm({ ...svcForm, iconKey: e.target.value })
                                }
                                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                              >
                                {SERVICE_ICON_KEYS.map((k) => (
                                  <option key={k} value={k}>
                                    {k}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Service Banner Image (Upload or URL)
                            </label>
                            <div className="mt-1 flex items-center gap-2">
                              <input
                                type="text"
                                value={svcForm.imageUrl}
                                onChange={(e) =>
                                  setSvcForm({ ...svcForm, imageUrl: e.target.value })
                                }
                                placeholder="/api/media/1 or https://..."
                                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                              />
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap">
                                <Upload className="h-3.5 w-3.5" />
                                <span>{uploadingServiceImg ? 'Uploading...' : 'Upload'}</span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={handleServiceImageUpload}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Short Description
                            </label>
                            <textarea
                              rows={2}
                              required
                              value={svcForm.shortDescription}
                              onChange={(e) =>
                                setSvcForm({ ...svcForm, shortDescription: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Full Description
                            </label>
                            <textarea
                              rows={3}
                              required
                              value={svcForm.fullDescription}
                              onChange={(e) =>
                                setSvcForm({ ...svcForm, fullDescription: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700">
                              Deliverables (one per line)
                            </label>
                            <textarea
                              rows={4}
                              value={svcForm.deliverablesText}
                              onChange={(e) =>
                                setSvcForm({ ...svcForm, deliverablesText: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                            />
                          </div>

                          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                            <input
                              type="checkbox"
                              checked={svcForm.isEnabled}
                              onChange={(e) =>
                                setSvcForm({ ...svcForm, isEnabled: e.target.checked })
                              }
                            />
                            <span>Enable service on public website</span>
                          </label>

                          <div className="flex gap-3">
                            <button
                              type="submit"
                              className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                            >
                              {creatingService ? 'Create Service' : 'Save Service'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCreatingService(false);
                                setEditingService(null);
                              }}
                              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                          Click &ldquo;Add Service&rdquo; or select any existing service on the left
                          to edit its descriptions, pricing, image, or visibility.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 5: IMAGE MANAGEMENT */}
                {activeTab === 'images' && (
                  <div className="space-y-6">
                    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          Media &amp; Thumbnail Library
                        </h2>
                        <p className="text-xs text-slate-600">
                          Upload images (JPEG, PNG, WebP up to 2.5MB), replace existing assets
                          in-place, or copy image URLs for projects and services.
                        </p>
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0">
                        <Upload className="h-4 w-4" />
                        <span>{uploadingMedia ? 'Uploading...' : 'Upload New Image'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleUploadNewImage}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {dashboard.media.length === 0 ? (
                      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                        No custom images uploaded yet. Upload your first project thumbnail or
                        service image above.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {dashboard.media.map((item) => (
                          <div
                            key={item.id}
                            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                          >
                            <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                              <img
                                src={`${item.url}?v=${encodeURIComponent(item.createdAt)}`}
                                alt={item.filename}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="p-4 space-y-3">
                              <div>
                                <p className="truncate text-sm font-semibold text-[#0B1220]">
                                  {item.filename}
                                </p>
                                <p className="font-mono text-xs text-slate-500">{item.url}</p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(item.url);
                                    showToast('success', `Copied ${item.url}`);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  <Copy className="h-3 w-3" />
                                  <span>Copy URL</span>
                                </button>

                                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                                  <RefreshCw className="h-3 w-3" />
                                  <span>
                                    {replacingMediaId === item.id ? 'Replacing...' : 'Replace'}
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => handleReplaceMedia(item.id, e)}
                                    className="hidden"
                                  />
                                </label>

                                <button
                                  type="button"
                                  aria-label={`Delete ${item.filename}`}
                                  onClick={() => confirmDeleteMedia(item)}
                                  className="ml-auto rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 6: CONTENT, BUSINESS INFO, CONTACT, FOOTER, SOCIAL & SECURITY */}
                {activeTab === 'content' && settingsDraft && (
                  <div className="space-y-8">
                    {/* Homepage Hero */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          Homepage Headline &amp; Hero Content
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleSaveSettingsKey('hero_content')}
                          className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          Save Hero
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Eyebrow Text
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.hero_content.eyebrow}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                hero_content: {
                                  ...settingsDraft.hero_content,
                                  eyebrow: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Homepage Headline
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.hero_content.headline}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                hero_content: {
                                  ...settingsDraft.hero_content,
                                  headline: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Homepage Description
                        </label>
                        <textarea
                          rows={2}
                          value={settingsDraft.hero_content.subheadline}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              hero_content: {
                                ...settingsDraft.hero_content,
                                subheadline: e.target.value,
                              },
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    {/* About, Mission & Vision */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          About Us, Mission &amp; Vision
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleSaveSettingsKey('about_content')}
                          className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          Save About Content
                        </button>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          About Us Summary
                        </label>
                        <textarea
                          rows={3}
                          value={settingsDraft.about_content.summary}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              about_content: {
                                ...settingsDraft.about_content,
                                summary: e.target.value,
                              },
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Extended Story
                        </label>
                        <textarea
                          rows={2}
                          value={settingsDraft.about_content.extendedStory}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              about_content: {
                                ...settingsDraft.about_content,
                                extendedStory: e.target.value,
                              },
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Mission
                          </label>
                          <textarea
                            rows={3}
                            value={settingsDraft.about_content.mission}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                about_content: {
                                  ...settingsDraft.about_content,
                                  mission: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Vision
                          </label>
                          <textarea
                            rows={3}
                            value={settingsDraft.about_content.vision}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                about_content: {
                                  ...settingsDraft.about_content,
                                  vision: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Business Information */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          Business Information
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleSaveSettingsKey('business_info')}
                          className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          Save Business Info
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Business Name
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.business_info.businessName}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                business_info: {
                                  ...settingsDraft.business_info,
                                  businessName: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Founder
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.business_info.founder}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                business_info: {
                                  ...settingsDraft.business_info,
                                  founder: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Location
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.business_info.location}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                business_info: {
                                  ...settingsDraft.business_info,
                                  location: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Target Markets
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.business_info.targetMarkets}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                business_info: {
                                  ...settingsDraft.business_info,
                                  targetMarkets: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          Contact Information
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleSaveSettingsKey('contact_info')}
                          className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          Save Contact Info
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Email
                          </label>
                          <input
                            type="email"
                            value={settingsDraft.contact_info.email}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                contact_info: {
                                  ...settingsDraft.contact_info,
                                  email: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            WhatsApp Number
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.contact_info.whatsapp}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                contact_info: {
                                  ...settingsDraft.contact_info,
                                  whatsapp: e.target.value,
                                  whatsappDisplay: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700">
                            Location Display
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.contact_info.location}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                contact_info: {
                                  ...settingsDraft.contact_info,
                                  location: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Footer Content */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          Footer Content
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleSaveSettingsKey('footer_content')}
                          className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          Save Footer
                        </button>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Footer Agency Summary
                        </label>
                        <textarea
                          rows={2}
                          value={settingsDraft.footer_content.summary}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              footer_content: {
                                ...settingsDraft.footer_content,
                                summary: e.target.value,
                              },
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Copyright Holder Name
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.footer_content.copyrightName}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                footer_content: {
                                  ...settingsDraft.footer_content,
                                  copyrightName: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Bottom Location Tagline
                          </label>
                          <input
                            type="text"
                            value={settingsDraft.footer_content.tagline}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                footer_content: {
                                  ...settingsDraft.footer_content,
                                  tagline: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Social Media Links */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-[#0B1220]">
                          Social Media Links
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleSaveSettingsKey('social_links')}
                          className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                        >
                          Save Social Links
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {(['facebook', 'linkedin', 'instagram', 'github', 'x'] as const).map(
                          (network) => (
                            <div key={network}>
                              <label className="block text-xs font-semibold capitalize text-slate-700">
                                {network} URL
                              </label>
                              <input
                                type="url"
                                value={settingsDraft.social_links[network]}
                                onChange={(e) =>
                                  setSettingsDraft({
                                    ...settingsDraft,
                                    social_links: {
                                      ...settingsDraft.social_links,
                                      [network]: e.target.value,
                                    },
                                  })
                                }
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                              />
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    {/* Admin Password Update */}
                    <form
                      onSubmit={handlePasswordChange}
                      className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                    >
                      <h2 className="font-display text-base font-bold text-[#0B1220]">
                        Update Administrator Password
                      </h2>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="flex-1">
                          <label className="block text-xs font-semibold text-slate-700">
                            New Password (minimum 8 characters)
                          </label>
                          <input
                            type="password"
                            minLength={8}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#0B1220] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                        >
                          Update Password
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* TAB 7: TESTIMONIALS */}
                {activeTab === 'testimonials' && (
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <form
                      onSubmit={handleSaveTestimonial}
                      className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4 h-fit"
                    >
                      <h2 className="font-display text-base font-bold text-[#0B1220]">
                        {editingTestimonial
                          ? 'Edit Testimonial'
                          : 'Add Verified Client Testimonial'}
                      </h2>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Client Name
                        </label>
                        <input
                          type="text"
                          required
                          value={testForm.authorName}
                          onChange={(e) =>
                            setTestForm({ ...testForm, authorName: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Role
                          </label>
                          <input
                            type="text"
                            value={testForm.authorRole}
                            onChange={(e) =>
                              setTestForm({ ...testForm, authorRole: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Company
                          </label>
                          <input
                            type="text"
                            value={testForm.company}
                            onChange={(e) =>
                              setTestForm({ ...testForm, company: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">Quote</label>
                        <textarea
                          rows={4}
                          required
                          value={testForm.quote}
                          onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={testForm.isPublished}
                          onChange={(e) =>
                            setTestForm({ ...testForm, isPublished: e.target.checked })
                          }
                        />
                        <span>Publish on website</span>
                      </label>
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                      >
                        {editingTestimonial ? 'Update Testimonial' : 'Add Testimonial'}
                      </button>
                    </form>

                    <div className="lg:col-span-7 space-y-3">
                      {dashboard.allTestimonials.length === 0 ? (
                        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                          No client testimonials added yet. Only verified testimonials added here
                          appear on the public website.
                        </div>
                      ) : (
                        dashboard.allTestimonials.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
                          >
                            <div className="space-y-1">
                              <p className="text-xs font-semibold text-[#2563EB]">
                                {t.isPublished ? 'Published' : 'Hidden'}
                              </p>
                              <p className="text-sm text-slate-700">“{t.quote}”</p>
                              <p className="text-xs font-semibold text-[#0B1220]">
                                {t.authorName}{' '}
                                <span className="font-normal text-slate-500">
                                  {[t.authorRole, t.company].filter(Boolean).join(' · ')}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTestimonial(t);
                                  setTestForm({
                                    authorName: t.authorName,
                                    authorRole: t.authorRole,
                                    company: t.company,
                                    quote: t.quote,
                                    isPublished: t.isPublished,
                                  });
                                }}
                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                aria-label="Delete testimonial"
                                onClick={() => confirmDeleteTestimonial(t)}
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 8: SEO */}
                {activeTab === 'seo' && settingsDraft && (
                  <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-w-3xl">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-base font-bold text-[#0B1220]">
                        SEO &amp; Social Sharing Metadata
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleSaveSettingsKey('seo_metadata')}
                        className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                      >
                        Save SEO Metadata
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Page Title (&lt;title&gt;)
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.seo_metadata.title}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            seo_metadata: {
                              ...settingsDraft.seo_metadata,
                              title: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Meta Description
                      </label>
                      <textarea
                        rows={2}
                        value={settingsDraft.seo_metadata.description}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            seo_metadata: {
                              ...settingsDraft.seo_metadata,
                              description: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        SEO Keywords
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.seo_metadata.keywords}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            seo_metadata: {
                              ...settingsDraft.seo_metadata,
                              keywords: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Open Graph Title (Social Sharing)
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.seo_metadata.ogTitle}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            seo_metadata: {
                              ...settingsDraft.seo_metadata,
                              ogTitle: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Open Graph Description (Social Sharing)
                      </label>
                      <textarea
                        rows={2}
                        value={settingsDraft.seo_metadata.ogDescription}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            seo_metadata: {
                              ...settingsDraft.seo_metadata,
                              ogDescription: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </main>
      </div>

      <ConfirmDialog
        open={Boolean(confirmState?.open)}
        title={confirmState?.title || 'Confirm Action'}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || 'Delete'}
        loading={confirmLoading}
        onCancel={() => setConfirmState(null)}
        onConfirm={executeConfirm}
      />
    </div>
  );
}
