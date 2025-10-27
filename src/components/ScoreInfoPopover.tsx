import React from 'react';
import { ScoreRecord } from '../types';

interface ScoreInfoPopoverProps {
  score: ScoreRecord;
  onClose: () => void;
}

export function ScoreInfoPopover({ score, onClose }: ScoreInfoPopoverProps) {
  const items = (score.contributions ?? []).slice(0, 3);

  return (
    <div
      role="dialog"
      aria-label="Score explanation"
      className="absolute z-10 mt-2 p-4 bg-white border border-gray-200 rounded-lg shadow-lg w-80"
    >
      <div className="flex justify-between items-start mb-3">
        <h4 className="text-sm font-semibold text-gray-900">Score Breakdown</h4>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
          aria-label="Close explanation"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <ul className="text-sm space-y-1 text-gray-700 mb-3">
        {items.map((c, i) => (
          <li key={i} className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>{c}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-500">
        Model {score.modelVersion} • {new Date(score.calculatedAt).toLocaleString()}
      </p>
    </div>
  );
}
