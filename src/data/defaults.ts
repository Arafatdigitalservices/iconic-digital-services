import type { SiteSettingsMap } from '../types/agency.ts';

export const DEFAULT_SERVICES = [
  {
    code: 'A',
    slug: 'website-design-development',
    title: 'Website Design & Development',
    categoryGroup: 'Web & E-Commerce',
    shortDescription:
      'Custom, fast-loading, mobile-responsive websites engineered for hospitality, healthcare, fitness, and growing enterprises.',
    fullDescription:
      'We design and engineer structured, conversion-focused websites tailored to each business model—combining clean architecture, responsive layouts, and search-ready semantics.',
    deliverables: [
      'Business websites',
      'Corporate websites',
      'Restaurant websites',
      'Hotel and resort websites',
      'Clinic websites',
      'Gym websites',
      'Portfolio websites',
    ],
    iconKey: 'globe',
    sortOrder: 1,
  },
  {
    code: 'B',
    slug: 'ecommerce-development',
    title: 'E-commerce Development',
    categoryGroup: 'Web & E-Commerce',
    shortDescription:
      'End-to-end digital storefronts built with intuitive product browsing, reliable cart flows, and streamlined order administration.',
    fullDescription:
      'Launch an online retail channel designed for effortless product discovery on mobile and desktop, backed by structured catalog control and order tracking.',
    deliverables: [
      'Online store',
      'Product catalog',
      'Shopping cart',
      'Order management',
      'Admin dashboard',
    ],
    iconKey: 'shopping-bag',
    sortOrder: 2,
  },
  {
    code: 'C',
    slug: 'ai-based-web-solutions',
    title: 'AI-Based Web Solutions',
    categoryGroup: 'AI Solutions',
    shortDescription:
      'Practical artificial intelligence integrated directly into web platforms to accelerate content, intake, and operational workflows.',
    fullDescription:
      'We bridge modern web software with dependable AI APIs so businesses can automate routine drafting, structure customer inquiries, and deliver smarter digital experiences.',
    deliverables: [
      'AI-powered websites',
      'AI integrations',
      'AI business workflows',
      'AI-assisted content solutions',
    ],
    iconKey: 'cpu',
    sortOrder: 3,
  },
  {
    code: 'D',
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    categoryGroup: 'Marketing & Ads',
    shortDescription:
      'Structured digital growth roadmaps designed to increase local visibility, build brand trust, and capture qualified customer demand.',
    fullDescription:
      'From positioning and channel planning to consistent social presence, we help SMEs and emerging brands turn online attention into measurable business inquiries.',
    deliverables: [
      'Social media marketing',
      'Marketing strategy',
      'Online business growth',
    ],
    iconKey: 'trending-up',
    sortOrder: 4,
  },
  {
    code: 'E',
    slug: 'google-ads',
    title: 'Google Ads',
    categoryGroup: 'Marketing & Ads',
    shortDescription:
      'Intent-driven search advertising campaigns structured to reach customers actively searching for your products and services.',
    fullDescription:
      'We plan keyword architecture, write clear search ad copy, configure conversion tracking, and monitor campaign performance to make every advertising budget count.',
    deliverables: [
      'Campaign planning',
      'Search advertising',
      'Campaign monitoring',
      'Performance optimization',
    ],
    iconKey: 'search',
    sortOrder: 5,
  },
  {
    code: 'F',
    slug: 'facebook-instagram-ads',
    title: 'Facebook & Instagram Ads',
    categoryGroup: 'Marketing & Ads',
    shortDescription:
      'Targeted Meta ad campaigns crafted with clear audience segmentation, visual creatives, and disciplined budget optimization.',
    fullDescription:
      'Reach local diners, resort travelers, retail shoppers, and service buyers across Facebook and Instagram with structured campaign funnels and ongoing refinement.',
    deliverables: [
      'Ad campaign setup',
      'Audience strategy',
      'Campaign optimization',
    ],
    iconKey: 'megaphone',
    sortOrder: 6,
  },
  {
    code: 'G',
    slug: 'graphic-design',
    title: 'Graphic Design',
    categoryGroup: 'Creative & Social',
    shortDescription:
      'Cohesive visual identity systems, social media graphics, and high-clarity promotional assets tailored to modern digital brands.',
    fullDescription:
      'Strong visual communication builds immediate credibility. We craft crisp brand identities, campaign banners, and social creative systems built for digital screens.',
    deliverables: [
      'Business branding',
      'Social media designs',
      'Promotional banners',
      'Marketing creatives',
    ],
    iconKey: 'pen-tool',
    sortOrder: 7,
  },
  {
    code: 'H',
    slug: 'ai-ugc-video-creation',
    title: 'AI UGC Video Creation',
    categoryGroup: 'Creative & Social',
    shortDescription:
      'Cost-effective, modern AI-generated promotional and product videos designed for rapid social ad testing and brand storytelling.',
    fullDescription:
      'Produce engaging vertical and landscape promotional video concepts without expensive studio overhead—tailored for social reels, ad hooks, and product highlights.',
    deliverables: [
      'AI-generated promotional videos',
      'Business advertisement videos',
      'Product promotion content',
    ],
    iconKey: 'video',
    sortOrder: 8,
  },
  {
    code: 'I',
    slug: 'social-media-management',
    title: 'Social Media Management',
    categoryGroup: 'Creative & Social',
    shortDescription:
      'Consistent content calendars, professional page administration, and audience-focused messaging across your key social platforms.',
    fullDescription:
      'Keep your business active and responsive online while you focus on daily operations. We plan, format, and coordinate consistent brand publishing.',
    deliverables: [
      'Content planning',
      'Page management',
      'Business content strategy',
    ],
    iconKey: 'calendar',
    sortOrder: 9,
  },
  {
    code: 'J',
    slug: 'ai-automation-solutions',
    title: 'AI Automation Solutions',
    categoryGroup: 'AI Solutions',
    shortDescription:
      'Automated operational pipelines and AI-assisted customer response workflows that reduce repetitive manual work.',
    fullDescription:
      'Connect forms, messaging touchpoints, and internal workflows with practical AI automation so teams respond faster and operate with greater consistency.',
    deliverables: [
      'Business workflow automation',
      'AI-assisted customer support solutions',
      'Productivity automation',
    ],
    iconKey: 'workflow',
    sortOrder: 10,
  },
].map((s) => ({
  ...s,
  imageUrl: '',
  pricing: '',
  isEnabled: true,
}));

