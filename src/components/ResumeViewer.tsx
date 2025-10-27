import React, { useState } from 'react';
import { Candidate } from '../types';

interface ResumeViewerProps {
  candidate: Candidate;
}

export function ResumeViewer({ candidate }: ResumeViewerProps) {
  const [viewMode, setViewMode] = useState<'text' | 'file'>('text');

  const handleDownload = () => {
    if (candidate.resumeUrl) {
      const link = document.createElement('a');
      link.href = candidate.resumeUrl;
      link.download = candidate.resumeFileName || `${candidate.name.replace(' ', '_')}_Resume.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Create a text file from resumeText
      const blob = new Blob([candidate.resumeText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${candidate.name.replace(' ', '_')}_Resume.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          {candidate.resumeUrl && (
            <>
              <button
                onClick={() => setViewMode('text')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'text'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Text View
              </button>
              <button
                onClick={() => setViewMode('file')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'file'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                File View
              </button>
            </>
          )}
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download
        </button>
      </div>

      <div className="flex-1 border border-gray-200 rounded-lg overflow-hidden">
        {viewMode === 'text' || !candidate.resumeUrl ? (
          <div className="h-full overflow-auto bg-white p-6">
            <div className="prose max-w-none">
              <h2 className="text-xl font-bold mb-4">{candidate.name}</h2>
              <div className="text-sm text-gray-600 mb-4">
                {candidate.email} {candidate.phone && `• ${candidate.phone}`}
                <br />
                {candidate.location.city}, {candidate.location.state}
              </div>
              <div className="whitespace-pre-wrap font-mono text-sm">
                {candidate.resumeText}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full bg-gray-50 flex items-center justify-center">
            <div className="text-center p-8">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-600 mb-2">{candidate.resumeFileName || 'Resume.pdf'}</p>
              <p className="text-sm text-gray-500">
                PDF preview not available in this demo.
                <br />
                Click "Download" to view the full resume.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}