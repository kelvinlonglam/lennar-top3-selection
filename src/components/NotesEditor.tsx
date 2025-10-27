import React, { useState, useEffect } from 'react';
import { filterNotes, lintNotes } from '../notesFilter';

interface NotesEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSave?: () => void;
  disabled?: boolean;
}

export function NotesEditor({ value, onChange, onSave, disabled }: NotesEditorProps) {
  const [localValue, setLocalValue] = useState(value);
  const [lintResult, setLintResult] = useState<{ warnings: string[]; errors: string[] }>({
    warnings: [],
    errors: []
  });
  const [filterResult, setFilterResult] = useState<ReturnType<typeof filterNotes> | null>(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    // Real-time linting
    const result = lintNotes(localValue);
    setLintResult(result);

    // Full filtering
    if (localValue.trim()) {
      setFilterResult(filterNotes(localValue));
    } else {
      setFilterResult(null);
    }
  }, [localValue]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    onChange(newValue);
  };

  const handleSave = () => {
    if (filterResult?.status === 'blocked') {
      alert('Cannot save notes with blocked content. Please revise.');
      return;
    }
    onSave?.();
  };

  const isBlocked = filterResult?.status === 'blocked';
  const isFlagged = filterResult?.status === 'flagged';

  return (
    <div className="space-y-2">
      <div className="relative">
        <textarea
          value={localValue}
          onChange={handleChange}
          disabled={disabled}
          className={`
            w-full p-3 border rounded-lg resize-none focus:outline-none focus:ring-2
            ${isBlocked ? 'border-red-500 focus:ring-red-500' :
              isFlagged ? 'border-yellow-500 focus:ring-yellow-500' :
              'border-gray-300 focus:ring-blue-500'}
          `}
          rows={4}
          placeholder="Add job-related notes about this candidate..."
        />
      </div>

      {/* Live feedback */}
      {lintResult.errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <h4 className="text-sm font-medium text-red-800 mb-1">Cannot save - Issues found:</h4>
          <ul className="text-sm text-red-700 list-disc list-inside">
            {lintResult.errors.map((error, i) => (
              <li key={i}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {lintResult.errors.length === 0 && lintResult.warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <h4 className="text-sm font-medium text-yellow-800 mb-1">Warnings:</h4>
          <ul className="text-sm text-yellow-700 list-disc list-inside">
            {lintResult.warnings.map((warning, i) => (
              <li key={i}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggestions */}
      {filterResult?.suggestions && filterResult.suggestions.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <h4 className="text-sm font-medium text-blue-800 mb-1">Suggestions:</h4>
          <ul className="text-sm text-blue-700 list-disc list-inside">
            {filterResult.suggestions.map((suggestion, i) => (
              <li key={i}>{suggestion}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Save button */}
      {onSave && (
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={disabled || isBlocked}
            className={`
              px-4 py-2 rounded-lg font-medium transition-colors
              ${isBlocked
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
              }
            `}
          >
            Save Note
          </button>
        </div>
      )}
    </div>
  );
}