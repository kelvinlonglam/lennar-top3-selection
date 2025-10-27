import React, { useState } from 'react';
import { Candidate, Requisition, ScoreRecord } from '../types';
import { recommendSilverForReq } from '../silver';
import { SkeletonCard } from './SkeletonRow';
import { ScoreDonut } from './ScoreDonut';

interface SilverMedalistsPanelProps {
  requisition: Requisition;
  silverPool: Candidate[];
  onAddToPool: (candidate: Candidate) => void;
  userRole: 'Recruiter' | 'HiringManager';
}

export function SilverMedalistsPanel({
  requisition,
  silverPool,
  onAddToPool,
  userRole
}: SilverMedalistsPanelProps) {
  // Silver medalists panel with empty state illustration
  const [recommendations, setRecommendations] = useState<{
    candidates: Candidate[];
    scores: ScoreRecord[];
  } | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  const handleRecommend = () => {
    setIsLoading(true);
    setIsExpanded(true);

    // Simulate async processing (in real app, this would be an API call)
    setTimeout(() => {
      const result = recommendSilverForReq(requisition, silverPool, 5);
      setRecommendations(result);
      setIsLoading(false);
    }, 800);
  };

  const handleAddToPool = (candidate: Candidate) => {
    // Prevent duplicate adds
    if (addedIds.has(candidate.candId)) {
      return;
    }

    onAddToPool(candidate);

    // Mark as added
    setAddedIds(prev => new Set(prev).add(candidate.candId));

    // Show success toast (simple implementation)
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded-lg shadow-lg z-50';
    toast.textContent = `${candidate.name} added to candidate pool`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  };

  if (userRole === 'HiringManager') {
    return null; // HMs cannot see this panel
  }

  // Check if there are any silver medalists in the pool
  const hasSilverMedalists = silverPool.length > 0;

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Silver Medalists</h3>
        {hasSilverMedalists && (
          <button
            onClick={handleRecommend}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition-colors"
          >
            Recommend Silver Medalists
          </button>
        )}
      </div>

      {!hasSilverMedalists ? (
        <div className="text-center py-12">
          <svg className="w-20 h-20 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
          <p className="text-sm text-slate-600 mb-1">No silver medalists for this requisition yet.</p>
          <p className="text-sm text-muted">Candidates you add to this pool will appear here.</p>
        </div>
      ) : isExpanded ? (
        <div className="space-y-3">
          {isLoading ? (
            <>
              <p className="text-sm text-gray-600 mb-3">Searching silver medalist pool...</p>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : recommendations && recommendations.candidates.length > 0 ? (
            <>
              <p className="text-sm text-gray-600 mb-2">
                Found {recommendations.candidates.length} silver medalists who match this requisition:
              </p>
              <p className="text-xs text-gray-500 italic mb-3">
                Note: Silver medalists are from the same state. Contact them to confirm current location and commute feasibility.
              </p>
              {recommendations.candidates.map((candidate, index) => {
                const score = recommendations.scores[index];
                return (
                  <div key={candidate.candId} className="card ring-1 ring-slate-200 shadow-sm p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium text-gray-900">{candidate.name}</h4>
                        <p className="text-sm text-gray-600">
                          {candidate.location.city}, {candidate.location.state} • {candidate.experienceYearsRelevant} years exp
                        </p>
                        {candidate.silverTags && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {candidate.silverTags.map(tag => (
                              <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="ml-auto flex items-center gap-2">
                        <ScoreDonut value={score.total} size={40} padding={4} />
                        <button
                          onClick={() => handleAddToPool(candidate)}
                          disabled={addedIds.has(candidate.candId)}
                          className="btn-primary"
                          aria-label={addedIds.has(candidate.candId) ? `${candidate.name} already added` : `Add ${candidate.name} to candidate pool`}
                        >
                          {addedIds.has(candidate.candId) ? 'Added ✓' : 'Add to Candidate Pool'}
                        </button>
                      </div>
                    </div>

                    <div className="text-sm text-gray-600 mb-3">
                      <p>Previously considered for: {candidate.silverSourceReqId}</p>
                      <p>Assessment: {Math.round(candidate.assessment.overallPercentile * 100)}th percentile</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Why recommended:</p>
                      <ul className="text-sm text-gray-600">
                        {score.contributions.slice(0, 2).map((contrib, i) => (
                          <li key={i}>• {contrib}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </>
          ) : recommendations ? (
            <div className="text-center py-8">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-sm text-gray-500 italic">
                No silver medalists currently match this requisition's requirements.
              </p>
            </div>
          ) : null}
        </div>
      ) : !isExpanded && recommendations ? (
        <button
          onClick={() => setIsExpanded(true)}
          className="text-sm text-purple-600 hover:text-purple-700"
        >
          Show recommendations →
        </button>
      ) : null}
    </div>
  );
}