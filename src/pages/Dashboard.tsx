import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { RoleFamily } from '../types';

export function Dashboard() {
  const navigate = useNavigate();
  const { requisitions, userRole, switchRole } = useApp();

  const roleGroups: Record<RoleFamily, typeof requisitions> = {
    Build: requisitions.filter(r => r.roleFamily === 'Build'),
    Sell: requisitions.filter(r => r.roleFamily === 'Sell'),
    Care: requisitions.filter(r => r.roleFamily === 'Care')
  };

  const roleColors = {
    Build: 'blue',
    Sell: 'green',
    Care: 'purple'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">Lennar Top-3 Candidate Slate</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Viewing as:</span>
              <select
                value={userRole}
                onChange={(e) => switchRole(e.target.value as any)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Recruiter">Recruiter</option>
                <option value="HiringManager">Hiring Manager</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {Object.entries(roleGroups).map(([role, reqs]) => (
            <div key={role} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{role}</h3>
                <span className={`text-3xl font-bold text-${roleColors[role as RoleFamily]}-600`}>
                  {reqs.length}
                </span>
              </div>
              <p className="text-sm text-gray-600">Active requisitions</p>
            </div>
          ))}
        </div>

        {/* Requisitions by Role */}
        {Object.entries(roleGroups).map(([role, reqs]) => (
          <div key={role} className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <span className={`w-3 h-3 bg-${roleColors[role as RoleFamily]}-600 rounded-full mr-2`}></span>
              {role} Requisitions
            </h2>

            {reqs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reqs.map(req => (
                  <div
                    key={req.reqId}
                    onClick={() => navigate(`/slate/${req.reqId}`)}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="mb-3">
                      <h3 className="font-semibold text-gray-900">{req.title}</h3>
                      <p className="text-sm text-gray-600">
                        {req.city}, {req.state}
                      </p>
                    </div>

                    <div className="text-sm text-gray-500 space-y-1">
                      <p>Job ID: {req.jobId}</p>
                      <p>Posted: {req.postedDate}</p>
                      {req.salaryRange && (
                        <p>
                          ${req.salaryRange.min.toLocaleString()} - ${req.salaryRange.max.toLocaleString()}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex justify-between items-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${roleColors[role as RoleFamily]}-100 text-${roleColors[role as RoleFamily]}-800`}>
                        {req.category}
                      </span>
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        Open Slate →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 italic">No requisitions in this category</p>
            )}
          </div>
        ))}

        {/* Quick Links */}
        <div className="mt-12 grid grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/deliveries')}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow text-left"
          >
            <h3 className="font-semibold text-gray-900 mb-1">Deliveries Log</h3>
            <p className="text-sm text-gray-600">View all sent slates and snapshots</p>
          </button>

          <button
            onClick={() => navigate('/scheduling-links')}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow text-left"
          >
            <h3 className="font-semibold text-gray-900 mb-1">Scheduling Links</h3>
            <p className="text-sm text-gray-600">Track interview scheduling status</p>
          </button>

          <button
            onClick={() => navigate('/settings')}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow text-left"
          >
            <h3 className="font-semibold text-gray-900 mb-1">Settings</h3>
            <p className="text-sm text-gray-600">Configure application settings</p>
          </button>
        </div>
      </main>
    </div>
  );
}