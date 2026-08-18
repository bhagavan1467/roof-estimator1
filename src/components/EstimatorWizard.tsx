'use client';

import React, { useState, useEffect } from 'react';
import { AppConfig, LeadAnswer, EstimateResult } from '@/lib/types';
import { DynamicQuestion } from './DynamicQuestion';
import {
  Building2,
  ChevronRight,
  ChevronLeft,
  Calculator,
  CheckCircle,
  PhoneCall,
  Mail,
  User,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  MapPin,
  Lock,
} from 'lucide-react';

export const EstimatorWizard: React.FC = () => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Wizard state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [answers, setAnswers] = useState<LeadAnswer>({});
  const [stepErrors, setStepErrors] = useState<{ [key: string]: string }>({});

  // Contact Info state
  const [contact, setContact] = useState({ name: '', phone: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const [estimateResult, setEstimateResult] = useState<EstimateResult | null>(null);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/config');
      if (!res.ok) throw new Error('Failed to load roofing configuration');
      const data: AppConfig = await res.json();
      setConfig(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while connecting to server');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center p-8 space-y-4">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-600 font-medium animate-pulse">
          Loading Northline Roof Estimator Engine...
        </p>
      </div>
    );
  }

  if (error || !config) {
    return (
      <div className="glass-card max-w-lg mx-auto p-8 rounded-2xl text-center space-y-4 my-8">
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto text-xl">
          ⚠️
        </div>
        <h3 className="text-xl font-bold text-slate-900">Configuration Error</h3>
        <p className="text-slate-600 text-sm">{error || 'Could not fetch estimator config.'}</p>
        <button
          onClick={fetchConfig}
          className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-xl transition-all shadow-md"
        >
          Try Again
        </button>
      </div>
    );
  }

  const activeQuestions = config.questions.filter((q) => q.active);
  const totalSteps = activeQuestions.length + 2; // Questions + Contact Info + Result Page

  const currentQuestion = activeQuestions[currentStepIndex];

  const handleAnswerChange = (key: string, value: string | number | boolean) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setStepErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validateCurrentStep = (): boolean => {
    // 1. Question steps validation
    if (currentStepIndex < activeQuestions.length) {
      const q = currentQuestion;
      const val = answers[q.key];

      if (q.required && (val === undefined || val === null || val === '')) {
        setStepErrors({ [q.key]: 'This question is required to continue.' });
        return false;
      }

      if (q.type === 'number' && val !== undefined && val !== '') {
        const numVal = Number(val);
        if (isNaN(numVal)) {
          setStepErrors({ [q.key]: 'Please enter a valid number.' });
          return false;
        }
        if (q.min !== undefined && numVal < q.min) {
          setStepErrors({ [q.key]: `Value must be at least ${q.min} ${q.unit || ''}` });
          return false;
        }
        if (q.max !== undefined && numVal > q.max) {
          setStepErrors({ [q.key]: `Value cannot exceed ${q.max} ${q.unit || ''}` });
          return false;
        }
      }
      return true;
    }

    // 2. Contact Info step validation
    if (currentStepIndex === activeQuestions.length) {
      const errors: { [key: string]: string } = {};
      if (!contact.name.trim()) errors.name = 'Full name is required.';
      if (!contact.phone.trim() || contact.phone.trim().length < 7) {
        errors.phone = 'Valid phone number is required.';
      }
      if (!contact.email.trim() || !contact.email.includes('@')) {
        errors.email = 'Valid email address is required.';
      }

      if (Object.keys(errors).length > 0) {
        setStepErrors(errors);
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = async () => {
    if (!validateCurrentStep()) return;

    if (currentStepIndex === activeQuestions.length) {
      // Final submission step
      await handleSubmitLead();
    } else {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleSubmitLead = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contact.name,
          phone: contact.phone,
          email: contact.email,
          answers,
        }),
      });

      if (!res.ok) throw new Error('Failed to record estimate lead');

      const data = await res.json();
      setEstimateResult(data.estimate);
      setCurrentStepIndex(activeQuestions.length + 1); // Move to results step
    } catch (err: any) {
      setError(err.message || 'Failed to generate cost estimate');
    } finally {
      setSubmitting(false);
    }
  };

  const isContactStep = currentStepIndex === activeQuestions.length;
  const isResultStep = currentStepIndex === activeQuestions.length + 1;

  const progressPct = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Header Badge */}
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold uppercase tracking-wider shadow-sm">
          <Building2 className="w-4 h-4 text-brand-600" />
          <span>{config.business.name} &bull; {config.business.region}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Instant Roof Replacement Cost Calculator
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto">
          Answer a few quick questions to receive a precise, customized estimate range for your roof.
        </p>
      </div>

      {/* Main Glass Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-10 shadow-xl border border-white/60 relative overflow-hidden">
        {/* Top Progress Bar */}
        {!isResultStep && (
          <div className="mb-8 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <span>Step {currentStepIndex + 1} of {totalSteps - 1}</span>
              <span>{progressPct}% Completed</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-500 to-sky-400 transition-all duration-500 ease-out rounded-full"
                style={{ width: `${progressPct}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* STEP 1 to N: Dynamic Questions */}
        {!isContactStep && !isResultStep && currentQuestion && (
          <div className="min-h-[220px]">
            <DynamicQuestion
              question={currentQuestion}
              value={answers[currentQuestion.key]}
              onChange={(val) => handleAnswerChange(currentQuestion.key, val)}
              error={stepErrors[currentQuestion.key]}
            />
          </div>
        )}

        {/* STEP N+1: Contact Information */}
        {isContactStep && (
          <div className="space-y-6 animate-fadeIn min-h-[220px]">
            <div>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-brand-600" />
                Where should we send your official estimate?
              </h3>
              <p className="text-slate-500 text-sm mt-1">
                Enter your details to generate your itemized pricing breakdown.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={contact.name}
                    onChange={(e) => {
                      setContact({ ...contact, name: e.target.value });
                      setStepErrors({ ...stepErrors, name: '' });
                    }}
                    placeholder="e.g. Dale Whitmore"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none text-slate-900"
                  />
                  <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
                {stepErrors.name && (
                  <p className="text-xs text-rose-600 mt-1">{stepErrors.name}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={contact.phone}
                      onChange={(e) => {
                        setContact({ ...contact, phone: e.target.value });
                        setStepErrors({ ...stepErrors, phone: '' });
                      }}
                      placeholder="+1 (614) 555-0199"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none text-slate-900"
                    />
                    <PhoneCall className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                  {stepErrors.phone && (
                    <p className="text-xs text-rose-600 mt-1">{stepErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={contact.email}
                      onChange={(e) => {
                        setContact({ ...contact, email: e.target.value });
                        setStepErrors({ ...stepErrors, email: '' });
                      }}
                      placeholder="homeowner@example.com"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none text-slate-900"
                    />
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                  {stepErrors.email && (
                    <p className="text-xs text-rose-600 mt-1">{stepErrors.email}</p>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                Your contact info is strictly protected and never shared.
              </p>
            </div>
          </div>
        )}

        {/* STEP FINAL: Estimate Results Card */}
        {isResultStep && estimateResult && (
          <div className="space-y-8 animate-fadeIn">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Your Roof Cost Estimate
              </h2>
              <p className="text-slate-600 text-sm max-w-sm mx-auto">
                Prepared for <span className="font-semibold text-slate-900">{contact.name}</span> by {config.business.name}
              </p>
            </div>

            {/* Price Box */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 sm:p-8 text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-32 h-32 bg-brand-500/20 rounded-full blur-2xl"></div>
              
              <span className="text-xs font-bold uppercase tracking-wider text-brand-300 bg-brand-950/60 px-3 py-1 rounded-full border border-brand-700/50">
                Estimated Investment Range
              </span>

              <div className="text-3xl sm:text-5xl font-black tracking-tight my-4 text-white">
                ${estimateResult.estimate_low.toLocaleString()}{' '}
                <span className="text-brand-400 font-light text-2xl sm:text-4xl">&ndash;</span>{' '}
                ${estimateResult.estimate_high.toLocaleString()}
              </div>

              <p className="text-xs text-slate-300">
                Includes material supplies, tear-off labor, disposal fees, and local Columbus permits.
              </p>
            </div>

            {/* Answer Summary Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
              <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider border-b border-slate-200 pb-2">
                Project Summary
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {activeQuestions.map((q) => {
                  const val = answers[q.key];
                  if (val === undefined || val === '') return null;
                  let displayVal = String(val);
                  if (q.type === 'select' && q.options) {
                    const opt = q.options.find((o) => String(o.value) === String(val));
                    if (opt) displayVal = opt.label;
                  }
                  return (
                    <div key={q.key} className="bg-white p-2.5 rounded-lg border border-slate-200">
                      <span className="text-slate-400 block truncate">{q.label}</span>
                      <span className="font-semibold text-slate-900 block truncate mt-0.5">
                        {displayVal} {q.unit || ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={`tel:${contact.phone}`}
                className="flex-1 py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-center shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <PhoneCall className="w-5 h-5" />
                Schedule Free On-Site Inspection
              </a>
              <button
                onClick={() => {
                  setCurrentStepIndex(0);
                  setEstimateResult(null);
                }}
                className="py-3.5 px-5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4 text-slate-500" />
                Start Over
              </button>
            </div>
          </div>
        )}

        {/* Wizard Footer Navigation Controls */}
        {!isResultStep && (
          <div className="flex justify-between items-center pt-8 mt-8 border-t border-slate-200/80">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentStepIndex === 0}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                currentStepIndex === 0
                  ? 'opacity-0 pointer-events-none'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={submitting}
              className="flex items-center gap-2 px-7 py-3 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold text-base rounded-xl shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 transition-all"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Calculating...
                </>
              ) : isContactStep ? (
                <>
                  <Calculator className="w-5 h-5" />
                  Get Cost Estimate
                </>
              ) : (
                <>
                  Next Question
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Footer Branding & Admin Access */}
      <div className="mt-8 text-center text-xs text-slate-500 space-y-2">
        <p>&copy; 2026 {config.business.name}. Serving {config.business.region} & surrounding areas.</p>
        <div>
          <a
            href="/owner/login"
            className="inline-flex items-center gap-1 text-slate-400 hover:text-brand-600 transition-colors font-medium"
          >
            <Lock className="w-3 h-3" />
            Owner & Accounting Access
          </a>
        </div>
      </div>
    </div>
  );
};
