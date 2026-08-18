'use client';

import React, { useState, useEffect } from 'react';
import { ConfigHistoryEntry } from '@/lib/types';
import { History, X, Calendar, User, Clock, FileJson } from 'lucide-react';

interface VersionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [history, setHistory] = useState<ConfigHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<ConfigHistoryEntry | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchHistory();
    }
  }, [isOpen]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/owner/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn">
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-brand-600" />
            <h3 className="text-lg font-bold text-slate-900">
              Pricing Configuration Version Audit Log
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-slate-500 animate-pulse">
              Loading configuration audit log...
            </div>
          ) : history.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No version history records found.</p>
          ) : (
            <div className="space-y-3">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="border border-slate-200 rounded-xl p-4 hover:border-brand-300 transition-all bg-white shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="bg-brand-100 text-brand-800 text-xs font-extrabold px-2.5 py-1 rounded-md">
                        Version {entry.config_version}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(entry.changed_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 flex items-center gap-1 font-medium">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      Updated by {entry.changed_by}
                    </div>
                  </div>

                  <p className="text-sm font-medium text-slate-800 mt-2.5">
                    {entry.description}
                  </p>

                  <button
                    onClick={() =>
                      setSelectedEntry(selectedEntry?.id === entry.id ? null : entry)
                    }
                    className="mt-3 text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1"
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    {selectedEntry?.id === entry.id ? 'Hide Configuration Snapshot' : 'View Full Snapshot JSON'}
                  </button>

                  {selectedEntry?.id === entry.id && (
                    <pre className="mt-3 p-3 bg-slate-900 text-emerald-400 text-xs rounded-lg overflow-x-auto max-h-60">
                      {JSON.stringify(entry.snapshot, null, 2)}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 text-white font-semibold text-sm rounded-xl hover:bg-slate-900 transition-all"
          >
            Close History
          </button>
        </div>
      </div>
    </div>
  );
};
