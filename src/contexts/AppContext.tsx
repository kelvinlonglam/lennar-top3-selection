import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Candidate, SlateSnapshot, Decision, Note, ScheduleLink, Requisition, UserRole
} from '../types';
import {
  initializeData, getCandidatesForReq, saveCandidatesForReq,
  getSilverPool, saveSilverPool, getSnapshots, saveSnapshot,
  getSnapshotForReq, getDecisions, saveDecision, getDecisionsForSlate,
  getNotes, saveNote, getNotesForCandidate, getScheduleLinks,
  saveScheduleLink, updateScheduleLink, getUserRole, setUserRole,
  getMinCandidates, setMinCandidates, getMaxCandidates, setMaxCandidates,
  resetAllData, getAllCandidates
} from '../utils/storage';
import { requisitions } from '../data/requisitions';

interface AppContextType {
  // User role
  userRole: UserRole;
  switchRole: (role: UserRole) => void;

  // Requisitions
  requisitions: Requisition[];
  getRequisition: (reqId: string) => Requisition | undefined;

  // Candidates
  getCandidates: (reqId: string) => Candidate[];
  updateCandidates: (reqId: string, candidates: Candidate[]) => void;
  allCandidates: Record<string, Candidate[]>;

  // Silver pool
  silverPool: Candidate[];
  updateSilverPool: (pool: Candidate[]) => void;

  // Snapshots
  snapshots: SlateSnapshot[];
  createSnapshot: (snapshot: SlateSnapshot) => void;
  getCurrentSnapshot: (reqId: string) => SlateSnapshot | null;

  // Decisions
  decisions: Decision[];
  addDecision: (decision: Decision) => void;
  getSlateDecisions: (slateId: string) => Decision[];

  // Notes
  notes: Note[];
  addNote: (note: Note) => void;
  getCandidateNotes: (candId: string) => Note[];

  // Schedule links
  scheduleLinks: ScheduleLink[];
  addScheduleLink: (link: ScheduleLink) => void;
  updateScheduleLinkStatus: (link: ScheduleLink) => void;

  // Settings
  minCandidates: number;
  maxCandidates: number;
  updateMinCandidates: (value: number) => void;
  updateMaxCandidates: (value: number) => void;
  resetData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [userRole, setUserRoleState] = useState<UserRole>('Recruiter');
  const [allCandidates, setAllCandidates] = useState<Record<string, Candidate[]>>({});
  const [silverPool, setSilverPool] = useState<Candidate[]>([]);
  const [snapshots, setSnapshots] = useState<SlateSnapshot[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [scheduleLinks, setScheduleLinks] = useState<ScheduleLink[]>([]);
  const [minCandidates, setMinCandidatesState] = useState(50);
  const [maxCandidates, setMaxCandidatesState] = useState(100);

  // Initialize data on mount
  useEffect(() => {
    initializeData();
    loadAllData();
  }, []);

  const loadAllData = () => {
    setUserRoleState(getUserRole());
    setAllCandidates(getAllCandidates());
    setSilverPool(getSilverPool());
    setSnapshots(getSnapshots());
    setDecisions(getDecisions());
    setNotes(getNotes());
    setScheduleLinks(getScheduleLinks());
    setMinCandidatesState(getMinCandidates());
    setMaxCandidatesState(getMaxCandidates());
  };

  const switchRole = (role: UserRole) => {
    setUserRole(role);
    setUserRoleState(role);
  };

  const getRequisition = (reqId: string) => {
    return requisitions.find(r => r.reqId === reqId);
  };

  const getCandidates = (reqId: string) => {
    return allCandidates[reqId] || [];
  };

  const updateCandidates = (reqId: string, candidates: Candidate[]) => {
    saveCandidatesForReq(reqId, candidates);
    setAllCandidates(prev => ({ ...prev, [reqId]: candidates }));
  };

  const updateSilverPool = (pool: Candidate[]) => {
    saveSilverPool(pool);
    setSilverPool(pool);
  };

  const createSnapshot = (snapshot: SlateSnapshot) => {
    saveSnapshot(snapshot);
    setSnapshots(prev => [...prev, snapshot]);
  };

  const getCurrentSnapshot = (reqId: string) => {
    return getSnapshotForReq(reqId);
  };

  const addDecision = (decision: Decision) => {
    saveDecision(decision);
    setDecisions(prev => [...prev, decision]);
  };

  const getSlateDecisions = (slateId: string) => {
    return getDecisionsForSlate(slateId);
  };

  const addNote = (note: Note) => {
    saveNote(note);
    setNotes(prev => [...prev, note]);
  };

  const getCandidateNotes = (candId: string) => {
    return getNotesForCandidate(candId);
  };

  const addScheduleLink = (link: ScheduleLink) => {
    saveScheduleLink(link);
    setScheduleLinks(prev => [...prev, link]);
  };

  const updateScheduleLinkStatus = (link: ScheduleLink) => {
    updateScheduleLink(link);
    setScheduleLinks(prev => prev.map(l => l.id === link.id ? link : l));
  };

  const updateMinCandidates = (value: number) => {
    setMinCandidates(value);
    setMinCandidatesState(value);
  };

  const updateMaxCandidates = (value: number) => {
    setMaxCandidates(value);
    setMaxCandidatesState(value);
  };

  const resetData = () => {
    resetAllData();
    loadAllData();
  };

  const value: AppContextType = {
    userRole,
    switchRole,
    requisitions,
    getRequisition,
    getCandidates,
    updateCandidates,
    allCandidates,
    silverPool,
    updateSilverPool,
    snapshots,
    createSnapshot,
    getCurrentSnapshot,
    decisions,
    addDecision,
    getSlateDecisions,
    notes,
    addNote,
    getCandidateNotes,
    scheduleLinks,
    addScheduleLink,
    updateScheduleLinkStatus,
    minCandidates,
    maxCandidates,
    updateMinCandidates,
    updateMaxCandidates,
    resetData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}