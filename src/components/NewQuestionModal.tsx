'use client';

import React, { useState } from 'react';
import { Question, QuestionOption } from '@/lib/types';
import { PlusCircle, X, Trash2, HelpCircle } from 'lucide-react';

interface NewQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuestionAdded: () => void;
}

export const NewQuestionModal: React.FC<NewQuestionModalProps> = ({
  isOpen,
  onClose,
  onQuestionAdded,
}) => {
  const [key, setKey] = useState('');
  const [label, setLabel] = useState('');
  const [type, setType] = useState<'select' | 'number' | 'boolean'>('select');
  const [unit, setUnit] = useState('');
  const [required, setRequired] = useState(true);
  const [min, setMin] = useState<number | ''>('');
  const [max, setMax] = useState<number | ''>('');

  const [options, setOptions] = useState<QuestionOption[]>([
    { value: 'option_1', label: 'Option 1', rate_per_sqft: 0, multiplier: 1.0 },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddOption = () => {
    setOptions([
      ...options,
      {
        value: `opt_${Date.now().toString(36)}`,
        label: `Option ${options.length + 1}`,
        rate_per_sqft: 0,
        multiplier: 1.0,
      },
    ]);
  };

  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index: number, field: keyof QuestionOption, val: any) => {
    const updated = [...options];
    updated[index] = { ...updated[index], [field]: val };
    setOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim() || !label.trim()) {
      setError('Key and Label are required.');
      return;
    }

    // Sanitize key
    const sanitizedKey = key.trim().toLowerCase().replace(/\s+/g, '_');

    const newQuestion: Question = {
      key: sanitizedKey,
      label: label.trim(),
      type,
      unit: unit.trim() || undefined,
      required,
      min: min !== '' ? Number(min) : undefined,
      max: max !== '' ? Number(max) : undefined,
      active: true,
      options: type === 'select' ? options : undefined,
    };

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/owner/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: newQuestion }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add question');

      onQuestionAdded();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error adding question');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-brand-600" />
            <h3 className="text-lg font-bold text-slate-900">Add New Estimator Question</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl">
              ⚠️ {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Question Key *
              </label>
              <input
                type="text"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="e.g. gutter_replacement"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none"
                required
              />
              <span className="text-[11px] text-slate-400">Unique internal ID (snake_case)</span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Question Type
              </label>
              <select
                value={type}
                onChange={(e: any) => setType(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="select">Select (Multiple Choice)</option>
                <option value="number">Number Input</option>
                <option value="boolean">Yes / No Toggle</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Customer Question Label *
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Do you require seamless gutter replacement?"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none"
              required
            />
          </div>

          {type === 'number' && (
            <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Unit</label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="sq ft, count, etc."
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Min Value</label>
                <input
                  type="number"
                  value={min}
                  onChange={(e) => setMin(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Max Value</label>
                <input
                  type="number"
                  value={max}
                  onChange={(e) => setMax(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="10000"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>
          )}

          {type === 'select' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Multiple Choice Options & Pricing Impact
                </label>
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1"
                >
                  <PlusCircle className="w-4 h-4" /> Add Option
                </button>
              </div>

              {options.map((opt, i) => (
                <div
                  key={i}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) => handleOptionChange(i, 'label', e.target.value)}
                      placeholder="Display Label"
                      className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 font-semibold"
                    />
                    <input
                      type="text"
                      value={opt.value}
                      onChange={(e) => handleOptionChange(i, 'value', e.target.value)}
                      placeholder="Value key"
                      className="w-28 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300"
                    />
                    {options.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(i)}
                        className="p-1 text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        Rate/sqft ($)
                      </span>
                      <input
                        type="number"
                        step="0.05"
                        value={opt.rate_per_sqft || ''}
                        onChange={(e) =>
                          handleOptionChange(
                            i,
                            'rate_per_sqft',
                            e.target.value ? Number(e.target.value) : undefined
                          )
                        }
                        placeholder="0.00"
                        className="w-full px-2 py-1 text-xs rounded border border-slate-300"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        Multiplier (1.0 = none)
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={opt.multiplier || ''}
                        onChange={(e) =>
                          handleOptionChange(
                            i,
                            'multiplier',
                            e.target.value ? Number(e.target.value) : undefined
                          )
                        }
                        placeholder="1.0"
                        className="w-full px-2 py-1 text-xs rounded border border-slate-300"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        Tear-off/sqft ($)
                      </span>
                      <input
                        type="number"
                        step="0.05"
                        value={opt.tear_off_per_sqft || ''}
                        onChange={(e) =>
                          handleOptionChange(
                            i,
                            'tear_off_per_sqft',
                            e.target.value ? Number(e.target.value) : undefined
                          )
                        }
                        placeholder="0.00"
                        className="w-full px-2 py-1 text-xs rounded border border-slate-300"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Footer Submit */}
          <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold rounded-xl shadow-md transition-all"
            >
              {submitting ? 'Adding...' : 'Add Question & Save Config'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
