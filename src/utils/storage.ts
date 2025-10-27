import { Candidate, SlateSnapshot, Decision, Note, ScheduleLink, Requisition } from '../types';
import { generateCandidatesForReq } from '../data/candidates.generate';
import { generateSilverMedalists } from '../data/silver.seed';
import { requisitions } from '../data/requisitions';
import lennarCandidatesData from '../data/lennar_candidates.json';
import lennarSilverMedalistsData from '../data/lennar_silver_medalists.json';

const STORAGE_KEYS = {
  CANDIDATES: 'lennar_candidates',
  SILVER_POOL: 'lennar_silver_pool',
  SNAPSHOTS: 'lennar_snapshots',
  DECISIONS: 'lennar_decisions',
  NOTES: 'lennar_notes',
  SCHEDULE_LINKS: 'lennar_schedule_links',
  USER_ROLE: 'lennar_user_role',
  INITIALIZED: 'lennar_initialized',
  MIN_CANDIDATES: 'lennar_min_candidates',
  MAX_CANDIDATES: 'lennar_max_candidates'
};

// Backfill PreScreen defaults
function backfillPreScreen(candidate: Candidate): Candidate {
  if (!candidate.preScreen) {
    // Simple hash from candidate ID for deterministic but varied data
    const hash = candidate.candId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

    // Generate realistic fake answers
    const hasRelatives = hash % 10 < 2; // 20% have relatives at Lennar
    const needsSponsorship = !/yes/i.test(candidate.workAuth ?? '') && hash % 5 < 2; // 40% of non-authorized need sponsorship

    candidate.preScreen = {
      age18: true,
      usWorkAuth: /yes/i.test(candidate.workAuth ?? ''),
      needSponsorship: needsSponsorship,
      availableStart: candidate.earliestStart ?? new Date(Date.now() + (hash % 60) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      willingRelocate: candidate.location?.relocation ?? (hash % 3 === 0), // 33% willing to relocate
      expectedComp: candidate.desiredComp ?? (50000 + (hash % 100) * 1000), // Range: $50k-$150k
      relativesAtLennar: hasRelatives,
      updatedAt: new Date(Date.now() - (hash % 30) * 24 * 60 * 60 * 1000).toISOString(),
      updatedBy: 'Recruiter'
    };
  }
  return candidate;
}

// Initialize data on first load
export function initializeData(forceReset = false): void {
  const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);

  if (!initialized || forceReset) {
    // Clear all data
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });

    // Use imported JSON data instead of generating
    // Cast via unknown, then normalize each candidate to tolerate desiredComp: null
    const byReqRaw = lennarCandidatesData as unknown as Record<string, any[]>;
    let allCandidates: Record<string, Candidate[]> = Object.fromEntries(
      Object.entries(byReqRaw).map(([k, arr]) => [
        k,
        arr.map((c: any) => ({ ...c, desiredComp: c?.desiredComp ?? null })) as Candidate[]
      ])
    );

    // Backfill PreScreen data for all candidates
    Object.keys(allCandidates).forEach(reqId => {
      allCandidates[reqId] = allCandidates[reqId].map(backfillPreScreen);
    });

    // Use imported silver medalists instead of generating
    const silverRaw = lennarSilverMedalistsData as unknown as any[];
    let silverPool: Candidate[] = silverRaw.map(
      (c: any) => ({ ...c, desiredComp: c?.desiredComp ?? null })
    ) as Candidate[];
    silverPool = silverPool.map(backfillPreScreen);

    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(allCandidates));
    localStorage.setItem(STORAGE_KEYS.SILVER_POOL, JSON.stringify(silverPool));
    localStorage.setItem(STORAGE_KEYS.SNAPSHOTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SCHEDULE_LINKS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.USER_ROLE, JSON.stringify('Recruiter'));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }
}

// Candidates
export function getCandidatesForReq(reqId: string): Candidate[] {
  const data = localStorage.getItem(STORAGE_KEYS.CANDIDATES);
  if (!data) return [];

  const allCandidates = JSON.parse(data) as Record<string, Candidate[]>;
  return allCandidates[reqId] || [];
}

export function saveCandidatesForReq(reqId: string, candidates: Candidate[]): void {
  const data = localStorage.getItem(STORAGE_KEYS.CANDIDATES);
  const allCandidates = data ? JSON.parse(data) : {};

  allCandidates[reqId] = candidates;
  localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(allCandidates));
}

