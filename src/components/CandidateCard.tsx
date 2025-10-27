import { useState, useRef, useEffect } from 'react';
import { Candidate, ScoreRecord, Requisition } from '../types';
import { ScoreInfoPopover } from './ScoreInfoPopover';
import { ScoreDonut } from './ScoreDonut';
import { CandidateAvatar } from './CandidateAvatar';
import { RankBadge } from './RankBadge';
import { AssessmentChip } from './AssessmentChip';
import { useAssessmentOverall } from '../scoring/useAssessmentOverall';
import { MapPin, Road, Briefcase, InfoIcon, DocumentIcon, CalendarIcon, XCircleIcon } from './icons';

interface CandidateCardProps {
  rank: number;
  candidate: Candidate;
  score: ScoreRecord;
  requisition: Requisition;
  onViewResume: () => void;
  onInterview: () => void;
  onDecline: () => void;
  isDeclined?: boolean;
  userRole: 'Recruiter' | 'HiringManager';
}

export function CandidateCard({
  rank,
  candidate,
  score,
  requisition,
  onViewResume,
  onInterview,
  onDecline,
  isDeclined = false,
  userRole
}: CandidateCardProps) {
  const [showExplainer, setShowExplainer] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showAllStrengths, setShowAllStrengths] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  // I-32 and I-33 complete

  const overall = useAssessmentOverall(candidate, score);

  const handleKeyDown = (e: React.KeyboardEvent, callback: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      callback();
    }
  };

  // Close popover on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showExplainer) {
        setShowExplainer(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showExplainer]);

  return (
    <div className={`card p-6 flex flex-col h-full ${isDeclined ? 'opacity-50' : ''}`}>
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <RankBadge rank={rank} />
            <h3 className="text-base font-semibold text-slate-900">{candidate.name}</h3>
            {candidate.isSilverMedalist && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium chip-violet">
                Silver Medalist
              </span>
            )}
          </div>
          <p
            className="text-sm text-slate-600 tabular-nums truncate"
            title={`${candidate.location.city}, ${candidate.location.state} • ${candidate.location.milesToWorksite ? Math.round(candidate.location.milesToWorksite) : 'N/A'} mi • ${candidate.experienceYearsRelevant} yrs exp`}
          >
            {candidate.location.city}, {candidate.location.state} • {candidate.location.milesToWorksite ? `${Math.round(candidate.location.milesToWorksite)} mi` : 'N/A'} • {candidate.experienceYearsRelevant} yrs exp
          </p>
        </div>
        <div className="flex items-center gap-2 relative" ref={popoverRef}>
          <ScoreDonut value={score.total} size={42} padding={4} />
          <button
            onClick={() => setShowExplainer(!showExplainer)}
            onKeyDown={(e) => handleKeyDown(e, () => setShowExplainer(!showExplainer))}
            className="icon-btn focus-ring"
            aria-label="Explain score"
            aria-expanded={showExplainer}
            tabIndex={0}
          >
            <InfoIcon className="w-5 h-5 text-slate-500" />
          </button>
          {showExplainer && <ScoreInfoPopover score={score} onClose={() => setShowExplainer(false)} />}
        </div>
      </header>

      {/* Body - wrapped in flex-1 for I-33 */}
      <div className="flex-1">

      {/* Must-haves checklist */}
      <div className="section">
        <h4 className="section-title mb-2">Must-Have Skills</h4>
        <div className="space-y-1">
          {requisition.mustHaves.slice(0, showAllSkills ? undefined : 3).map(skill => {
            const hasSkill = candidate.parsedSkills.some(s =>
              s.toLowerCase().includes(skill.toLowerCase()) ||
              skill.toLowerCase().includes(s.toLowerCase())
            );
            return (
              <div key={skill} className="flex items-center text-sm">
                {hasSkill ? (
                  <svg className="w-4 h-4 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-gray-400 mr-2" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                )}
                <span className={hasSkill ? 'text-gray-700' : 'text-gray-400'}>{skill}</span>
              </div>
            );
          })}
        </div>
        {requisition.mustHaves.length > 3 && (
          <button
            className="link mt-2"
            onClick={() => setShowAllSkills(!showAllSkills)}
            aria-expanded={showAllSkills}
          >
            {showAllSkills ? 'Show less' : `Show all (${requisition.mustHaves.length - 3} more)`}
          </button>
        )}
      </div>

      {/* Assessment */}
      <div className="section">
        <h4 className="section-title">Assessment</h4>
        <AssessmentChip percent={overall} />
      </div>

      {/* Key contributions */}
      {score.contributions.length > 0 && (
        <div className="section">
          <h4 className="section-title mb-2">Key Strengths</h4>
          <ul className={`text-sm text-slate-700 ${showAllStrengths ? '' : 'line-clamp-2'}`}>
            {score.contributions.map((contrib, i) => (
              <li key={i}>• {contrib}</li>
            ))}
          </ul>
          {score.contributions.length > 2 && (
            <button
              className="link mt-1"
              onClick={() => setShowAllStrengths(!showAllStrengths)}
              aria-expanded={showAllStrengths}
            >
              {showAllStrengths ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      )}
      </div>

      {/* Actions Footer - Button hierarchy: secondary, primary, danger */}
      <footer
        className="mt-6 pt-4 border-t border-slate-100 grid gap-2 min-h-[48px] grid-cols-3 [@media(max-width:1120px)]:grid-cols-2"
        aria-label="Candidate actions"
      >
        <button
          onClick={onViewResume}
          onKeyDown={(e) => handleKeyDown(e, onViewResume)}
          className="btn-secondary btn-sm w-full btn-icon-16 flex items-center justify-center col-span-1 [@media(max-width:1120px)]:col-span-2"
          aria-label={`View resume for ${candidate.name}`}
          title="View Resume"
          tabIndex={0}
        >
          <DocumentIcon />
          <span>View Resume</span>
        </button>
        {!isDeclined ? (
          <>
            <button
              onClick={onInterview}
              onKeyDown={(e) => handleKeyDown(e, onInterview)}
              className="btn-primary btn-sm w-full btn-icon-16 flex items-center justify-center"
              aria-label={`Schedule interview with ${candidate.name}`}
              title="Interview"
              tabIndex={0}
            >
              <CalendarIcon />
              <span>Interview</span>
            </button>
            <button
              onClick={onDecline}
              onKeyDown={(e) => handleKeyDown(e, onDecline)}
              className="btn-danger btn-sm w-full btn-icon-16 flex items-center justify-center"
              aria-label={`Decline ${candidate.name}`}
              title="Decline"
              tabIndex={0}
            >
              <XCircleIcon />
              <span>Decline</span>
            </button>
          </>
        ) : (
          <>
            <div></div>
            <div></div>
          </>
        )}
      </footer>
    </div>
  );
}