export type RoleFamily = 'Build' | 'Sell' | 'Care';

export interface Requisition {
  reqId: string;
  roleFamily: RoleFamily;
  title: string;
  city: string;
  state: string;
  postedDate: string;
  jobId: string;
  category: string;
  company: 'Lennar';
  jdSummary: string;
  responsibilities: string[];
  requirements: string[];
  mustHaves: string[];
  niceToHaves: string[];
  licensesRequired: string[];
  shiftRequirements: string[];
  commutePolicy: { mode: 'miles' | 'minutes'; max: number };
  salaryRange?: { min: number; max: number };
  market?: string;
}

export interface Assessment {
  provider: 'Paradox';
  date: string;
  overallPercentile: number; // 0..1
  subscales: Record<string, number>; // 0..1
}

export interface PreScreen {
  age18: boolean | null;
  usWorkAuth: boolean | null;
  needSponsorship: boolean | null;
  availableStart?: string | null;    // ISO date
  willingRelocate: boolean | null;
  expectedComp?: number | null;      // annual integer
  relativesAtLennar: boolean | null;
  updatedAt?: string;
  updatedBy?: 'Recruiter';
}

export interface Candidate {
  candId: string;
  name: string;
  email: string;
  phone?: string;
  location: {
    city: string;
    state: string;
    milesToWorksite?: number;
    minutesToWorksite?: number;
    relocation?: boolean;
  };
  workAuth: string;
  earliestStart?: string;
  licenses: string[];
  availability: string[];
  // JSON packs may provide null when not specified; accept null to match the data.
  desiredComp?: number | null;
  resumeText: string;
  /** NEW: optional resume file URL (data URL or blob) */
  resumeUrl?: string;
  resumeFileName?: string;
  parsedSkills: string[];
  roleAlignment: RoleFamily[];
  experienceYearsRelevant: number;
  lastRelevantMonthsAgo: number;
  assessment: Assessment;
  /** NEW: is this candidate a silver medalist from a historical req? */
  isSilverMedalist?: boolean;
  silverSourceReqId?: string;
  silverTags?: string[]; // e.g., ['Runner-up','Great culture add']
  applicationTimestamp?: string; // for tie-breaking
  /** NEW: Pre-screen questions (Recruiter-only) */
  preScreen?: PreScreen;
}

export interface ScoreFeatures {
  SKILLS: number;
  ASSESS: number;
  EXP: number;
  RECENCY: number;
  DIST: number;
  AVAIL: number;
  BONUS: number;
}

export interface ScoreRecord {
  candId: string;
  reqId: string;
  total: number; // 0..100
  features: ScoreFeatures;
  confidence: 'High' | 'Medium' | 'Low';
  contributions: string[]; // human-readable explainer bullets
  modelVersion: string;
  calculatedAt: string;
  mustHaveCoverage: number; // 0..1 (for tie-break)
  roleBlendAssess: number; // 0..1 (for tie-break)
}

export type DeclineReasonCode =
  | 'MISSING_LICENSE'
  | 'MISSING_MUST_HAVE'
  | 'MISSING_SHIFT'
  | 'EXP_YEARS_INSUFFICIENT'
  | 'ASSESS_BELOW_THRESHOLD'
  | 'WORK_AUTH_MISMATCH'
  | 'LOCATION_COMMUTE'
  | 'SCHEDULE_MISMATCH'
  | 'COMP_RANGE'
  | 'START_DATE'
  | 'WITHDREW'
  | 'DUPLICATE'
  | 'REQ_CHANGED'
  | 'OTHER_JOB_RELATED';

export interface Decision {
  slateId: string;
  candId: string;
  actor: 'Recruiter' | 'HiringManager';
  action: 'INTERVIEW' | 'DECLINE';
  reasons?: DeclineReasonCode[];
  note?: string;
  decidedAt: string;
}

export interface SlateSnapshot {
  slateId: string;
  reqId: string;
  generatedBy: 'send' | 'view';
  generatedAt: string;
  ttlDays: number;
  candidateIdsRanked: string[];
  top3Ids: string[];
  modelVersion: string;
}

/** NEW: scheduling link + candidate responses */
export interface ScheduleLink {
  id: string;
  token: string; // used in URL /schedule/:token
  reqId: string;
  candId: string;
  hmName: string;
  durationMin: number;
  createdAt: string;
  status: 'OPEN' | 'SUBMITTED' | 'EXPIRED';
  /** optional predefined HM windows; for v0 may be empty */
  hmWindows?: { startISO: string; endISO: string }[];
  /** candidate's submitted preferred slots */
  responses?: { startISO: string; endISO: string; note?: string }[];
}

export interface Note {
  candId: string;
  author: 'Recruiter';
  text: string;
  flags: string[];
  createdAt: string;
}

export interface EmailLog {
  /* deprecated for v0; keep type but not used */
  id: string;
  to: string;
  subject: string;
  body: string;
  createdAt: string;
  meta?: Record<string, string>;
}

export interface FilterResult {
  status: 'allowed' | 'flagged' | 'blocked';
  flags: string[];
  suggestions: string[];
  redacted?: string;
}

export type UserRole = 'Recruiter' | 'HiringManager';