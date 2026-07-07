'use client';

import React, { useState } from 'react';
import { Search, Landmark, FileText, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/components/ui/Toast';

interface Scheme {
  name: string;
  benefits: string;
  eligibility: string;
  documents: string;
  advice: string;
}

export default function SchemesPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [searched, setSearched] = useState(false);

  // Form states
  const [age, setAge] = useState<number | ''>('');
  const [gender, setGender] = useState('Male');
  const [occupation, setOccupation] = useState('Student');
  const [income, setIncome] = useState<number | ''>('');
  const [state, setState] = useState('Delhi');
  const [education, setEducation] = useState('Under Graduate');

  const states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 
    'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry'
  ];

  const occupations = [
    'Student', 'Farmer', 'Self Employed', 'Unemployed', 'Private Sector Employee', 
    'Government Employee', 'Daily Wage Worker', 'Housewife', 'Retired'
  ];

  const educationLevels = [
    'Below 10th', '10th Pass', '12th Pass', 'Under Graduate', 'Post Graduate', 'Diploma/Vocational'
  ];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!age || age <= 0 || age > 120) {
      toast.warning('Please enter a valid age between 1 and 120.');
      return;
    }
    if (income === '' || income < 0) {
      toast.warning('Please enter a valid annual income.');
      return;
    }

    setLoading(true);
    setSearched(true);
    setSchemes([]);

    try {
      const res = await fetch('/api/schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ age, gender, occupation, income, state, education }),
      });

      if (!res.ok) {
        throw new Error('Failed to fetch recommendations');
      }

      const data = await res.json();
      setSchemes(data.schemes || []);
      
      if (data.schemes && data.schemes.length > 0) {
        toast.success(`Successfully discovered ${data.schemes.length} schemes!`);
      } else {
        toast.info('No schemes found for this exact profile.');
      }
    } catch (err) {
      toast.error('Failed to query schemes. Using offline list.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Title */}
      <div className="border-b border-slate-200/50 pb-4 dark:border-slate-800/50">
        <h1 className="text-2xl font-bold tracking-tight">Government Scheme Finder</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Input your demographic profile and let Gemini AI recommend the most relevant welfare schemes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Form Panel */}
        <div className="lg:col-span-1 p-6 rounded-2xl border border-slate-200/80 bg-white/50 dark:border-slate-800/80 dark:bg-slate-900/40 backdrop-blur-md shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4 flex items-center gap-1.5">
            <Landmark className="w-4 h-4 text-orange-500" /> Demographic Profile
          </h2>

          <form onSubmit={handleSearch} className="space-y-4">
            {/* Age */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Age (Years)</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value === '' ? '' : parseInt(e.target.value))}
                placeholder="e.g. 24"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 transition-colors"
                required
              />
            </div>

            {/* Gender */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Gender</label>
              <div className="grid grid-cols-3 gap-2">
                {['Male', 'Female', 'Other'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                      gender === g 
                        ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400' 
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Occupation */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Occupation</label>
              <select
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 transition-colors"
              >
                {occupations.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            {/* Annual Income */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Annual Income (INR)</label>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value === '' ? '' : parseInt(e.target.value))}
                placeholder="e.g. 250000"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 transition-colors"
                required
              />
            </div>

            {/* State */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">State / UT</label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 scrollbar transition-colors"
              >
                {states.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Education */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Education Level</label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 transition-colors"
              >
                {educationLevels.map((el) => (
                  <option key={el} value={el}>{el}</option>
                ))}
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-500/10 hover:shadow-lg disabled:opacity-50 transition-all duration-200"
            >
              <Search className="w-4 h-4" /> Recommend Schemes
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {loading ? (
              // Loading State Skeletons
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {[1, 2].map((idx) => (
                  <div key={idx} className="p-6 rounded-2xl border border-slate-200/50 bg-white animate-pulse space-y-4 dark:border-slate-800/50 dark:bg-slate-900/20">
                    <div className="h-5 w-1/3 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded" />
                  </div>
                ))}
              </motion.div>
            ) : schemes.length > 0 ? (
              // Scheme Cards List
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-500" /> Recommended for You
                  </h2>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full dark:bg-emerald-950/30 dark:border-emerald-900/50 dark:text-emerald-400">
                    AI Curated
                  </span>
                </div>

                {schemes.map((scheme, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-6 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/40 shadow-sm relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 via-blue-500 to-emerald-500" />

                    <div className="space-y-4">
                      {/* Name */}
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-start gap-2">
                        <Landmark className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        {scheme.name}
                      </h3>

                      {/* Benefits & Eligibility Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/60">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Benefits
                          </h4>
                          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{scheme.benefits}</p>
                        </div>

                        <div className="space-y-1.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/60">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                            <HelpCircle className="w-3.5 h-3.5 text-blue-500" /> Eligibility
                          </h4>
                          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{scheme.eligibility}</p>
                        </div>
                      </div>

                      {/* Required Documents */}
                      <div className="space-y-1.5">
                        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-amber-500" /> Required Documents
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pl-4 border-l border-amber-300">
                          {scheme.documents}
                        </p>
                      </div>

                      {/* Advice */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-850/60">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1 mb-1">
                          Official Application Advice
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pl-4 border-l border-blue-500">
                          {scheme.advice}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : searched ? (
              // Empty State
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16 p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800"
              >
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <Landmark className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-700 dark:text-slate-350">No schemes found</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                  We could not match any standard schemes to your profile settings. Adjust your annual income or occupation and search again.
                </p>
              </motion.div>
            ) : (
              // Initial Prompt state
              <motion.div
                key="initial"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16 p-6 rounded-2xl border border-dashed border-slate-200 bg-white/20 dark:border-slate-850"
              >
                <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-500 flex items-center justify-center mx-auto mb-4 animate-pulse">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200">Awaiting Profile Input</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                  Fill in your details in the demographic panel and click &quot;Recommend Schemes&quot; to invoke Gemini AI.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
