import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { format } from 'date-fns';

export function Deliveries() {
  const navigate = useNavigate();
  const { snapshots, getRequisition, getCandidates } = useApp();

  const getExpiryStatus = (snapshot: any) => {
    const createdAt = new Date(snapshot.generatedAt);
    const expiryDate = new Date(createdAt);
    expiryDate.setDate(expiryDate.getDate() + snapshot.ttlDays);
    const now = new Date();

    if (expiryDate < now) {
      return { expired: true, text: 'Expired', color: 'text-red-600' };
    }

    const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 2) {
      return { expired: false, text: `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`, color: 'text-yellow-600' };
    }

    return { expired: false, text: `${daysLeft} days left`, color: 'text-green-600' };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <button
              onClick={() => navigate('/')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-2"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Deliveries Log</h1>
            <p className="text-gray-600">View all sent slates and snapshots</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {snapshots.length > 0 ? (
          <div className="space-y-4">
            {snapshots.map((snapshot) => {
              const requisition = getRequisition(snapshot.reqId);
              const candidates = requisition ? getCandidates(snapshot.reqId) : [];
              const top3Candidates = snapshot.top3Ids.map(id =>
                candidates.find(c => c.candId === id)
              ).filter(Boolean);
              const expiryStatus = getExpiryStatus(snapshot);

              return (
                <div key={snapshot.slateId} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {requisition?.title || 'Unknown Requisition'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {requisition?.city}, {requisition?.state} • Job ID: {requisition?.jobId}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        {snapshot.generatedBy === 'send' ? 'Sent to HM' : 'Generated'}
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {format(new Date(snapshot.generatedAt), 'MMM d, yyyy h:mm a')}
                      </p>
                      <p className={`text-sm font-medium ${expiryStatus.color}`}>
                        {expiryStatus.text}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Top-3 Candidates</h4>
                    <div className="grid grid-cols-3 gap-3">
                      {top3Candidates.map((candidate, index) => (
                        <div key={candidate?.candId || index} className="bg-gray-50 rounded-lg p-3">
                          <p className="font-medium text-gray-900">
                            #{index + 1} {candidate?.name || 'Unknown'}
                          </p>
                          <p className="text-xs text-gray-600">
                            {candidate?.location.city}, {candidate?.location.state}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t">
                    <div className="text-sm text-gray-500">
                      <span>Slate ID: {snapshot.slateId}</span>
                      <span className="mx-2">•</span>
                      <span>Model: {snapshot.modelVersion}</span>
                      <span className="mx-2">•</span>
                      <span>TTL: {snapshot.ttlDays} days</span>
                    </div>
                    <button
                      onClick={() => navigate(`/slate/${snapshot.reqId}`)}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View Slate →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-500">No slates have been delivered yet.</p>
            <p className="text-sm text-gray-400 mt-2">
              Generate and send slates from the requisition pages.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}