import React, { useState, useRef } from 'react';
import { createScheduleLink, getScheduleUrl } from '../scheduling';
import { Candidate, Requisition, ScheduleLink } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface ScheduleLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: Candidate;
  requisition: Requisition;
  onLinkCreated: (link: ScheduleLink) => void;
}

export function ScheduleLinkModal({
  isOpen,
  onClose,
  candidate,
  requisition,
  onLinkCreated
}: ScheduleLinkModalProps) {
  const [hmName, setHmName] = useState('');
  const [duration, setDuration] = useState(45);
  const [linkCreated, setLinkCreated] = useState(false);
  const [scheduleLink, setScheduleLink] = useState<ScheduleLink | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Apply focus trap
  useFocusTrap(modalRef, isOpen, onClose);

  if (!isOpen) return null;

  const handleCreate = () => {
    if (!hmName.trim()) {
      alert('Please enter the Hiring Manager name');
      return;
    }

    const link = createScheduleLink(requisition, candidate, hmName, duration);
    setScheduleLink(link);
    setLinkCreated(true);
    onLinkCreated(link);
  };

  const handleCopyLink = () => {
    if (scheduleLink) {
      const url = window.location.origin + getScheduleUrl(scheduleLink.token);
      navigator.clipboard.writeText(url).then(() => {
        alert('Scheduling link copied to clipboard!');
      });
    }
  };

  const handleClose = () => {
    setHmName('');
    setDuration(45);
    setLinkCreated(false);
    setScheduleLink(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={handleClose}>
      <div
        ref={modalRef}
        className="bg-white rounded-lg max-w-md w-full mx-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b">
          <h2 id="schedule-title" className="text-2xl font-bold text-gray-900">Schedule Interview</h2>
          <p className="text-gray-600 mt-1">
            {linkCreated ? 'Interview link created' : `Create interview link for ${candidate.name}`}
          </p>
        </div>

        <div className="p-6">
          {!linkCreated ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hiring Manager Name
                </label>
                <input
                  type="text"
                  value={hmName}
                  onChange={(e) => setHmName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter hiring manager name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interview Duration (minutes)
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                  <option value={90}>90 minutes</option>
                </select>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  A unique scheduling link will be generated for {candidate.name}.
                  They will be able to select their preferred interview times within the next 3 business days.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-green-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="ml-3 flex-1">
                    <p className="text-sm font-medium text-green-800">
                      Scheduling link created successfully!
                    </p>
                    <p className="text-sm text-green-700 mt-1">
                      Share this link with {candidate.name}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-300 rounded-lg p-3">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Scheduling Link
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={scheduleLink ? window.location.origin + getScheduleUrl(scheduleLink.token) : ''}
                    className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm text-gray-700"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="text-sm text-gray-600">
                <p className="font-medium mb-1">Next steps:</p>
                <ol className="list-decimal list-inside space-y-1 text-gray-500">
                  <li>Copy the link above</li>
                  <li>Send it to {candidate.name} via your preferred method</li>
                  <li>They will select their preferred interview times</li>
                  <li>Check the Scheduling Links page for their response</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
          {!linkCreated ? (
            <>
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Create Link
              </button>
            </>
          ) : (
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}