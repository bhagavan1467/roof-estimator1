'use client';

import React, { useState, useEffect } from 'react';
import { AppConfig, Question, QuestionOption } from '@/lib/types';
import { VersionHistoryModal } from './VersionHistoryModal';
import { NewQuestionModal } from './NewQuestionModal';
import {
  Save,
  PlusCircle,
  History,
  Send,
  Eye,
  EyeOff,
  Sliders,
  DollarSign,
  Layers,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

export const ConfigEditor: React.FC = () => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changeDescription, setChangeDescription] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modals
  const [historyOpen, setHistoryOpen] = useState(false);
  const [newQuestionOpen, setNewQuestionOpen] = useState(false);

  // Webhook Test
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [webhookResult, setWebhookResult] = useState<string | null>(null);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/owner/config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
      } else {
        setMessage({ type: 'error', text: 'Failed to load configuration.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server connection error.' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-slate-500 animate-pulse font-medium">
        Loading pricing & question configuration...
      </div>
    );
  }

  if (!config) {
    return (
      <div className="p-6 bg-rose-50 text-rose-700 rounded-xl text-center font-semibold">
        Failed to load owner configuration.
      </div>
    );
  }

  const handleToggleQuestionActive = (key: string) => {
    if (!config) return;
    const updated = config.questions.map((q) =>
      q.key === key ? { ...q, active: !q.active } : q
    );
    setConfig({ ...config, questions: updated });
  };

  const handleQuestionLabelChange = (key: string, label: string) => {
    if (!config) return;
    const updated = config.questions.map((q) => (q.key === key ? { ...q, label } : q));
    setConfig({ ...config, questions: updated });
  };

  const handleOptionFieldChange = (
    qKey: string,
    optValue: string,
    field: keyof QuestionOption,
    val: any
  ) => {
    if (!config) return;
    const updatedQuestions = config.questions.map((q) => {
      if (q.key !== qKey || !q.options) return q;
      const updatedOpts = q.options.map((opt) => {
        if (String(opt.value) !== String(optValue)) return opt;
        return { ...opt, [field]: val === '' ? undefined : val };
      });
      return { ...q, options: updatedOpts };
    });
    setConfig({ ...config, questions: updatedQuestions });
  };

  const handleModifierChange = (field: keyof AppConfig['modifiers'], val: number) => {
    if (!config) return;
    setConfig({
      ...config,
      modifiers: { ...config.modifiers, [field]: val },
    });
  };

  const handleSaveConfig = async () => {
    if (!config) return;
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/owner/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config,
          description: changeDescription || 'Owner configuration update',
          updated_by: 'Dale Whitmore',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save changes');

      setConfig(data.config);
      setChangeDescription('');
      setMessage({
        type: 'success',
        text: `Configuration updated to Version ${data.config.config_version} successfully! Live tool updated in real time.`,
      });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to save configuration' });
    } finally {
      setSaving(false);
    }
  };

  const handleTestWebhook = async () => {
    if (!config?.webhook_url) {
      setWebhookResult('Please set a Webhook URL first.');
      return;
    }
    setTestingWebhook(true);
    setWebhookResult(null);

    try {
      const res = await fetch('/api/owner/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhook_url: config.webhook_url }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setWebhookResult(`Webhook Ping Success! Server returned status HTTP ${data.status}.`);
      } else {
        setWebhookResult(`Webhook Ping Failed: ${data.error || data.statusText || 'Error'}`);
      }
    } catch (err: any) {
      setWebhookResult(`Connection Error: ${err.message}`);
    } finally {
      setTestingWebhook(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/20 text-emerald-300 text-xs font-extrabold px-2.5 py-1 rounded-full border border-emerald-500/30">
              Live Config v{config.config_version}
            </span>
            <span className="text-xs text-slate-400">
              Last updated {new Date(config.updated_at || Date.now()).toLocaleDateString()}
            </span>
          </div>
          <h2 className="text-2xl font-bold mt-1 text-white">Pricing & Estimator Settings</h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Changes saved here take effect immediately on the live homeowner calculator without site downtime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setHistoryOpen(true)}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <History className="w-4 h-4 text-brand-400" />
            Audit History
          </button>
          <button
            onClick={() => setNewQuestionOpen(true)}
            className="px-3.5 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            Add New Question
          </button>
        </div>
      </div>

      {/* Message Notifications */}
      {message && (
        <div
          className={`p-4 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm ${
            message.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-600" />
          )}
          {message.text}
        </div>
      )}

      {/* Section 1: Global Business Modifiers */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Sliders className="w-5 h-5 text-brand-600" />
          <h3 className="font-bold text-slate-900 text-lg">Global Pricing Modifiers</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Material Waste Factor
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0"
                max="0.5"
                value={config.modifiers.waste_factor}
                onChange={(e) => handleModifierChange('waste_factor', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none font-semibold text-slate-900"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                ({(config.modifiers.waste_factor * 100).toFixed(0)}% extra)
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Buffer added to roof area for cuts & ridge caps.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Permit & Administrative Flat Fee ($)
            </label>
            <input
              type="number"
              value={config.modifiers.permit_flat_fee}
              onChange={(e) => handleModifierChange('permit_flat_fee', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none font-semibold text-slate-900"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Fixed city inspection fee included in every estimate.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Estimate Range Spread (&plusmn;%)
            </label>
            <input
              type="number"
              value={config.modifiers.range_spread_pct}
              onChange={(e) => handleModifierChange('range_spread_pct', parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none font-semibold text-slate-900"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Percentage spread for low/high customer range.
            </p>
          </div>
        </div>
      </div>

      {/* Section 2: Questions & Rates Editor */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-600" />
            <h3 className="font-bold text-slate-900 text-lg">
              Active Questions, Rates & Multipliers
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            {config.questions.length} Questions Configured
          </span>
        </div>

        <div className="space-y-6">
          {config.questions.map((q, idx) => (
            <div
              key={q.key}
              className={`border rounded-2xl p-5 transition-all ${
                q.active
                  ? 'border-slate-200 bg-slate-50/50 shadow-sm'
                  : 'border-amber-200 bg-amber-50/40 opacity-75'
              }`}
            >
              {/* Question Top Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-3">
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-7 h-7 rounded-full bg-brand-100 text-brand-800 text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={q.label}
                    onChange={(e) => handleQuestionLabelChange(q.key, e.target.value)}
                    className="flex-1 px-3 py-1.5 text-base font-bold text-slate-900 border border-transparent hover:border-slate-300 focus:border-brand-500 rounded-lg outline-none bg-transparent"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded bg-slate-200 text-slate-700">
                    Key: {q.key} ({q.type})
                  </span>

                  <button
                    type="button"
                    onClick={() => handleToggleQuestionActive(q.key)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1.5 ${
                      q.active
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                        : 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                    }`}
                  >
                    {q.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {q.active ? 'Active' : 'Disabled (Hidden)'}
                  </button>
                </div>
              </div>

              {/* Options Table for Select Questions */}
              {q.type === 'select' && q.options && (
                <div className="mt-4 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                    Options & Price Rates
                  </span>

                  <div className="grid grid-cols-1 gap-2.5">
                    {q.options.map((opt) => (
                      <div
                        key={opt.value}
                        className="bg-white p-3.5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                      >
                        <div className="sm:col-span-5">
                          <label className="text-[10px] font-semibold text-slate-400 block">Option Label</label>
                          <input
                            type="text"
                            value={opt.label}
                            onChange={(e) =>
                              handleOptionFieldChange(q.key, opt.value, 'label', e.target.value)
                            }
                            className="w-full px-2.5 py-1 text-xs font-semibold rounded border border-slate-300"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-semibold text-slate-400 block">
                            Rate/sqft ($)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={opt.rate_per_sqft !== undefined ? opt.rate_per_sqft : ''}
                            onChange={(e) =>
                              handleOptionFieldChange(
                                q.key,
                                opt.value,
                                'rate_per_sqft',
                                e.target.value !== '' ? parseFloat(e.target.value) : undefined
                              )
                            }
                            placeholder="&mdash;"
                            className="w-full px-2 py-1 text-xs rounded border border-slate-300 font-mono"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-semibold text-slate-400 block">
                            Multiplier (1.0 = baseline)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={opt.multiplier !== undefined ? opt.multiplier : ''}
                            onChange={(e) =>
                              handleOptionFieldChange(
                                q.key,
                                opt.value,
                                'multiplier',
                                e.target.value !== '' ? parseFloat(e.target.value) : undefined
                              )
                            }
                            placeholder="1.0"
                            className="w-full px-2 py-1 text-xs rounded border border-slate-300 font-mono"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="text-[10px] font-semibold text-slate-400 block">
                            Tear-off Labor/sqft ($)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={
                              opt.tear_off_per_sqft !== undefined ? opt.tear_off_per_sqft : ''
                            }
                            onChange={(e) =>
                              handleOptionFieldChange(
                                q.key,
                                opt.value,
                                'tear_off_per_sqft',
                                e.target.value !== '' ? parseFloat(e.target.value) : undefined
                              )
                            }
                            placeholder="&mdash;"
                            className="w-full px-2 py-1 text-xs rounded border border-slate-300 font-mono"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Number question info */}
              {q.type === 'number' && (
                <div className="mt-3 text-xs text-slate-500 bg-white p-3 rounded-xl border border-slate-200 flex justify-between">
                  <span>Unit: <strong className="text-slate-800">{q.unit}</strong></span>
                  <span>Min Allowed: <strong className="text-slate-800">{q.min}</strong></span>
                  <span>Max Allowed: <strong className="text-slate-800">{q.max?.toLocaleString()}</strong></span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Webhook Setup (Stretch Goal #3) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Send className="w-5 h-5 text-brand-600" />
          <h3 className="font-bold text-slate-900 text-lg">Outbound Lead Webhook (Integration)</h3>
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Webhook URL Endpoint
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={config.webhook_url || ''}
              onChange={(e) => setConfig({ ...config, webhook_url: e.target.value })}
              placeholder="https://hooks.zapier.com/hooks/catch/..."
              className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none font-mono"
            />
            <button
              type="button"
              onClick={handleTestWebhook}
              disabled={testingWebhook}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-xl transition-all flex items-center gap-1.5"
            >
              {testingWebhook ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5 text-brand-400" />
              )}
              Test Webhook Ping
            </button>
          </div>

          {webhookResult && (
            <div className="p-3 bg-slate-900 text-emerald-400 text-xs font-mono rounded-xl">
              {webhookResult}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Save Bar */}
      <div className="sticky bottom-4 bg-slate-900 text-white p-4 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-700">
        <div className="flex-1 w-full">
          <input
            type="text"
            value={changeDescription}
            onChange={(e) => setChangeDescription(e.target.value)}
            placeholder="Reason for change (e.g. Dale updated asphalt rates due to distributor cost increase)..."
            className="w-full px-4 py-2.5 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-400 outline-none focus:border-brand-500"
          />
        </div>

        <button
          onClick={handleSaveConfig}
          disabled={saving}
          className="w-full sm:w-auto px-8 py-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
        >
          {saving ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Publish Live Config Changes
        </button>
      </div>

      {/* Modals */}
      <VersionHistoryModal isOpen={historyOpen} onClose={() => setHistoryOpen(false)} />
      <NewQuestionModal
        isOpen={newQuestionOpen}
        onClose={() => setNewQuestionOpen(false)}
        onQuestionAdded={fetchConfig}
      />
    </div>
  );
};
