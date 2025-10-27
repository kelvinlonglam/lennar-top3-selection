import React, { useState, useRef } from 'react';
import { DeclineReasonCode } from '../types';
import { filterNotes } from '../notesFilter';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface DeclineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reasons: DeclineReasonCode[], note?: string) => void;
  candidateName: string;
}

const DECLINE_REASONS: { code: DeclineReasonCode; label: string; category: string }[] = [
  { code: 'MISSING_LICENSE', label: 'Must-have license/credential not met', category: 'Qualifications' },
  { code: 'MISSING_MUST_HAVE', label: 'Required skill(s) missing', category: 'Qualifications' },
  { code: 'MISSING_SHIFT', label: 'Required shift(s) not available', category: 'Qualifications' },
  { code: 'EXP_YEARS_INSUFFICIENT', label: 'Required years of relevant experience not met', category: 'Qualifications' },
  { code: 'ASSESS_BELOW_THRESHOLD', label: 'Assessment below threshold for this role', category: 'Qualifications' },
  { code: 'WORK_AUTH_MISMATCH', label: 'Work authorization not aligned', category: 'Qualifications' },
  { code: 'LOCATION_COMMUTE', label: 'Location/commute not feasible', category: 'Role/Logistics' },
  { code: 'SCHEDULE_MISMATCH', label: 'Schedule/shift mismatch', category: 'Role/Logistics' },
  { code: 'COMP_RANGE', label: 'Compensation expectations outside range', category: 'Role/Logistics' },
  { code: 'START_DATE', label: 'Start date not aligned', category: 'Role/Logistics' },
  { code: 'WITHDREW', label: 'Candidate withdrew / non-responsive', category: 'Process' },
  { code: 'DUPLICATE', label: 'Duplicate application', category: 'Process' },
  { code: 'REQ_CHANGED', label: 'Requisition changed / on hold / filled internally', category: 'Process' },
  { code: 'OTHER_JOB_RELATED', label: 'Other (job-related)', category: 'Process' }
];

export function DeclineModal({ isOpen, onClose, onConfirm, candidateName }: DeclineModalProps) {
  const [selectedReasons, setSelectedReasons] = useState<DeclineReasonCode[]>([]);
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Apply focus trap
  useFocusTrap(modalRef, isOpen, onClose);

  if (!isOpen) return null;

  const handleReasonToggle = (code: DeclineReasonCode) => {
    setSelectedReasons(prev =>
      prev.includes(code)
        ? prev.filter(r => r !== code)
        : [...prev, code]
    );
  };

  const handleNoteChange = (value: string) => {
    setNote(value);
    if (value.trim()) {
      const result = filterNotes(value);
      if (result.status === 'blocked') {
        setNoteError('Note contains blocked content. Please revise.');
      } else {
        setNoteError(null);
      }
    } else {
      setNoteError(null);
    }
  };

  const handleConfirm = () => {
    if (selectedReasons.length === 0) {
      alert('Please select at least one decline reason.');
      return;
    }

    if (selectedReasons.includes('OTHER_JOB_RELATED') && !note.trim()) {
      alert('Please provide details for "Other (job-related)" reason.');
      return;
    }

    if (noteError) {
      alert('Please fix the note content before proceeding.');
      return;
    }

    onConfirm(selectedReasons, note.trim() || undefined);
    setSelectedReasons([]);
    setNote('');
    onClose();
  };

  const categories = ['Qualifications', 'Role/Logistics', 'Process'];

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="decline-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b">
          <h2 id="decline-title" className="text-lg font-semibold text-gray-900">
            Decline Candidate
          </h2>
          <p className="text-gray-600 mt-1">
            Select reason(s) for declining <span className="font-medium">{candidateName}</span>
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {categories.map(category => (
              <div key={category}>
                <h3 className="font-medium text-gray-900 mb-3">{category}</h3>
                <div className="space-y-2">
                  {DECLINE_REASONS
                    .filter(r => r.category === category)
                    .map(reason => (
                      <label
                        key={reason.code}
                        className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedReasons.includes(reason.code)}
                          onChange={() => handleReasonToggle(reason.code)}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="ml-3 text-gray-700">{reason.label}</span>
                      </label>
                    ))}
                </div>
              </div>
            ))}
          </div>

          {selectedReasons.includes('OTHER_JOB_RELATED') && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Details (Required for "Other")
              </label>
              <textarea
                value={note}
                onChange={(e) => handleNoteChange(e.target.value)}
                className={`w-full p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 ${
                  noteError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                rows={3}
                placeholder="Provide job-related details..."
              />
              {noteError && (
                <p className="mt-1 text-sm text-red-600">{noteError}</p>
              )}
            </div>
          )}
        </div>

        <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="btn-secondary"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={selectedReasons.length === 0 || !!noteError}
            className="btn-danger"
            type="button"
            aria-disabled={selectedReasons.length === 0 || !!noteError}
          >
            Confirm Decline
          </button>
        </div>
      </div>
    </div>
  );
}