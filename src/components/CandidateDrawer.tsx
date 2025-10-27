import React, { useState, useEffect, useRef } from 'react';
import { Candidate, ScoreRecord, Requisition, Note, PreScreen } from '../types';
import { ResumeViewer } from './ResumeViewer';
import { NotesEditor } from './NotesEditor';
import { ScoreInfoPopover } from './ScoreInfoPopover';
import { AssessmentChip } from './AssessmentChip';
import { PreScreenModal } from './PreScreenModal';
import { useAssessmentOverall } from '../scoring/useAssessmentOverall';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { format } from 'date-fns';

interface CandidateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: Candidate | null;
  score: ScoreRecord | null;
  requisition: Requisition | null;
  notes: Note[];
  userRole: 'Recruiter' | 'HiringManager';
  onSaveNote: (note: string) => void;
  onSavePreScreen?: (preScreen: PreScreen) => void; // recruiter only (optional)
}

type TabType = 'summary' | 'evidence' | 'resume';

export function CandidateDrawer({
  isOpen,
  onClose,
  candidate,
  score,
  requisition,
  notes,
  userRole,
  onSaveNote,
  onSavePreScreen
}: CandidateDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('summary');
  const [noteText, setNoteText] = useState('');
  const [showScorePopover, setShowScorePopover] = useState(false);
  const [showPreScreenModal, setShowPreScreenModal] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Apply focus trap
  useFocusTrap(drawerRef, isOpen, onClose);

  // Close popover on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showScorePopover) {
        setShowScorePopover(false);
        e.stopPropagation(); // Prevent closing the drawer
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showScorePopover]);

  if (!isOpen || !candidate || !score || !requisition) return null;

  const handleSaveNote = () => {
    if (noteText.trim()) {
      onSaveNote(noteText.trim());
      setNoteText('');
    }
  };

  const handleSavePreScreen = (preScreen: PreScreen) => {
    // Safe-call; handler may be omitted in HM view or until wired up.
    onSavePreScreen?.(preScreen);
  };

  // Format helpers
  const fmtYesNo = (value: boolean | null): string => {
    if (value === null) return 'Unknown';
    return value ? 'Yes' : 'No';
  };

  const fmtDate = (date: string | null | undefined): string => {
    if (!date) return 'Not specified';
    return format(new Date(date), 'MMM d, yyyy');
  };

  const fmtMoney = (amount: number | null | undefined): string => {
    if (!amount) return 'Not specified';
    return `$${amount.toLocaleString()}`;
  };

  const overall = useAssessmentOverall(candidate, score);

  return (
    <div
      ref={drawerRef}
      className="fixed right-0 top-0 h-full w-[600px] bg-white shadow-2xl z-40 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex justify-between items-start">
          <div>
            <h2 id="drawer-title" className="text-2xl font-bold text-gray-900">{candidate.name}</h2>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <span>{candidate.email}</span>
              {candidate.phone && <span>{candidate.phone}</span>}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mt-4">
          {(['summary', 'evidence', 'resume'] as TabType[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'summary' && (
          <div className="space-y-6">
            {/* Score and confidence */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-blue-900">Match Score</span>
                <div className="flex items-center gap-2 relative">
                  <span className="text-2xl font-bold text-blue-600">{score.total}</span>
                  <span className={`badge badge-${score.confidence.toLowerCase()}`}>
                    {score.confidence} Confidence
                  </span>
                  <button
                    onClick={() => setShowScorePopover(!showScorePopover)}
                    className="focus-ring p-1 rounded-full hover:bg-blue-100"
                    aria-label="Explain score"
                    aria-expanded={showScorePopover}
                    tabIndex={0}
                  >
                    <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                  {showScorePopover && <ScoreInfoPopover score={score} onClose={() => setShowScorePopover(false)} />}
                </div>
              </div>
            </div>

            {/* Why this candidate */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Why this candidate</h3>
              <ul className="space-y-2">
                {score.contributions.map((contrib, i) => (
                  <li key={i} className="flex items-start">
                    <svg className="w-5 h-5 text-green-500 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">{contrib}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Assessment summary */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Assessment Summary</h3>
              <dl className="grid grid-cols-1 gap-2">
                <div>
                  <dt className="text-sm font-medium text-slate-700">Assessment (Overall)</dt>
                  <dd className="mt-1"><AssessmentChip percent={overall} /></dd>
                </div>
              </dl>
            </div>

            {/* Quick facts */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Quick Facts</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Work Authorization</span>
                  <p className="font-medium">{candidate.workAuth}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Location</span>
                  <p className="font-medium">{candidate.location.city}, {candidate.location.state}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Commute</span>
                  <p className="font-medium">
                    {candidate.location.milesToWorksite} miles
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Experience</span>
                  <p className="font-medium">{candidate.experienceYearsRelevant} years</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Licenses</span>
                  <p className="font-medium">{candidate.licenses.join(', ') || 'None'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Availability</span>
                  <p className="font-medium text-sm">{candidate.availability.join(', ')}</p>
                </div>
                {candidate.earliestStart && (
                  <div>
                    <span className="text-sm text-gray-600">Earliest Start</span>
                    <p className="font-medium">{format(new Date(candidate.earliestStart), 'MMM d, yyyy')}</p>
                  </div>
                )}
                {candidate.desiredComp && (
                  <div>
                    <span className="text-sm text-gray-600">Desired Compensation</span>
                    <p className="font-medium">${candidate.desiredComp.toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Pre-Screen (Recruiter only) */}
            {userRole === 'Recruiter' && candidate.preScreen && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium text-gray-900">Pre-Screen</h3>
                  <button
                    onClick={() => setShowPreScreenModal(true)}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Edit
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600">At least 18 years old</span>
                    <p className="font-medium">{fmtYesNo(candidate.preScreen.age18)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">US work authorization</span>
                    <p className="font-medium">{fmtYesNo(candidate.preScreen.usWorkAuth)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Need visa sponsorship</span>
                    <p className="font-medium">{fmtYesNo(candidate.preScreen.needSponsorship)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Willing to relocate</span>
                    <p className="font-medium">{fmtYesNo(candidate.preScreen.willingRelocate)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Relatives at Lennar</span>
                    <p className="font-medium">{fmtYesNo(candidate.preScreen.relativesAtLennar)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Available start date</span>
                    <p className="font-medium">{fmtDate(candidate.preScreen.availableStart)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Expected compensation</span>
                    <p className="font-medium">{fmtMoney(candidate.preScreen.expectedComp)}</p>
                  </div>
                  {candidate.preScreen.updatedAt && (
                    <div className="col-span-2">
                      <span className="text-xs text-gray-500">
                        Last updated: {format(new Date(candidate.preScreen.updatedAt), 'MMM d, yyyy h:mm a')}
                        {candidate.preScreen.updatedBy && ` by ${candidate.preScreen.updatedBy}`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Silver medalist info */}
            {candidate.isSilverMedalist && (
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Silver Medalist Info</h3>
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-sm text-purple-900">
                    Previously a top candidate for: {candidate.silverSourceReqId}
                  </p>
                  {candidate.silverTags && candidate.silverTags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {candidate.silverTags.map(tag => (
                        <span key={tag} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-200 text-purple-800">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Notes */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Recruiter Notes</h3>
              {notes.length > 0 ? (
                <div className="space-y-3">
                  {notes.map((note, i) => (
                    <div key={i} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-sm font-medium text-gray-700">{note.author}</span>
                        <span className="text-xs text-gray-500">
                          {format(new Date(note.createdAt), 'MMM d, yyyy h:mm a')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{note.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No notes yet</p>
              )}

              {userRole === 'Recruiter' && (
                <div className="mt-4">
                  <NotesEditor
                    value={noteText}
                    onChange={setNoteText}
                    onSave={handleSaveNote}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'evidence' && (
          <div className="space-y-6">
            {/* Skills checklist */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Skills Evidence</h3>

              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Must-Have Skills</h4>
                <div className="space-y-2">
                  {requisition.mustHaves.map(skill => {
                    const hasSkill = candidate.parsedSkills.some(s =>
                      s.toLowerCase().includes(skill.toLowerCase()) ||
                      skill.toLowerCase().includes(s.toLowerCase())
                    );
                    const hasEvidence = candidate.resumeText.toLowerCase().includes(skill.toLowerCase());

                    return (
                      <div key={skill} className="border rounded-lg p-3">
                        <div className="flex items-start">
                          {hasSkill ? (
                            <svg className="w-5 h-5 text-green-600 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5 text-red-500 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{skill}</p>
                            {hasEvidence && (
                              <p className="text-sm text-gray-600 mt-1">
                                ✓ Evidence found in resume
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Nice-to-Have Skills</h4>
                <div className="space-y-2">
                  {requisition.niceToHaves.map(skill => {
                    const hasSkill = candidate.parsedSkills.some(s =>
                      s.toLowerCase().includes(skill.toLowerCase()) ||
                      skill.toLowerCase().includes(s.toLowerCase())
                    );

                    return (
                      <div key={skill} className="flex items-center">
                        {hasSkill ? (
                          <svg className="w-4 h-4 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <div className="w-4 h-4 border border-gray-300 rounded mr-2" />
                        )}
                        <span className={hasSkill ? 'text-gray-900' : 'text-gray-500'}>{skill}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Experience timeline */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Experience Timeline</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Years of Relevant Experience</span>
                    <span className="font-medium">{candidate.experienceYearsRelevant} years</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Last Relevant Role</span>
                    <span className="font-medium">{candidate.lastRelevantMonthsAgo} months ago</span>
                  </div>
                </div>
              </div>
            </div>

            {/* All parsed skills */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">All Detected Skills</h3>
              <div className="flex flex-wrap gap-2">
                {candidate.parsedSkills.map(skill => (
                  <span key={skill} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-200 text-gray-700">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'resume' && (
          <ResumeViewer candidate={candidate} />
        )}
      </div>

      {/* PreScreen Modal */}
      {userRole === 'Recruiter' && candidate.preScreen && (
        <PreScreenModal
          isOpen={showPreScreenModal}
          onClose={() => setShowPreScreenModal(false)}
          initialData={candidate.preScreen}
          onSave={handleSavePreScreen}
        />
      )}
    </div>
  );
}