'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ConfigEditor } from '@/components/ConfigEditor';
import { LeadsTable } from '@/components/LeadsTable';
import {
  Building2,
  Sliders,
  Users,
  LogOut,
  ExternalLink,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';

export default function OwnerDashboardPage() {
  const [activeTab, setActiveTab] = useState<'config' | 'leads'>('config');
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/owner/config');
      if (res.status === 401) {
        router.push('/owner/login');
      } else {
        setAuthenticated(true);
      }
    } catch (err) {
      router.push('/owner/login');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/owner/login');
  };

  if (authenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500 font-medium animate-pulse">
        Verifying security credentials...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/60 pb-16">
      {/* Top Navbar */}
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-500 text-white rounded-xl flex items-center justify-center font-black text-lg">
              N
            </div>
            <div>
              <h1 className="font-extrabold text-sm sm:text-base leading-none text-white">
                Northline Roofing Management Panel
              </h1>
              <span className="text-[11px] text-slate-400">Welcome, Dale Whitmore & Marcus</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Live Estimator Tool
            </a>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 bg-rose-900/60 hover:bg-rose-900 text-rose-200 text-xs font-semibold rounded-lg border border-rose-700/50 transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 gap-2 bg-white p-1.5 rounded-2xl border shadow-sm">
          <button
            onClick={() => setActiveTab('config')}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'config'
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Pricing Rates & Questions Editor
          </button>
          <button
            onClick={() => setActiveTab('leads')}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'leads'
                ? 'bg-brand-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" />
            Captured Leads Explorer
          </button>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'config' && <ConfigEditor />}
          {activeTab === 'leads' && <LeadsTable />}
        </div>
      </main>
    </div>
  );
}