export const DEFAULT_PROJECTS = [
  {
    title: 'Luna Kitchen & Bar Concept',
    category: 'Restaurant Website',
    description:
      'A responsive dining showcase featuring categorized digital menus, chef highlights, and an instant table reservation inquiry flow.',
    highlights: [
      'Mobile-first digital menu architecture',
      'Table reservation request workflow',
      'Local search & map integration layout',
    ],
    thumbnailUrl: '/src/assets/images/demo_restaurant_web_1795964315437.jpg',
    demoLink: '',
    isDemo: true,
    demoLabel: 'Demo Project',
    isPublished: true,
    previewNotes:
      'Demonstration concept built to show how restaurants and cafes can replace static PDF menus with fast, searchable web experiences and direct table bookings.',
    sortOrder: 1,
  },
  {
    title: 'Sylhet Tea Valley Eco-Resort Concept',
    category: 'Resort Website',
    description:
      'An editorial hospitality platform crafted for boutique resorts and hotels, showcasing suites, nature experiences, and room booking inquiries.',
    highlights: [
      'Room & suite showcase with seasonal rates',
      'Direct WhatsApp & booking inquiry routing',
      'High-resolution gallery optimization',
    ],
    thumbnailUrl: '/src/assets/images/demo_resort_web_1795964315630.jpg',
    demoLink: '',
    isDemo: true,
    demoLabel: 'Demo Project',
    isPublished: true,
    previewNotes:
      'Demonstration hospitality project tailored for resorts and boutique hotels in destinations like Sreemangal seeking direct guest bookings without third-party commission fees.',
    sortOrder: 2,
  },
  {
    title: 'CarePoint Medical Clinic Portal Concept',
    category: 'Clinic Website',
    description:
      'A clean, patient-friendly healthcare web platform presenting doctor directories, department guides, and online appointment scheduling.',
    highlights: [
      'Doctor profiles & specialty directory',
      'Structured patient appointment intake',
      'Accessible typography & clear clinic hours',
    ],
    thumbnailUrl: '/src/assets/images/demo_clinic_web_1795964317508.jpg',
    demoLink: '',
    isDemo: true,
    demoLabel: 'Demo Project',
    isPublished: true,
    previewNotes:
      'Demonstration clinic website designed to build immediate patient confidence and simplify consultation booking across mobile devices.',
    sortOrder: 3,
  },
  {
    title: 'Apex Athletics & Fitness Club Concept',
    category: 'Gym Website',
    description:
      'A structured fitness center web experience featuring membership plans, class schedules, trainer profiles, and trial pass sign-ups.',
    highlights: [
      'Transparent membership tier comparison',
      'Weekly group training timetable',
      'Free trial pass capture form',
    ],
    thumbnailUrl: '',
    demoLink: '',
    isDemo: true,
    demoLabel: 'Demo Project',
    isPublished: true,
    previewNotes:
      'Demonstration gym and wellness platform built with high-contrast athletic typography and clear membership conversion funnels.',
    sortOrder: 4,
  },
  {
    title: 'Aurora Curations Online Store Concept',
    category: 'E-commerce Website',
    description:
      'A streamlined e-commerce storefront with category filtering, real-time shopping cart state, checkout flow, and order management panel.',
    highlights: [
      'Filterable product catalog & variant selection',
      'Persistent cart & streamlined checkout',
      'Admin inventory and order status controls',
    ],
    thumbnailUrl: '/src/assets/images/demo_ecommerce_web_1795964316020.jpg',
    demoLink: '',
    isDemo: true,
    demoLabel: 'Demo Project',
    isPublished: true,
    previewNotes:
      'Demonstration retail storefront illustrating how small shops and independent brands can launch scalable online sales channels.',
    sortOrder: 5,
  },
  {
    title: 'Vanguard Advisory Corporate Platform Concept',
    category: 'Corporate Website',
    description:
      'An international B2B consulting and technology website designed around clear service positioning, workflow clarity, and lead capture.',
    highlights: [
      'Structured multi-service navigation',
      'Executive brand presentation & SEO schema',
      'Qualified consultation intake pipeline',
    ],
    thumbnailUrl: '/src/assets/images/demo_corporate_web_1795964316737.jpg',
    demoLink: '',
    isDemo: true,
    demoLabel: 'Demo Project',
    isPublished: true,
    previewNotes:
      'Demonstration corporate web presence engineered for professional service firms and B2B companies targeting domestic and global clients.',
    sortOrder: 6,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  hero_content: {
    eyebrow: 'Sreemangal, Bangladesh · Serving Local & International Clients',
    headline: 'Empowering Businesses Through Digital Innovation',
    subheadline:
      'Iconic Digital Services helps businesses grow through modern websites, AI-powered solutions, digital marketing and creative technology.',
    primaryCtaLabel: 'Start Your Project',
    secondaryCtaLabel: 'Explore Our Services',
  },
  about_content: {
    summary:
      'Iconic Digital Services is an emerging digital technology agency based in Sreemangal, Bangladesh. Our mission is to help businesses, entrepreneurs and small and medium enterprises build a stronger digital presence through modern websites, AI-based solutions, digital marketing and creative services.',
    extendedStory:
      'We aim to serve both local and international clients while creating opportunities for technology-based employment and skill development among young people.',
    mission:
      'To deliver reliable, modern websites, AI-assisted workflows, and performance-focused digital marketing that make professional technology accessible for SMEs, hospitality brands, clinics, and entrepreneurs.',
    vision:
      'To grow from a founder-led digital studio in Sreemangal into a respected international IT solutions partner—connecting Bangladeshi digital talent with businesses across Bangladesh, the USA, the UK, Europe, and worldwide.',
    coreValues: [
      {
        title: 'Honest Craftsmanship',
        description:
          'We represent our work transparently, ship clean code, and focus on measurable utility over empty hype.',
      },
      {
        title: 'Business-First Engineering',
        description:
          'Every layout, ad campaign, and AI integration is designed around real customer inquiries and operational clarity.',
      },
      {
        title: 'Accessible Innovation',
        description:
          'Modern web engineering and AI automation should be attainable for local restaurants, resorts, clinics, and growing SMEs.',
      },
      {
        title: 'Continuous Skill Growth',
        description:
          'We invest in practical digital mastery to create sustainable tech career pathways for young talent in our region.',
      },
    ],
    businessGoals: [
      'Help local SMEs in Sylhet and across Bangladesh transition to fast, mobile-ready digital storefronts.',
      'Build long-term remote partnerships with international clients in the USA, UK, and Europe.',
      'Develop structured AI-assisted web and automation workflows tailored to everyday business operations.',
      'Mentor and prepare young regional talent for future opportunities in software, design, and digital marketing.',
    ],
  },
  business_info: {
    businessName: 'Iconic Digital Services',
    founder: 'Arafat Hossain',
    businessType: 'Digital Services & IT Solutions Agency',
    location: 'Mohajerabad, Sreemangal, Moulvibazar, Sylhet, Bangladesh',
    businessModel: 'Home-based digital agency with local and international clients',
    targetMarkets: 'Bangladesh, USA, UK, Europe and worldwide',
    targetCustomers:
      'Restaurants, Hotels, Resorts, Clinics, Gyms, Shops, SMEs, Entrepreneurs and international businesses',
  },
  contact_info: {
    email: 'arafatahamed10sen@gmail.com',
    whatsapp: '+8801314821008',
    whatsappDisplay: '+880 1314-821008',
    location: 'Mohajerabad, Sreemangal, Moulvibazar, Sylhet, Bangladesh',
    responseNote: 'Direct founder consultation · Usually responds within 24 hours',
  },
  footer_content: {
    summary:
      'Digital Services & IT Solutions Agency founded by Arafat Hossain. Delivering modern websites, AI-powered solutions, and digital marketing from Sreemangal to clients worldwide.',
    copyrightName: 'Iconic Digital Services',
    tagline: 'Mohajerabad, Sreemangal, Moulvibazar, Sylhet, Bangladesh · Serving worldwide',
  },
  social_links: {
    facebook: 'https://facebook.com',
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    github: 'https://github.com',
    x: 'https://x.com',
  },
  seo_metadata: {
    title: 'Iconic Digital Services | Web, AI Solutions & Digital Marketing',
    description:
      'Iconic Digital Services is a digital technology agency in Sreemangal, Bangladesh building modern websites, AI-powered solutions, e-commerce, and digital marketing.',
    ogTitle: 'Iconic Digital Services | Empowering Businesses Through Digital Innovation',
    ogDescription:
      'Modern websites, AI-powered workflows, e-commerce, and digital marketing for businesses in Bangladesh and worldwide.',
    keywords:
      'Iconic Digital Services, Web Development Sreemangal, AI Web Solutions Bangladesh, Digital Marketing, E-commerce Development, Arafat Hossain',
  },
};

export const TARGET_INDUSTRIES = [
  {
    name: 'Restaurants',
    summary: 'Digital menus, table reservation flows, and local map visibility to attract dine-in and takeaway guests.',
    solutions: ['Mobile QR & web menus', 'Table booking inquiry forms', 'Local Facebook & Instagram promotions'],
  },
  {
    name: 'Hotels',
    summary: 'Direct room showcases, clear amenity guides, and inquiry funnels that reduce reliance on third-party portals.',
    solutions: ['Room availability & rate pages', 'Direct WhatsApp & email booking', 'Google Search visibility for travelers'],
  },
  {
    name: 'Resorts',
    summary: 'Atmospheric visual storytelling, retreat package pages, and effortless booking requests for regional & global tourists.',
    solutions: ['Visual property showcases', 'Package & seasonal offer pages', 'Promotional AI video & ad creatives'],
  },
  {
    name: 'Clinics',
    summary: 'Clear doctor schedules, department information, and simple online appointment intake for patients and families.',
    solutions: ['Doctor & specialty directories', 'Patient appointment request forms', 'Trust-focused accessible web design'],
  },
  {
    name: 'Gyms',
    summary: 'Membership plan comparisons, trainer spotlights, and trial-pass lead capture campaigns to grow monthly sign-ups.',
    solutions: ['Membership tier comparison', 'Class & trainer schedules', 'Targeted local Meta ad campaigns'],
  },
  {
    name: 'Online Shops',
    summary: 'Structured product catalogs, mobile checkout experiences, and organized order management dashboards.',
    solutions: ['Filterable e-commerce storefronts', 'Shopping cart & order tracking', 'Product promotion ad creatives'],
  },
  {
    name: 'Small Businesses',
    summary: 'Affordable, credible digital foundations that turn word-of-mouth referrals into consistent online inquiries.',
    solutions: ['Professional business websites', 'Google & Meta ad setup', 'AI-assisted customer response tools'],
  },
  {
    name: 'Professional Services',
    summary: 'Authoritative corporate web platforms, service clarity, and automated consultation scheduling for consultants and firms.',
    solutions: ['Corporate authority websites', 'Lead qualification forms', 'Workflow & productivity automation'],
  },
];

export const WORK_PROCESS_STEPS = [
  {
    step: '01',
    name: 'Discovery',
    description: "Understand the client's business and goals.",
  },
  {
    step: '02',
    name: 'Planning',
    description: 'Create a service and project strategy.',
  },
  {
    step: '03',
    name: 'Design',
    description: 'Develop professional layouts and visuals.',
  },
  {
    step: '04',
    name: 'Development',
    description: 'Build the website or digital solution.',
  },
  {
    step: '05',
    name: 'Testing',
    description: 'Test performance, responsiveness and functionality.',
  },
  {
    step: '06',
    name: 'Delivery',
    description: 'Deliver the final project and provide agreed support.',
  },
];

export const WHY_CHOOSE_POINTS = [
  {
    title: 'Modern Technology',
    description: 'Built with current React, TypeScript, cloud databases, and performance-focused web standards.',
  },
  {
    title: 'AI-Assisted Solutions',
    description: 'Practical AI integrations and workflow automation that save hours on repetitive tasks.',
  },
  {
    title: 'Affordable Services',
    description: 'Lean home-based agency structure delivering international quality without inflated studio overhead.',
  },
  {
    title: 'Professional Design',
    description: 'Clean typography, intentional spacing, and visual hierarchy designed to build instant trust.',
  },
  {
    title: 'Responsive Websites',
    description: 'Every layout adapts seamlessly across smartphones, tablets, laptops, and desktop displays.',
  },
  {
    title: 'International Client Support',
    description: 'Structured remote communication across time zones for clients in Bangladesh, USA, UK, and Europe.',
  },
  {
    title: 'Business-Focused Solutions',
    description: 'Every page, feature, and campaign is aligned with real customer inquiries and practical ROI.',
  },
  {
    title: 'Creative Marketing',
    description: 'Coordinated branding, Google & Meta advertising, social management, and AI promotional videos.',
  },
];

export const BUSINESS_IMPACT_POINTS = [
  {
    title: 'Developing Digital Skills Among Young People',
    description: 'Sharing practical knowledge in modern web development, UI design, and digital marketing with aspiring youth.',
  },
  {
    title: 'Creating Future Employment Opportunities',
    description: 'Building a structured startup foundation designed to grow into sustainable local technology roles.',
  },
  {
    title: 'Supporting Local SMEs',
    description: 'Helping neighborhood restaurants, clinics, resorts, and shops compete effectively in the digital economy.',
  },
  {
    title: 'Helping Businesses Establish Online Presence',
    description: 'Replacing fragmented social pages with credible, searchable, owned digital storefronts and websites.',
  },
  {
    title: 'Providing International Digital Services',
    description: 'Delivering remote web engineering, AI workflows, and marketing support to global businesses from Sreemangal.',
  },
  {
    title: "Contributing to Bangladesh's Digital Economy",
    description: 'Advancing digital readiness, exportable IT services, and modern business workflows from Moulvibazar, Sylhet.',
  },
];
