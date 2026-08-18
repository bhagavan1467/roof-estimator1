'use client';

import React, { useState, useEffect } from 'react';
import { Lead } from '@/lib/types';
import {
  Download,
  Search,
  Users,
  Calendar,
  Phone,
  Mail,
  Eye,
  X,
  FileSpreadsheet,
  CheckCircle,
  Clock,
} from 'lucide-react';

export const LeadsTable: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/owner/leads');
      if (res.ok) {
        const data = await res.json();
        setLeads(data);
      }
    } catch (err) {
      console.error('Failed to fetch leads:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    window.open('/api/owner/export-csv', '_blank');
  };

  const filteredLeads = leads.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.includes(search) ||
      l.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-brand-50 text-brand-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">Captured Leads ({leads.length})</h3>
            <p className="text-xs text-slate-500">
              Homeowners who completed the estimator survey.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads by name, phone..."
              className="pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none w-56 sm:w-64"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Export CSV Button (Stretch Goal #2) */}
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export to CSV
          </button>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-slate-500 animate-pulse font-medium">
            Loading captured leads data...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            No leads match your search criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider">
                  <th className="p-4">Lead ID</th>
                  <th className="p-4">Date Captured</th>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Contact Details</th>
                  <th className="p-4">Config Ver</th>
                  <th className="p-4">Estimate Range</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-800">{lead.id}</td>
                    <td className="p-4 text-slate-500 whitespace-nowrap">
                      {new Date(lead.captured_at).toLocaleDateString()} &bull;{' '}
                      {new Date(lead.captured_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-4 font-bold text-slate-900">{lead.name}</td>
                    <td className="p-4 space-y-0.5">
                      <div className="flex items-center gap-1 text-slate-700 font-medium">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {lead.phone}
                      </div>
                      <div className="flex items-center gap-1 text-slate-500">
                        <Mail className="w-3 h-3 text-slate-400" />
                        {lead.email}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded">
                        v{lead.config_version}
                      </span>
                    </td>
                    <td className="p-4 font-extrabold text-emerald-700 whitespace-nowrap text-sm">
                      ${lead.estimate_low.toLocaleString()} &ndash; ${lead.estimate_high.toLocaleString()}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold rounded-lg transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Answers
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Answer Breakdown Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-fadeIn">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-brand-600">
                  {selectedLead.id} &bull; Config v{selectedLead.config_version}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedLead.name}</h3>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Phone:</span>
                <span className="font-semibold text-slate-900">{selectedLead.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email:</span>
                <span className="font-semibold text-slate-900">{selectedLead.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Captured At:</span>
                <span className="font-semibold text-slate-900">
                  {new Date(selectedLead.captured_at).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200 font-bold text-emerald-700">
                <span>Calculated Estimate:</span>
                <span>
                  ${selectedLead.estimate_low.toLocaleString()} &ndash; ${selectedLead.estimate_high.toLocaleString()}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Survey Answers Submitted
              </h4>
              <div className="space-y-1.5">
                {Object.entries(selectedLead.answers).map(([key, val]) => (
                  <div
                    key={key}
                    className="flex justify-between items-center p-2.5 bg-white border border-slate-200 rounded-lg text-xs"
                  >
                    <span className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                      {String(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedLead(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
