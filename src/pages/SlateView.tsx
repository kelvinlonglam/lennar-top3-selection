import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { rankCandidates } from '../scoring';
import { TopThreeSlate } from '../components/TopThreeSlate';
import { SilverMedalistsPanel } from '../components/SilverMedalistsPanel';
import { ScoreDonut } from '../components/ScoreDonut';
import { CandidateAvatar } from '../components/CandidateAvatar';
import { CandidateDrawer } from '../components/CandidateDrawer';
import { addSilverToReqPool } from '../silver';
import { FixedSizeList as List } from 'react-window';
import { Candidate, ScoreRecord, SlateSnapshot, DeclineReasonCode, PreScreen } from '../types';
import { formatTimeRemaining } from '../utils/format';

export function SlateView() {
  const { reqId } = useParams<{ reqId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    getRequisition,
    getCandidates,
    updateCandidates,
    silverPool,
    createSnapshot,
    getCurrentSnapshot,
    addDecision,
    getSlateDecisions,
    getCandidateNotes,
    addNote,
    addScheduleLink,
    userRole
  } = useApp();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [rankedResults, setRankedResults] = useState<{ ordered: ScoreRecord[]; excluded: any[] }>({ ordered: [], excluded: [] });
  const [currentSnapshot, setCurrentSnapshot] = useState<SlateSnapshot | null>(null);
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedScore, setSelectedScore] = useState<ScoreRecord | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);
  const topThreeSectionRef = useRef<HTMLElement>(null);

  // Sort/Filter state from URL params
  const [sortBy, setSortBy] = useState<'score' | 'distance' | 'experience'>(
    (searchParams.get('sort') as 'score' | 'distance' | 'experience') || 'score'
  );
  const [filterBy, setFilterBy] = useState<string[]>(
    searchParams.get('filter')?.split(',').filter(Boolean) || []
  );

  const requisition = reqId ? getRequisition(reqId) : undefined;

  useEffect(() => {
    if (reqId && requisition) {
      const cands = getCandidates(reqId);
      setCandidates(cands);

      // Rank candidates
      const results = rankCandidates(cands, requisition);
      setRankedResults(results);

      // Get current snapshot
      const snap = getCurrentSnapshot(reqId);
      setCurrentSnapshot(snap);
    }
  }, [reqId]);

  if (!requisition || !reqId) {
    return <div>Requisition not found</div>;
  }

  const handleGenerateSlate = async () => {
    if (rankedResults.ordered.length < 3) {
      alert('Not enough qualified candidates to generate a Top-3 slate');
      return;
    }

    setIsGenerating(true);

    // Simulate async slate generation
    await new Promise(resolve => setTimeout(resolve, 1000));

    const snapshot: SlateSnapshot = {
      slateId: `SLATE_${reqId}_${Date.now()}`,
      reqId,
      generatedBy: 'view',
      generatedAt: new Date().toISOString(),
      ttlDays: 7,
      candidateIdsRanked: rankedResults.ordered.map(s => s.candId),
      top3Ids: rankedResults.ordered.slice(0, 3).map(s => s.candId),
      modelVersion: 'v1.0.0'
    };

    createSnapshot(snapshot);
    setCurrentSnapshot(snapshot);
    setIsGenerating(false);

    // Show toast notification
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded-lg shadow-lg z-50';
    toast.textContent = `Slate created (ID: ${snapshot.slateId})`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  const handleSendToHM = () => {
    if (!currentSnapshot) {
      // Create snapshot if doesn't exist
      handleGenerateSlate();
    } else {
      alert('Slate has been sent to Hiring Manager');
    }
  };

  const handleInterview = (candidate: Candidate) => {
    if (currentSnapshot) {
      addDecision({
        slateId: currentSnapshot.slateId,
        candId: candidate.candId,
        actor: userRole,
        action: 'INTERVIEW',
        decidedAt: new Date().toISOString()
      });
    }
  };

  const handleDecline = (candidate: Candidate, reasons: DeclineReasonCode[], note?: string) => {
    if (currentSnapshot) {
      addDecision({
        slateId: currentSnapshot.slateId,
        candId: candidate.candId,
        actor: userRole,
        action: 'DECLINE',
        reasons,
        note,
        decidedAt: new Date().toISOString()
      });
    }
  };

  const handleRevealNext = () => {
    if (!currentSnapshot) return;

    const decisions = getSlateDecisions(currentSnapshot.slateId);
    const declinedIds = decisions.filter(d => d.action === 'DECLINE').map(d => d.candId);

    // Find next candidate not in top 3 and not declined
    const nextCandidate = currentSnapshot.candidateIdsRanked.find(
      id => !currentSnapshot.top3Ids.includes(id) && !declinedIds.includes(id)
    );

    if (nextCandidate) {
      // Update snapshot to include next candidate
      const updatedSnapshot = {
        ...currentSnapshot,
        top3Ids: [...currentSnapshot.top3Ids, nextCandidate]
      };
      createSnapshot(updatedSnapshot);
      setCurrentSnapshot(updatedSnapshot);
    }
  };

  const handleAddSilverToPool = (silver: Candidate) => {
    const updatedCandidates = addSilverToReqPool(silver, reqId, candidates);
    updateCandidates(reqId, updatedCandidates);
    setCandidates(updatedCandidates);

    // Re-rank with new candidate
    const results = rankCandidates(updatedCandidates, requisition);
    setRankedResults(results);
  };

  const handleSaveNote = (candId: string, text: string) => {
    addNote({
      candId,
      author: 'Recruiter',
      text,
      flags: [],
      createdAt: new Date().toISOString()
    });
  };

  const handleSavePreScreen = (preScreen: PreScreen) => {
    if (!selectedCandidate || !reqId) return;

    // Update candidate with new preScreen data
    const updatedCandidates = candidates.map(c =>
      c.candId === selectedCandidate.candId
        ? { ...c, preScreen }
        : c
    );

    updateCandidates(reqId, updatedCandidates);
    setCandidates(updatedCandidates);
    setSelectedCandidate({ ...selectedCandidate, preScreen });
  };

  const handleRegenerateSlate = () => {
    if (!reqId || !requisition) return;

    // Re-rank candidates
    const results = rankCandidates(candidates, requisition);
    setRankedResults(results);

    // Create new snapshot
    if (results.ordered.length >= 3) {
      const snapshot: SlateSnapshot = {
        slateId: `SLATE_${reqId}_${Date.now()}`,
        reqId,
        generatedBy: 'view',
        generatedAt: new Date().toISOString(),
        ttlDays: 7,
        candidateIdsRanked: results.ordered.map(s => s.candId),
        top3Ids: results.ordered.slice(0, 3).map(s => s.candId),
        modelVersion: 'v1.0.0'
      };
      createSnapshot(snapshot);
      setCurrentSnapshot(snapshot);

      console.log(`[Slate Regenerated] reqId=${reqId}, slateId=${snapshot.slateId}, timestamp=${snapshot.generatedAt}`);
    }

    setShowRegenerateConfirm(false);
  };

  const handleSortChange = (newSort: 'score' | 'distance' | 'experience') => {
    setSortBy(newSort);
    const params = new URLSearchParams(searchParams);
    params.set('sort', newSort);
    setSearchParams(params);
  };

  const handleFilterToggle = (filterValue: string) => {
    const newFilters = filterBy.includes(filterValue)
      ? filterBy.filter(f => f !== filterValue)
      : [...filterBy, filterValue];

    setFilterBy(newFilters);
    const params = new URLSearchParams(searchParams);
    if (newFilters.length > 0) {
      params.set('filter', newFilters.join(','));
    } else {
      params.delete('filter');
    }
    setSearchParams(params);
  };

  const handleRowClick = (candidate: Candidate, score: ScoreRecord) => {
    setSelectedCandidate(candidate);
    setSelectedScore(score);
    setDrawerOpen(true);
  };

  // Keyboard shortcuts for Top-3 section
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only activate shortcuts if focus is within Top-3 section or no input is focused
      const activeElement = document.activeElement;
      const isInTopThree = topThreeSectionRef.current?.contains(activeElement);
      const isInInput = activeElement?.tagName === 'INPUT' || activeElement?.tagName === 'TEXTAREA';

      if (isInInput || !currentSnapshot) return;

      // Get visible candidates
      const decisions = getSlateDecisions(currentSnapshot.slateId);
      const declinedIds = decisions.filter(d => d.action === 'DECLINE').map(d => d.candId);
      const visibleIds: string[] = [];
      for (const candId of currentSnapshot.candidateIdsRanked) {
        if (!declinedIds.includes(candId)) {
          visibleIds.push(candId);
          if (visibleIds.length === 3) break;
        }
      }
      const visibleCandidates = visibleIds.map(id => candidates.find(c => c.candId === id)!).filter(Boolean);

      // Handle digit keys 1, 2, 3 to open respective card drawers
      if (e.key === '1' && visibleCandidates[0]) {
        e.preventDefault();
        const candidate = visibleCandidates[0];
        const score = rankedResults.ordered.find(s => s.candId === candidate.candId);
        if (score) handleRowClick(candidate, score);
      } else if (e.key === '2' && visibleCandidates[1]) {
        e.preventDefault();
        const candidate = visibleCandidates[1];
        const score = rankedResults.ordered.find(s => s.candId === candidate.candId);
        if (score) handleRowClick(candidate, score);
      } else if (e.key === '3' && visibleCandidates[2]) {
        e.preventDefault();
        const candidate = visibleCandidates[2];
        const score = rankedResults.ordered.find(s => s.candId === candidate.candId);
        if (score) handleRowClick(candidate, score);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentSnapshot, candidates, rankedResults.ordered, getSlateDecisions]);

  // Sort by score (highest first)
  const filteredAndSorted = React.useMemo(() => {
    const results = [...rankedResults.ordered];

    // Always sort by score (highest first)
    results.sort((a, b) => b.total - a.total);

    return results;
  }, [rankedResults.ordered]);

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const score = filteredAndSorted[index];
    const candidate = candidates.find(c => c.candId === score.candId);

    if (!candidate) return null;

    const isOdd = index % 2 === 0;
    const rank = index + 1;
    const isTopThree = rank <= 3;

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleRowClick(candidate, score);
      }
    };

    return (
      <div
        style={style}
        className={`flex items-center border-b border-slate-200 hover:bg-slate-100 focus:bg-slate-100 cursor-pointer transition-colors duration-200 outline-none ${
          isOdd ? 'bg-white' : 'bg-slate-50'
        } ${isTopThree ? 'border-l-4 border-blue-500' : 'border-l-4 border-transparent'}`}
        role="button"
        tabIndex={0}
        aria-label={`View details for ${candidate.name}`}
        onClick={() => handleRowClick(candidate, score)}
        onKeyDown={handleKeyDown}
      >
        <div className="w-12 pl-2">
          <span className="inline-block px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-xs tabular-nums">
            #{rank}
          </span>
        </div>
        <div className="flex-1 py-3 px-2">
          <div className="flex items-center gap-2">
            <CandidateAvatar name={candidate.name} id={candidate.candId} size={28} />
            <span className="h3">{candidate.name}</span>
            {candidate.isSilverMedalist && (
              <span className="chip-violet">
                Silver
              </span>
            )}
          </div>
          <div className="body num ml-9">
            {candidate.location.city}, {candidate.location.state} • {candidate.experienceYearsRelevant} yrs exp
          </div>
        </div>
        <div className="flex items-center gap-3 pr-4">
          <ScoreDonut value={score.total} size={40} padding={4} />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <button
              onClick={() => navigate('/')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-2"
            >
              ← Back to Dashboard
            </button>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{requisition.title}</h1>
                <p className="text-gray-600">
                  {requisition.city}, {requisition.state} • Job ID: {requisition.jobId}
                </p>
              </div>
              <div className="flex gap-3">
                {!currentSnapshot && (
                  <button
                    onClick={handleGenerateSlate}
                    disabled={isGenerating}
                    className="btn-primary px-4 py-2 flex items-center gap-2"
                  >
                    {isGenerating && (
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    )}
                    {isGenerating ? 'Generating…' : 'Generate Slate'}
                  </button>
                )}
                {userRole === 'Recruiter' && (
                  <button
                    onClick={handleSendToHM}
                    disabled={!currentSnapshot}
                    className="btn-success px-4 py-2"
                    aria-disabled={!currentSnapshot}
                    title={!currentSnapshot ? 'Generate a slate first' : ''}
                  >
                    Send to HM
                  </button>
                )}
              </div>
            </div>
            {currentSnapshot && (() => {
              const expiryDate = new Date(new Date(currentSnapshot.generatedAt).getTime() + currentSnapshot.ttlDays * 24 * 60 * 60 * 1000);
              const ttlMs = expiryDate.getTime() - Date.now();
              const ttlHours = Math.floor(ttlMs / (1000 * 60 * 60));
              const showAmberWarning = ttlHours < 24 && ttlHours > 0;

              return (
                <div className="mt-3 flex items-center gap-2">
                  <span className="chip-neutral" title={`Slate ID: ${currentSnapshot.slateId}`}>
                    Snapshot: {currentSnapshot.slateId.split('_').slice(-1)[0]}
                  </span>
                  <span
                    className={showAmberWarning ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium chip-amber' : 'chip-neutral'}
                    title={showAmberWarning ? `Snapshot expires in ${ttlHours} hours` : `Time to live: ${formatTimeRemaining(expiryDate)}`}
                  >
                    {showAmberWarning ? `Expires in ${ttlHours}h` : `TTL: ${formatTimeRemaining(expiryDate)}`}
                  </span>
                  <span className="chip-neutral" title={`Model version: ${currentSnapshot.modelVersion}`}>
                    Model: {currentSnapshot.modelVersion}
                  </span>
                  <div className="ml-auto">
                    <button
                      onClick={() => setShowRegenerateConfirm(true)}
                      className="btn-secondary text-sm px-3 py-1"
                    >
                      Regenerate Slate
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top-3 Slate */}
        <section className="mb-8" id="top3" ref={topThreeSectionRef} tabIndex={-1}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900" tabIndex={-1}>Top-3 Candidates</h2>
            <button
              onClick={() => setShowShortcutsHelp(!showShortcutsHelp)}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Keyboard Shortcuts
            </button>
          </div>
          {showShortcutsHelp && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-sm text-blue-900 mb-2">Keyboard Shortcuts</h3>
              <div className="text-sm text-blue-800 space-y-1">
                <div><kbd className="px-2 py-1 bg-white rounded border border-blue-300 font-mono text-xs">1</kbd>, <kbd className="px-2 py-1 bg-white rounded border border-blue-300 font-mono text-xs">2</kbd>, <kbd className="px-2 py-1 bg-white rounded border border-blue-300 font-mono text-xs">3</kbd> - Open card details</div>
              </div>
            </div>
          )}
          <TopThreeSlate
            candidates={candidates}
            scores={rankedResults.ordered}
            requisition={requisition}
            snapshot={currentSnapshot}
            decisions={currentSnapshot ? getSlateDecisions(currentSnapshot.slateId) : []}
            notes={getCandidateNotes('')}
            userRole={userRole}
            onInterview={handleInterview}
            onDecline={handleDecline}
            onSaveNote={handleSaveNote}
            onRevealNext={handleRevealNext}
            onScheduleLinkCreated={addScheduleLink}
          />
        </section>

        {/* Silver Medalists Panel */}
        {userRole === 'Recruiter' && (
          <section className="mb-8" id="silver">
            <SilverMedalistsPanel
              requisition={requisition}
              silverPool={silverPool}
              onAddToPool={handleAddSilverToPool}
              userRole={userRole}
            />
          </section>
        )}

        {/* Excluded Candidates */}
        {rankedResults.excluded.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Excluded Candidates ({rankedResults.excluded.length})
            </h2>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {rankedResults.excluded.slice(0, 10).map(exc => {
                  const candidate = candidates.find(c => c.candId === exc.candId);
                  return (
                    <div key={exc.candId} className="flex justify-between items-center text-sm">
                      <span className="text-gray-700">{candidate?.name || exc.candId}</span>
                      <span className="text-red-600">{exc.reason}</span>
                    </div>
                  );
                })}
                {rankedResults.excluded.length > 10 && (
                  <p className="text-sm text-gray-500 italic">
                    ... and {rankedResults.excluded.length - 10} more
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Full Ranked List */}
        <section id="eligible">
          <h2 className="text-lg font-semibold text-gray-900 mb-4" tabIndex={-1}>
            All Eligible Candidates ({filteredAndSorted.length})
          </h2>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            {filteredAndSorted.length > 0 ? (
              <List
                height={600}
                itemCount={filteredAndSorted.length}
                itemSize={64}
                width="100%"
              >
                {Row}
              </List>
            ) : (
              <p className="p-4 text-gray-500 italic">No eligible candidates found</p>
            )}
          </div>
        </section>
      </main>

      {/* Regenerate Confirmation Dialog */}
      {showRegenerateConfirm && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="regenerate-title"
        >
          <div className="bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <h3 id="regenerate-title" className="text-lg font-semibold text-gray-900 mb-3">
              Regenerate Slate?
            </h3>
            <p className="text-gray-600 mb-6">
              This will create a new snapshot with the current candidate rankings. The previous snapshot will be replaced.
              Are you sure you want to continue?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowRegenerateConfirm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleRegenerateSlate}
                className="btn-primary"
              >
                Confirm Regenerate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Drawer */}
      <CandidateDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        candidate={selectedCandidate}
        score={selectedScore}
        requisition={requisition}
        notes={getCandidateNotes(selectedCandidate?.candId || '')}
        userRole={userRole}
        onSaveNote={(text) => handleSaveNote(selectedCandidate?.candId || '', text)}
        onSavePreScreen={handleSavePreScreen}
      />
    </div>
  );
}