export function getAllCandidates(): Record<string, Candidate[]> {
  const data = localStorage.getItem(STORAGE_KEYS.CANDIDATES);
  return data ? JSON.parse(data) : {};
}

// Silver Pool
export function getSilverPool(): Candidate[] {
  const data = localStorage.getItem(STORAGE_KEYS.SILVER_POOL);
  return data ? JSON.parse(data) : [];
}

export function saveSilverPool(pool: Candidate[]): void {
  localStorage.setItem(STORAGE_KEYS.SILVER_POOL, JSON.stringify(pool));
}

// Snapshots
export function getSnapshots(): SlateSnapshot[] {
  const data = localStorage.getItem(STORAGE_KEYS.SNAPSHOTS);
  return data ? JSON.parse(data) : [];
}

export function saveSnapshot(snapshot: SlateSnapshot): void {
  const snapshots = getSnapshots();
  snapshots.push(snapshot);
  localStorage.setItem(STORAGE_KEYS.SNAPSHOTS, JSON.stringify(snapshots));
}

export function getSnapshotForReq(reqId: string): SlateSnapshot | null {
  const snapshots = getSnapshots();
  // Get the most recent valid snapshot
  const now = new Date();
  const validSnapshots = snapshots.filter(s => {
    if (s.reqId !== reqId) return false;
    const createdAt = new Date(s.generatedAt);
    const expiryDate = new Date(createdAt);
    expiryDate.setDate(expiryDate.getDate() + s.ttlDays);
    return expiryDate > now;
  });

  // Return most recent
  return validSnapshots.sort((a, b) =>
    new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
  )[0] || null;
}

// Decisions
export function getDecisions(): Decision[] {
  const data = localStorage.getItem(STORAGE_KEYS.DECISIONS);
  return data ? JSON.parse(data) : [];
}

export function saveDecision(decision: Decision): void {
  const decisions = getDecisions();
  decisions.push(decision);
  localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify(decisions));
}

export function getDecisionsForSlate(slateId: string): Decision[] {
  const decisions = getDecisions();
  return decisions.filter(d => d.slateId === slateId);
}

// Notes
export function getNotes(): Note[] {
  const data = localStorage.getItem(STORAGE_KEYS.NOTES);
  return data ? JSON.parse(data) : [];
}

export function saveNote(note: Note): void {
  const notes = getNotes();
  notes.push(note);
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
}

export function getNotesForCandidate(candId: string): Note[] {
  const notes = getNotes();
  return notes.filter(n => n.candId === candId);
}

// Schedule Links
export function getScheduleLinks(): ScheduleLink[] {
  const data = localStorage.getItem(STORAGE_KEYS.SCHEDULE_LINKS);
  return data ? JSON.parse(data) : [];
}

export function saveScheduleLink(link: ScheduleLink): void {
  const links = getScheduleLinks();
  links.push(link);
  localStorage.setItem(STORAGE_KEYS.SCHEDULE_LINKS, JSON.stringify(links));
}

export function updateScheduleLink(updatedLink: ScheduleLink): void {
  const links = getScheduleLinks();
  const index = links.findIndex(l => l.id === updatedLink.id);
  if (index !== -1) {
    links[index] = updatedLink;
    localStorage.setItem(STORAGE_KEYS.SCHEDULE_LINKS, JSON.stringify(links));
  }
}

// User Role
export function getUserRole(): 'Recruiter' | 'HiringManager' {
  const data = localStorage.getItem(STORAGE_KEYS.USER_ROLE);
  return data ? JSON.parse(data) : 'Recruiter';
}

export function setUserRole(role: 'Recruiter' | 'HiringManager'): void {
  localStorage.setItem(STORAGE_KEYS.USER_ROLE, JSON.stringify(role));
}

// Settings
export function getMinCandidates(): number {
  const data = localStorage.getItem(STORAGE_KEYS.MIN_CANDIDATES);
  return data ? parseInt(data, 10) : 50;
}

export function setMinCandidates(value: number): void {
  localStorage.setItem(STORAGE_KEYS.MIN_CANDIDATES, value.toString());
}

export function getMaxCandidates(): number {
  const data = localStorage.getItem(STORAGE_KEYS.MAX_CANDIDATES);
  return data ? parseInt(data, 10) : 100;
}

export function setMaxCandidates(value: number): void {
  localStorage.setItem(STORAGE_KEYS.MAX_CANDIDATES, value.toString());
}

// Reset all data
export function resetAllData(): void {
  initializeData(true);
}