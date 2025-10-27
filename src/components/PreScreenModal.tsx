import React, { useState, useRef, useEffect } from 'react';
import { PreScreen } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface PreScreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: PreScreen;
  onSave: (data: PreScreen) => void;
}

export function PreScreenModal({
  isOpen,
  onClose,
  initialData,
  onSave
}: PreScreenModalProps) {
  const [formData, setFormData] = useState<PreScreen>(initialData);
  const [compError, setCompError] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  // Apply focus trap
  useFocusTrap(modalRef, isOpen, onClose);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData(initialData);
      setCompError('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleBooleanChange = (field: keyof PreScreen, value: boolean | null) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (value: string) => {
    setFormData(prev => ({ ...prev, availableStart: value || null }));
  };

  const handleCompChange = (value: string) => {
    setCompError('');
    if (value === '') {
      setFormData(prev => ({ ...prev, expectedComp: null }));
      return;
    }
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 0) {
      setCompError('Please enter a valid positive number');
      return;
    }
    setFormData(prev => ({ ...prev, expectedComp: num }));
  };

  const handleSave = () => {
    if (compError) return;

    onSave({
      ...formData,
      updatedAt: new Date().toISOString(),
      updatedBy: 'Recruiter'
    });
    onClose();
  };

  const renderYesNoRadios = (
    field: keyof PreScreen,
    label: string,
    value: boolean | null
  ) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="flex gap-4">
        <label className="flex items-center">
          <input
            type="radio"
            checked={value === true}
            onChange={() => handleBooleanChange(field, true)}
            className="mr-2"
          />
          <span className="text-sm">Yes</span>
        </label>
        <label className="flex items-center">
          <input
            type="radio"
            checked={value === false}
            onChange={() => handleBooleanChange(field, false)}
            className="mr-2"
          />
          <span className="text-sm">No</span>
        </label>
        <label className="flex items-center">
          <input
            type="radio"
            checked={value === null}
            onChange={() => handleBooleanChange(field, null)}
            className="mr-2"
          />
          <span className="text-sm">Unknown</span>
        </label>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-lg shadow-xl w-[600px] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="prescreen-title"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b">
          <div className="flex justify-between items-center">
            <h2 id="prescreen-title" className="text-xl font-bold text-gray-900">
              Edit Pre-Screen Questions
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Close modal"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="px-6 py-4 space-y-6">
          {renderYesNoRadios('age18', 'At least 18 years old?', formData.age18)}
          {renderYesNoRadios('usWorkAuth', 'US work authorization?', formData.usWorkAuth)}
          {renderYesNoRadios('needSponsorship', 'Need visa sponsorship?', formData.needSponsorship)}
          {renderYesNoRadios('willingRelocate', 'Willing to relocate?', formData.willingRelocate)}
          {renderYesNoRadios('relativesAtLennar', 'Relatives at Lennar?', formData.relativesAtLennar)}

          {/* Available Start Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Available start date
            </label>
            <input
              type="date"
              value={formData.availableStart || ''}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Expected Compensation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expected annual compensation ($)
            </label>
            <input
              type="number"
              value={formData.expectedComp ?? ''}
              onChange={(e) => handleCompChange(e.target.value)}
              placeholder="e.g., 75000"
              min="0"
              step="1000"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                compError ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {compError && (
              <p className="text-sm text-red-600 mt-1">{compError}</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!!compError}
            className="px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
