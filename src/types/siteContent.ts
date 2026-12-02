export type FeatureIconKey = 'users' | 'truck' | 'boxes' | 'dollar' | 'building' | 'chart';

export interface FeatureCardItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  iconKey: FeatureIconKey;
  benefits: string[];
  previewTitle: string;
  previewStatLabel: string;
  previewStatValue: string;
  previewDetail: string;
}

export interface HeroMetricItem {
  value: string;
  label: string;
  highlight?: boolean;
}

export interface WorkflowStepItem {
  stepNumber: number;
  title: string;
  description: string;
}

export interface AboutValueItem {
  tag: string;
  title: string;
  description: string;
  tagColor: 'blue' | 'emerald' | 'indigo' | 'amber';
}

export interface TickerNewsItem {
  title: string;
  link?: string;
}

export interface SiteContent {
  theme: {
    headerBg: string;
    brandColor: string;
    accentGreen: string;
    pageBg: string;
  };
  sectionVisibility: {
    newsTicker: boolean;
    hero: boolean;
    features: boolean;
    fieldHubCallout: boolean;
    demo: boolean;
    about: boolean;
    contact: boolean;
    footer: boolean;
  };
  navbar: {
    brandName: string;
    brandTag: string;
    brandSubtitle: string;
    ctaLabel: string;
    links: {
      overview: string;
      fieldHub: string;
      features: string;
      demo: string;
      about: string;
      contact: string;
    };
  };
  newsTicker: {
    items: TickerNewsItem[];
  };
  hero: {
    statusPill: string;
    headlineTop: string;
    headlineHighlight: string;
    subheadline: string;
    description: string;
    highlightTagline: string;
    bullets: string[];
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    metrics: HeroMetricItem[];
    authCardTitle: string;
    authCardSubtitle: string;
    authCardFooterNote: string;
  };
  featuresSection: {
    badge: string;
    heading: string;
    description: string;
    items: FeatureCardItem[];
  };
  fieldHubCallout: {
    badge: string;
    heading: string;
    description: string;
    ctaLabel: string;
  };
  demoSection: {
    badge: string;
    heading: string;
    description: string;
    defaultDailyDemand: number;
    defaultPricePKR: number;
    defaultReturnRate: number;
    bottleReplacementCostPKR: number;
    steps: WorkflowStepItem[];
  };
  aboutSection: {
    badge: string;
    heading: string;
    description: string;
    missionTitle: string;
    missionText: string;
    visionTitle: string;
    visionText: string;
    valuesHeading: string;
    values: AboutValueItem[];
  };
  contactSection: {
    badge: string;
    heading: string;
    subheading: string;
    description: string;
    phone: string;
    phoneHref: string;
    phoneNote: string;
    email: string;
    emailNote: string;
    address: string;
    hours: string;
    trustBanner: string;
    formHeading: string;
    formSubtitle: string;
    submitLabel: string;
    formDisclaimer: string;
  };
  footer: {
    brandName: string;
    description: string;
    contactSummary: string;
    headquartersLine: string;
    nodeStatusText: string;
    accessibilityBadge: string;
    complianceBadge: string;
    copyrightText: string;
    superLinkLabel: string;
  };
}
