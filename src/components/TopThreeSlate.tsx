import React, { useState } from 'react';
import { Candidate, ScoreRecord, Requisition, Decision, SlateSnapshot } from '../types';
import { CandidateCard } from './CandidateCard';
import { CandidateDrawer } from './CandidateDrawer';
import { DeclineModal } from './DeclineModal';
import { ScheduleLinkModal } from './ScheduleLinkModal';
import { ScheduleLink, Note } from '../types';

interface TopThreeSlateProps {
  candidates: Candidate[];
  scores: ScoreRecord[];
  requisition: Requisition;
  snapshot: SlateSnapshot | null;
  decisions: Decision[];
  notes: Note[];
  userRole: 'Recruiter' | 'HiringManager';
  onInterview: (candidate: Candidate) => void;
  onDecline: (candidate: Candidate, reasons: any[], note?: string) => void;
  onSaveNote: (candId: string, note: string) => void;
  onRevealNext: () => void;
  onScheduleLinkCreated: (link: ScheduleLink) => void;
}

export function TopThreeSlate({
  candidates,
  scores,
  requisition,
  snapshot,
  decisions,
  notes,
  userRole,
  onInterview,
  onDecline,
  onSaveNote,
  onRevealNext,
  onScheduleLinkCreated
}: TopThreeSlateProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedScore, setSelectedScore] = useState<ScoreRecord | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [scheduleLinkModalOpen, setScheduleLinkModalOpen] = useState(false);
  const [candidateToDecline, setCandidateToDecline] = useState<Candidate | null>(null);
  const [candidateToInterview, setCandidateToInterview] = useState<Candidate | null>(null);

  // Get visible candidates (top 3 that haven't been declined)
  const getVisibleCandidates = () => {
    if (!snapshot) return [];

    const declinedIds = decisions
      .filter(d => d.slateId === snapshot.slateId && d.action === 'DECLINE')
      .map(d => d.candId);

    const visibleIds: string[] = [];
    for (const candId of snapshot.candidateIdsRanked) {
      if (!declinedIds.includes(candId)) {
        visibleIds.push(candId);
        if (visibleIds.length === 3) break;
      }
    }

    return visibleIds.map(id => candidates.find(c => c.candId === id)!).filter(Boolean);
  };

  const visibleCandidates = getVisibleCandidates();
  const needsReveal = snapshot && visibleCandidates.length < 3 &&
    snapshot.candidateIdsRanked.length > snapshot.top3Ids.length;

  const handleViewResume = (candidate: Candidate) => {
    const score = scores.find(s => s.candId === candidate.candId);
    setSelectedCandidate(candidate);
    setSelectedScore(score || null);
    setDrawerOpen(true);
  };

  const handleInterviewClick = (candidate: Candidate) => {
    setCandidateToInterview(candidate);
    setScheduleLinkModalOpen(true);
  };

  const handleScheduleLinkCreated = (link: ScheduleLink) => {
    onScheduleLinkCreated(link);
    if (candidateToInterview) {
      onInterview(candidateToInterview);
    }
  };

  const handleDeclineClick = (candidate: Candidate) => {
    setCandidateToDecline(candidate);
    setDeclineModalOpen(true);
  };

  const handleDeclineConfirm = (reasons: any[], note?: string) => {
    if (candidateToDecline) {
      onDecline(candidateToDecline, reasons, note);
    }
  };

  const handleSaveNote = (note: string) => {
    if (selectedCandidate) {
      onSaveNote(selectedCandidate.candId, note);
    }
  };

  if (!snapshot) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          No slate has been generated yet. Click "Generate Slate" to create the Top-3 candidates.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Top-3 Cards */}
        <div className="grid grid-cols-3 gap-6 auto-rows-fr">
          {visibleCandidates.map((candidate, index) => {
            const score = scores.find(s => s.candId === candidate.candId);
            const isDeclined = decisions.some(
              d => d.slateId === snapshot.slateId &&
                   d.candId === candidate.candId &&
                   d.action === 'DECLINE'
            );

            return (
              <CandidateCard
                key={candidate.candId}
                rank={index + 1}
                candidate={candidate}
                score={score!}
                requisition={requisition}
                onViewResume={() => handleViewResume(candidate)}
                onInterview={() => handleInterviewClick(candidate)}
                onDecline={() => handleDeclineClick(candidate)}
                isDeclined={isDeclined}
                userRole={userRole}
              />
            );
          })}
        </div>

        {/* Reveal next button */}
        {needsReveal && (
          <div className="flex justify-center">
            <button
              onClick={onRevealNext}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Reveal Next Candidate
            </button>
          </div>
        )}
      </div>

      {/* Candidate Drawer */}
      <CandidateDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        candidate={selectedCandidate}
        score={selectedScore}
        requisition={requisition}
        notes={notes.filter(n => n.candId === selectedCandidate?.candId)}
        userRole={userRole}
        onSaveNote={handleSaveNote}
        // No-op for now; drawer itself guards recruiter-only behavior.
        onSavePreScreen={() => {}}
      />

      {/* Decline Modal */}
      <DeclineModal
        isOpen={declineModalOpen}
        onClose={() => {
          setDeclineModalOpen(false);
          setCandidateToDecline(null);
        }}
        onConfirm={handleDeclineConfirm}
        candidateName={candidateToDecline?.name || ''}
      />

      {/* Schedule Link Modal */}
      {candidateToInterview && (
        <ScheduleLinkModal
          isOpen={scheduleLinkModalOpen}
          onClose={() => {
            setScheduleLinkModalOpen(false);
            setCandidateToInterview(null);
          }}
          candidate={candidateToInterview}
          requisition={requisition}
          onLinkCreated={handleScheduleLinkCreated}
        />
      )}
    </>
  );
}