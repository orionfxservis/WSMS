import { SiteContent } from '../types/siteContent';

export const SITE_CONTENT_STORAGE_KEY = 'wsms_site_content_v1';
export const SITE_CONTENT_EVENT = 'wsms-site-content-updated';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  theme: {
    headerBg: '#007bdb',
    brandColor: '#0077cc',
    accentGreen: '#70e0a1',
    pageBg: '#f7f9fb',
  },
  sectionVisibility: {
    newsTicker: true,
    hero: true,
    features: true,
    fieldHubCallout: true,
    demo: true,
    about: true,
    contact: true,
    footer: true,
  },
  navbar: {
    brandName: 'WSMS',
    brandTag: 'Portal',
    brandSubtitle: 'Water Supply Management System',
    ctaLabel: 'Get Started',
    links: {
      overview: 'Overview',
      fieldHub: 'Field Hub',
      features: 'Features',
      demo: 'Live Demo',
      about: 'About',
      contact: 'Contact',
    },
  },
  newsTicker: {
    items: [
      {
        title: 'Sindh CS reviews Nehr-e-Khayyam project',
        link: 'https://www.nation.com.pk/20-Oct-2026/sindh-cs-reviews-nehr-e-khayyam-project',
      },
      {
        title: 'Karachi temperature expected to remain above normal in November: Met Office',
        link: 'https://www.geo.tv/latest/687256-karachi-temperature-expected-to-remain-above-normal-in-november-met-office',
      },
      {
        title: 'Karachi mayor vows uninterrupted development, announces new road link to ease traffic in Natha Khan',
        link: 'https://www.nation.com.pk/20-Oct-2026/karachi-mayor-vows-uninterrupted-development-announces-new-road-link-ease-traffic-natha-khan',
      },
      {
        title: 'Major diesel theft plot foiled, stolen diesel worth lacs recovered',
        link: 'https://www.nation.com.pk/20-Oct-2026/major-diesel-theft-plot-foiled-stolen-diesel-worth-lacs-recovered',
      },
      {
        title: 'Sindh raises age limit for CCE exams to 33 years',
        link: 'https://www.geo.tv/latest/687435-sindh-raises-age-limit-for-competitive-exams-to-33-years',
      },
      {
        title: 'IBA Karachi, AKU, Habib University join hands to advance AI-driven teaching, learning',
        link: 'https://www.geo.tv/latest/687339-iba-karachi-aku-habib-university-join-hands-to-advance-ai-driven-teaching-learning',
      },
      {
        title: 'Karachi Water Board (KW&SB): Dhabeji pumping station operating normally across all 6 feeders',
      },
    ],
  },
  hero: {
    statusPill: 'Next-Gen WSMS v3.2 · Real-Time Sindh Fleet Telemetry',
    headlineTop: 'Mineral Water Supply',
    headlineHighlight: 'Management Software in Pakistan',
    subheadline:
      'Complete Business Management Software for Water Suppliers, Distributors & 19-Litre Canes Delivery Businesses',
    description:
      'Manage your Mineral Water Supply Business with WSMS, a practical business management solution developed by Orion Fx for Suppliers & Distributors across Pakistan. Organize Customer Accounts, Daily Water Canes Filling Records, Delivery Operations, Reusable 19-litre Canes Inventory, Invoices, Payments & Business Expenses from one centralized platform. Improve Daily Record-Keeping, Monitor Operational Costs & Manage your Water Distribution Business more efficiently.',
    highlightTagline: 'Manage Your Water Business Smarter with WSMS',
    bullets: [
      'Real-Time Can Tracking',
      'Cloud-Based Station Ledger',
      'Driver Mobile Dispatch',
    ],
    primaryCtaLabel: 'Labour & Supplier Mobile Hub',
    secondaryCtaLabel: 'Explore All Features',
    metrics: [
      { value: '8,500+', label: 'Cans Circulating', highlight: false },
      { value: '99.8%', label: 'Delivery Accuracy', highlight: true },
      { value: 'Zero', label: 'Can Deposit Loss', highlight: false },
    ],
    authCardTitle: 'Welcome Back',
    authCardSubtitle: 'Sign in to access your water operations dashboard',
    authCardFooterNote: '256-bit SSL Encrypted · Sindh Water Distribution Compliant',
  },
  featuresSection: {
    badge: 'Complete Water Supply Business Management Features',
    heading: 'Essential Tools to Manage Your Mineral Water Supply Business',
    description:
      'Manage your Mineral Water distribution business with WSMS, a Water Supply Management System designed for Suppliers and Distributors across Pakistan. Organize Customer Accounts, Daily Water Canes Filling Records, Delivery Schedules, Reusable 19-litre Canes Inventory, Invoices, Supplier Payments & Operating Expenses in one convenient platform. Improve Record-Keeping, Monitor Business Costs & simplify your daily water supply operations.',
    items: [
      {
        id: 'customer-management',
        title: 'Customer Management',
        subtitle: 'Complete Relationship & Can Ledger',
        description:
          'Track customer profiles, delivery addresses, security deposits, payment histories, and outstanding can balances all in one synchronized record.',
        iconKey: 'users',
        badge: 'Core CRM',
        benefits: [
          'Automated can balance calculation per customer',
          'Deposit tracking for 19L polycarbonate bottles',
          'SMS/WhatsApp delivery notification receipts',
        ],
        previewTitle: 'Customer Ledger Preview',
        previewStatLabel: 'Active Accounts',
        previewStatValue: '1,240',
        previewDetail: 'Instant lookup by phone number, building name, or route serial.',
      },
      {
        id: 'delivery-tracking',
        title: 'Delivery Tracking',
        subtitle: 'Real-Time Dispatch & Route Optimization',
        description:
          'Schedule, assign, and track daily water can dispatches. Drivers update order completions live from their mobile devices with GPS timestamps.',
        iconKey: 'truck',
        badge: 'Live GPS',
        benefits: [
          'Dynamic route sequencing to save fuel',
          'Live status updates: Pending, In-Transit, Delivered',
          'Instant digital proof-of-delivery signature/notes',
        ],
        previewTitle: 'Fleet Dispatch Stream',
        previewStatLabel: 'Trucks Active',
        previewStatValue: '18 Vans',
        previewDetail: 'Average delivery turnaround time reduced from 45m to 21m.',
      },
      {
        id: 'inventory-management',
        title: 'Inventory Management',
        subtitle: '19L Reusable Cans & Consumables Ledger',
        description:
          'Never lose a bottle again. Track filled cans, empty returns, wash-cycle batches, seal caps, and dispensers with double-entry stock verification.',
        iconKey: 'boxes',
        badge: 'Real-Time Stock',
        benefits: [
          'Zero can shrinkage tracking across field and depot',
          'Automated low-stock alerts for bottle seals and caps',
          'Batch inspection logs for sanitation and sanitizing cycles',
        ],
        previewTitle: 'Can Circulation Monitor',
        previewStatLabel: 'Bottles Accounted',
        previewStatValue: '8,500 units',
        previewDetail: 'Discrepancy rate 0.02% across 3 Karachi regional depots.',
      },
      {
        id: 'expense-tracking',
        title: 'Expense Tracking',
        subtitle: 'Operational Cashflow & Cost Attribution',
        description:
          'Monitor fleet diesel expenses, RO membrane replacements, electricity tariffs, driver commissions, and routine vehicle maintenance in real time.',
        iconKey: 'dollar',
        badge: 'Finance',
        benefits: [
          'Categorized operational cost breakdown',
          'Per-litre cost calculation vs revenue yield',
          'Exportable monthly tax and audit spreadsheets',
        ],
        previewTitle: 'Unit Cost Analysis',
        previewStatLabel: 'Net Margin Yield',
        previewStatValue: '+34.8%',
        previewDetail: 'Automated fuel reconciliation based on route kilometer logs.',
      },
      {
        id: 'station-management',
        title: 'Station Management',
        subtitle: 'Multi-Plant Telemetry & Quality Assurance',
        description:
          'Oversee multiple filling bays and filtration stations. Monitor raw water storage levels, RO pressure, TDS minerals, and daily litre flow rates.',
        iconKey: 'building',
        badge: 'IoT & Telemetry',
        benefits: [
          'Real-time raw vs permeate tank level sensors',
          'Water safety logs for TDS, pH, and chlorine levels',
          'Operator shift logging and pump maintenance warnings',
        ],
        previewTitle: 'Filtration Telemetry',
        previewStatLabel: 'Daily Permeate Flow',
        previewStatValue: '62,000 L',
        previewDetail: 'Sindh Food Authority (SFA) compliant water purity standards.',
      },
      {
        id: 'reports-analytics',
        title: 'Reports & Analytics',
        subtitle: 'Data-Driven Business Growth',
        description:
          'Generate executive summaries, route efficiency heatmaps, customer retention rates, and one-click PDF invoices for bulk commercial clients.',
        iconKey: 'chart',
        badge: 'BI Intelligence',
        benefits: [
          '1-click GST & commercial tax invoice generation',
          'Customer churn predictor and inactive account alerts',
          'Interactive charts exportable to PDF, Excel, and CSV',
        ],
        previewTitle: 'Executive Analytics',
        previewStatLabel: 'Monthly Growth',
        previewStatValue: '+18.4%',
        previewDetail: 'Automated daily reconciliation summary sent via email.',
      },
    ],
  },
  fieldHubCallout: {
    badge: 'Mobile Version for Field Workers & Suppliers',
    heading: 'Real-Time Can Inventory & Field Dispatch Portal',
    description:
      'Log deliveries on the go, track customer bottle balances, monitor RO reservoir volume, and eliminate can shrinkage.',
    ctaLabel: 'Launch Field Hub',
  },
  demoSection: {
    badge: 'Interactive ROI & Supply Calculator',
    heading: 'Calculate ROI & See How WSMS Eliminates Can Loss',
    description:
      'Water suppliers in Sindh lose up to 15% of their reusable polycarbonate bottles annually due to manual ledger errors. WSMS completely automates can tracking.',
    defaultDailyDemand: 350,
    defaultPricePKR: 200,
    defaultReturnRate: 96,
    bottleReplacementCostPKR: 850,
    steps: [
      {
        stepNumber: 1,
        title: 'Filling & Barcode Seal',
        description:
          'Bottles are filled from the RO permeate line, sanitized, capped, and assigned to the morning truck manifest in under 5 minutes.',
      },
      {
        stepNumber: 2,
        title: 'Field Labour Handshake',
        description:
          'Drivers tap on their mobile phone to log delivery. Number of delivered cans and returned empty cans are balanced in real time.',
      },
      {
        stepNumber: 3,
        title: 'Automated Reconciliation',
        description:
          'End-of-day truck returns match the central depot stock with zero manual paper discrepancy or disputed customer can counts.',
      },
    ],
  },
  aboutSection: {
    badge: 'Developed by Orion Fx',
    heading: 'About WSMS – Water Supply Management Software in Pakistan',
    description:
      'WSMS (Water Supply Management System) is a Business Management Solution Developed by Orion Fx to help Mineral Water Suppliers & Distributors across Pakistan manage their daily operations more efficiently. From Customer Accounts & Water Canes Delivery Records to reusable 19-litre Canes Inventory, Filling Records, Invoicing, Payments & Expense tracking, WSMS brings essential business activities together in one organized system. Its practical approach helps Water Supply Businesses improve record accuracy, monitor costs & simplify routine operations.',
    missionTitle: 'Our Mission',
    missionText:
      'Our mission is to make Water Supply Business Management simpler and more efficient by providing practical digital tools for Pakistani Suppliers & Distributors. WSMS helps businesses organize customer relationships, track deliveries and reusable Water Canes, Maintain Financial Records & reduce losses caused by inaccurate can deposits or incomplete transaction records.',
    visionTitle: 'Our Vision',
    visionText:
      'Our vision is to support the digital growth of Pakistan’s Mineral Water Distribution industry by making effective Business Management Software accessible to Suppliers & Distributors of different sizes. Through continuous improvement, user-friendly features & reliable operational tools, WSMS aims to help Water Supply Businesses improve accountability, manage resources & deliver better customer service.',
    valuesHeading: 'Principles That Guide Every Line of Code',
    values: [
      {
        tag: 'Reliability',
        title: 'Field-Tested Uptime',
        description:
          '99.9% uptime architecture designed to work seamlessly even in areas with spotty mobile network connectivity.',
        tagColor: 'blue',
      },
      {
        tag: 'Integrity',
        title: 'Multi-Tenant Security',
        description:
          'Customer billing and supply ledgers are isolated and encrypted with bank-grade 256-bit SSL protocols.',
        tagColor: 'emerald',
      },
      {
        tag: 'Simplicity',
        title: 'Designed for Labour',
        description:
          'Zero training required. Big tap targets, straightforward numbers, and instant WhatsApp receipts for customers.',
        tagColor: 'indigo',
      },
      {
        tag: 'Compliance',
        title: 'Regulatory Standards',
        description:
          'Fully compliant with Sindh Food Authority water quality logs, TDS records, and local provincial tax regulations.',
        tagColor: 'amber',
      },
    ],
  },
  contactSection: {
    badge: 'Contact WSMS',
    heading: 'Contact WSMS',
    subheading: "Let's discuss your water supply business needs.",
    description:
      'Contact Orion Fx for product information, demonstrations, technical support, or subscription enquiries.',
    phone: '+92 (308) 213-5367',
    phoneHref: 'tel:+923082135367',
    phoneNote: 'Direct assistance for Pakistani mineral water plants & distributors',
    email: 'info@orionfx.net',
    emailNote: 'Responses typically within 2 business hours',
    address: 'Shahrah-e-Faisal, Karachi, Sindh, Pakistan',
    hours: 'Mon – Sat: 9:00 AM – 7:00 PM (PKT)',
    trustBanner:
      '100% Privacy & Enterprise Engineering: All enquiries are handled confidentially by certified Orion Fx deployment specialists.',
    formHeading: 'Send an Enquiry WSMS',
    formSubtitle: 'Please fill in your details below. Our technical team will review your requirements.',
    submitLabel: 'Send Enquiry',
    formDisclaimer: 'Form preview only — submission is not connected yet.',
  },
  footer: {
    brandName: 'WSMS',
    description:
      'Water Supply Management System — modern CRM and real-time inventory management for commercial drinking water distributors and filling plants across Pakistan.',
    contactSummary: 'info@orionfx.net · +92 (308) 213-5367',
    headquartersLine: 'Shahrah-e-Faisal, Karachi, Sindh, Pakistan',
    nodeStatusText: 'Sindh Regional Node Operational',
    accessibilityBadge: 'WCAG 2.1 AA Compliant',
    complianceBadge: 'Sindh SFA Standards Compliant',
    copyrightText: '© 2025 Water Supply Management System. All rights reserved.',
    superLinkLabel: 'Super Portal',
  },
};

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return (override !== undefined ? override : base) as T;
  }
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override)) {
    const baseVal = result[key];
    const overrideVal = override[key];
    if (Array.isArray(overrideVal)) {
      result[key] = overrideVal;
    } else if (isPlainObject(baseVal) && isPlainObject(overrideVal)) {
      result[key] = deepMerge(baseVal, overrideVal);
    } else if (overrideVal !== undefined) {
      result[key] = overrideVal;
    }
  }
  return result as T;
}

export function loadSiteContent(): SiteContent {
  try {
    const raw = localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const parsed = JSON.parse(raw);
    return deepMerge(DEFAULT_SITE_CONTENT, parsed);
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export function saveSiteContent(content: SiteContent): void {
  try {
    localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(content));
    window.dispatchEvent(new CustomEvent(SITE_CONTENT_EVENT, { detail: content }));
  } catch (e) {
    console.error('Failed to save site content:', e);
  }
}

export function resetSiteContent(): SiteContent {
  try {
    localStorage.removeItem(SITE_CONTENT_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(SITE_CONTENT_EVENT, { detail: DEFAULT_SITE_CONTENT }));
  } catch (e) {
    console.error('Failed to reset site content:', e);
  }
  return DEFAULT_SITE_CONTENT;
}
