import type { PaperSize, ThemeId } from './print';

export interface ExperienceItem {
  id: string;
  dateRange: string;
  companyLocation: string;
  roleTitle: string;
  description: string;
}

export interface EducationItem {
  id: string;
  dateRange: string;
  degree: string;
  institution: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  companyRole: string;
  phone: string;
  email: string;
}

export interface ResumeFormState extends Record<string, unknown> {
  fullName: string;
  jobTitle: string;
  summary: string;
  showAvatar: boolean;
  avatarPhotoDataUrl: string | null;
  phone: string;
  email: string;
  address: string;
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skills: string[];
  languages: string[];
  showReferences: boolean;
  references: ReferenceItem[];
  paperSize: PaperSize;
  themeId: ThemeId;
}

export const RESUME_LIMITS = {
  fullName: 56,
  jobTitle: 60,
  summary: 340,
  phone: 32,
  email: 56,
  address: 72,
  dateRange: 28,
  companyLocation: 80,
  roleTitle: 64,
  description: 460,
  degree: 72,
  institution: 64,
  skill: 36,
  language: 32,
  referenceName: 48,
  referenceRole: 64,
  maxExperiences: 5,
  maxEducations: 4,
  maxSkills: 10,
  maxLanguages: 6,
  maxReferences: 4,
} as const;

export const DEFAULT_RESUME_STATE: ResumeFormState = {
  fullName: 'Hannah Morgan',
  jobTitle: 'Marketing Manager',
  summary:
    'Data-driven marketing leader with 7+ years of experience scaling multi-channel acquisition, brand positioning, and product launch campaigns for B2B and consumer brands. Focused on turning customer research into measurable pipeline growth and cohesive creative systems.',
  showAvatar: true,
  avatarPhotoDataUrl: null,
  phone: '(415) 555-0194',
  email: 'hello@hannahmorgan.com',
  address: '742 Oakridge Ave., Austin, TX',
  experiences: [
    {
      id: 'exp-1',
      dateRange: '2022 - 2026',
      companyLocation: 'Northstar Commerce Group  |  Austin, TX',
      roleTitle: 'Marketing Manager',
      description:
        'Lead a five-person brand and demand team overseeing paid acquisition, lifecycle email, and quarterly product launches. Increased qualified inbound pipeline by 42% year-over-year while reducing customer acquisition cost by 19% through channel attribution and landing page optimization.',
    },
    {
      id: 'exp-2',
      dateRange: '2020 - 2022',
      companyLocation: 'Crestview Digital Media  |  Austin, TX',
      roleTitle: 'Growth Marketing Specialist',
      description:
        'Managed full-funnel search, social, and partner campaigns across twelve mid-market client accounts. Partnered closely with design and analytics teams to standardize reporting dashboards, test creative messaging, and lift trial-to-paid conversion rates across core SaaS verticals.',
    },
    {
      id: 'exp-3',
      dateRange: '2018 - 2020',
      companyLocation: 'Harborline Retail Co.  |  Dallas, TX',
      roleTitle: 'Inside Sales & Marketing Coordinator',
      description:
        'Coordinated seasonal promotional calendars, sales enablement collateral, and regional trade event sponsorships. Built segmented CRM nurture sequences that reactivated dormant prospects and contributed $680K in attributed renewal and expansion revenue.',
    },
  ],
  educations: [
    {
      id: 'edu-1',
      dateRange: '2016 - 2018',
      degree: 'M.S. in Marketing Analytics',
      institution: 'University of Texas at Austin',
    },
    {
      id: 'edu-2',
      dateRange: '2012 - 2016',
      degree: 'B.B.A. in Business Management',
      institution: 'Texas State University',
    },
  ],
  skills: [
    'Brand Strategy',
    'Campaign Analytics',
    'Lifecycle Marketing',
    'Content Systems',
    'Paid Acquisition',
    'Team Leadership',
  ],
  languages: ['English', 'Spanish'],
  showReferences: true,
  references: [
    {
      id: 'ref-1',
      name: 'David Chen',
      companyRole: 'Northstar Commerce / VP of Growth',
      phone: '(415) 555-0148',
      email: 'd.chen@northstarcommerce.com',
    },
    {
      id: 'ref-2',
      name: 'Rachel Brooks',
      companyRole: 'Crestview Digital / Account Director',
      phone: '(512) 555-0182',
      email: 'r.brooks@crestviewmedia.com',
    },
  ],
  paperSize: 'letter',
  themeId: 'ink-saver',
};

export function createItemId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function extractInitials(fullName: string): string {
  const tokens = fullName
    .trim()
    .split(/\s+/)
    .filter((token) => /[a-zA-Z0-9]/.test(token));
  if (tokens.length === 0) {
    return 'HM';
  }
  if (tokens.length === 1) {
    return tokens[0].slice(0, 2).toUpperCase();
  }
  return `${tokens[0][0] ?? ''}${tokens[tokens.length - 1][0] ?? ''}`.toUpperCase();
}
