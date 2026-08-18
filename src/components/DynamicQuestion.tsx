'use client';

import React from 'react';
import { Question } from '@/lib/types';
import { CheckCircle2, HelpCircle } from 'lucide-react';

interface DynamicQuestionProps {
  question: Question;
  value: string | number | boolean | undefined;
  onChange: (value: string | number | boolean) => void;
  error?: string;
}

export const DynamicQuestion: React.FC<DynamicQuestionProps> = ({
  question,
  value,
  onChange,
  error,
}) => {
  if (!question.active) return null;

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between">
        <label className="block text-lg font-semibold text-slate-900">
          {question.label}
          {question.required && <span className="text-amber-600 ml-1">*</span>}
        </label>
        {question.unit && (
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-full">
            {question.unit}
          </span>
        )}
      </div>

      {question.type === 'number' && (
        <div className="space-y-2">
          <div className="relative">
            <input
              type="number"
              min={question.min}
              max={question.max}
              value={value !== undefined ? String(value) : ''}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : Number(e.target.value);
                onChange(val);
              }}
              placeholder={`Enter value${question.min !== undefined ? ` (${question.min} - ${question.max || 'max'})` : ''}`}
              className="w-full px-4 py-3.5 text-lg rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all outline-none bg-white text-slate-900 shadow-sm"
            />
            {question.unit && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none">
                {question.unit}
              </span>
            )}
          </div>

          <div className="flex justify-between items-center text-xs text-slate-500 px-1">
            {question.min !== undefined && <span>Min: {question.min.toLocaleString()} {question.unit}</span>}
            {question.max !== undefined && <span>Max: {question.max.toLocaleString()} {question.unit}</span>}
          </div>
        </div>
      )}

      {question.type === 'select' && question.options && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {question.options.map((opt) => {
            const isSelected = String(value) === String(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange(opt.value)}
                className={`relative flex flex-col p-4 rounded-xl text-left border-2 transition-all ${
                  isSelected
                    ? 'border-brand-500 bg-brand-50/70 text-brand-900 shadow-md ring-1 ring-brand-500'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80 text-slate-800'
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="font-semibold text-base leading-tight pr-4">
                    {opt.label}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="w-5 h-5 text-brand-600 flex-shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {question.type === 'boolean' && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Yes', val: true },
            { label: 'No', val: false },
          ].map((opt) => {
            const isSelected = value === opt.val;
            return (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => onChange(opt.val)}
                className={`p-4 rounded-xl font-semibold border-2 transition-all text-center ${
                  isSelected
                    ? 'border-brand-500 bg-brand-50 text-brand-900 shadow-md'
                    : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <p className="text-sm font-medium text-rose-600 flex items-center gap-1.5 animate-pulse">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  );
};
