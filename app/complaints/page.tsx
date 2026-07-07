'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Landmark, MapPin, Calendar, X, ImageIcon, Info, Grid, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getComplaints, Complaint } from '@/lib/supabase';
import { useToast } from '@/components/ui/Toast';

export default function ComplaintsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  
  // Detail Modal state
  const [activeComplaint, setActiveComplaint] = useState<Complaint | null>(null);

  const categories = ['All', 'Garbage', 'Road Damage', 'Water Leakage', 'Electricity', 'Drainage', 'Street Light', 'Public Safety', 'Other'];
  const statuses = ['All', 'Submitted', 'Assigned', 'In Progress', 'Resolved'];

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getComplaints();
      setComplaints(data);
    } catch (err) {
      toast.error('Failed to load complaints. Please refresh the page.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const filtered = complaints.filter((c) => {
    const matchesSearch = 
      c.title.toLowerCase().includes(search.toLowerCase()) || 
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.location.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || c.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusStyle = (status: Complaint['status']) => {
    switch (status) {
      case 'Submitted':
        return 'bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-950/30 dark:border-orange-900/50 dark:text-orange-400';
      case 'Assigned':
        return 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/30 dark:border-blue-900/50 dark:text-blue-400';
      case 'In Progress':
        return 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-950/30 dark:border-purple-900/50 dark:text-purple-400';
      case 'Resolved':
        return 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-900/50 dark:text-emerald-400';
      default:
        return 'bg-slate-50 border-slate-200 text-slate-750 dark:bg-slate-900/30 dark:border-slate-800';
    }
  };

  const getStatusDot = (status: Complaint['status']) => {
    switch (status) {
      case 'Submitted': return 'bg-orange-500';
      case 'Assigned': return 'bg-blue-500';
      case 'In Progress': return 'bg-purple-500';
      case 'Resolved': return 'bg-emerald-500';
      default: return 'bg-slate-500';
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/50 pb-4 dark:border-slate-800/50 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Citizen Tracking Dashboard</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Browse, search, and monitor status updates on complaints filed in your area.
          </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Grid/Table layout toggler */}
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg border transition-colors ${viewMode === 'grid' ? 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 dark:bg-slate-900 dark:border-slate-800'}`}
            title="Grid View"
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-2 rounded-lg border transition-colors ${viewMode === 'table' ? 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 dark:bg-slate-900 dark:border-slate-800'}`}
            title="Table View"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-4 rounded-2xl border border-slate-200/80 bg-white/50 dark:border-slate-800/80 dark:bg-slate-900/40 backdrop-blur-md shadow-sm">
        {/* Search */}
        <div className="relative w-full md:max-w-xs flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm focus-within:border-blue-500 transition-colors">
          <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
          <input
            type="text"
            placeholder="Search complaints or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent border-0 outline-none placeholder-slate-400 text-slate-700 dark:text-slate-250"
          />
        </div>

        {/* Filters dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Category */}
          <div className="flex items-center gap-1.5 flex-1 md:flex-none">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 w-full"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="flex items-center gap-1.5 flex-1 md:flex-none">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 w-full"
            >
              {statuses.map((stat) => (
                <option key={stat} value={stat}>{stat === 'All' ? 'All Statuses' : stat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Complaints Display Grid / Table */}
      {loading ? (
        // Loading Cards Skeletons
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="p-5 rounded-2xl border border-slate-200 bg-white animate-pulse space-y-4 dark:border-slate-800 dark:bg-slate-900/20">
              <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              <div className="h-5 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 w-1/3 bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        viewMode === 'grid' ? (
          /* Grid View layout */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((c) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col justify-between border border-slate-200 bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-350 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700 cursor-pointer group transition-all duration-300"
                onClick={() => setActiveComplaint(c)}
              >
                {/* Evidence Image */}
                <div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.image_url}
                    alt={c.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold tracking-wider rounded-full border shadow-sm backdrop-blur-md bg-white/95 dark:bg-slate-950/90 text-slate-800 dark:text-white">
                    <Landmark className="w-3 h-3 text-blue-500" /> {c.category}
                  </div>
                </div>

                {/* Card details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {c.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {c.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-[11px] text-slate-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="line-clamp-1">{c.location}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{new Date(c.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      
                      <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${getStatusStyle(c.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(c.status)}`} />
                        {c.status}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Table View layout */
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white/50 dark:bg-slate-900/40 backdrop-blur-md shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-950/20">
                  <th className="p-4">Complaint</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-slate-150 dark:divide-slate-850">
                {filtered.map((c) => (
                  <tr 
                    key={c.id}
                    className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 cursor-pointer transition-colors"
                    onClick={() => setActiveComplaint(c)}
                  >
                    <td className="p-4 max-w-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.image_url} alt={c.title} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white line-clamp-1">{c.title}</div>
                          <div className="text-[10px] text-slate-400 line-clamp-1">{c.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-slate-600 dark:text-slate-350">{c.category}</td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 max-w-[150px] truncate">{c.location}</td>
                    <td className="p-4">
                      <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${getStatusStyle(c.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(c.status)}`} />
                        {c.status}
                      </div>
                    </td>
                    <td className="p-4 text-slate-400">{new Date(c.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveComplaint(c);
                        }}
                        className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 font-semibold"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        // Empty State
        <div className="text-center py-16 p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <ImageIcon className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-700 dark:text-slate-300">No issues found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            No complaints matches the current filters or search terms. Link with different filters or report a new civic issue.
          </p>
        </div>
      )}

      {/* Details Modal */}
      <AnimatePresence>
        {activeComplaint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setActiveComplaint(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Image Banner */}
              <div className="relative h-56 bg-slate-100 dark:bg-slate-850">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeComplaint.image_url}
                  alt={activeComplaint.title}
                  className="w-full h-full object-cover"
                />
                
                {/* Close Button */}
                <button
                  onClick={() => setActiveComplaint(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/75 text-white backdrop-blur-md transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                
                <div className="absolute bottom-4 left-4 flex items-center gap-1.5 px-3 py-1 text-xs font-bold tracking-wider rounded-full border shadow-sm backdrop-blur-md bg-white/95 dark:bg-slate-950/90 text-slate-800 dark:text-white">
                  <Landmark className="w-3.5 h-3.5 text-blue-500" /> {activeComplaint.category}
                </div>
              </div>

              {/* Content Panel */}
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                      Complaint ID: {activeComplaint.id}
                    </span>
                    <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${getStatusStyle(activeComplaint.status)}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(activeComplaint.status)}`} />
                      {activeComplaint.status}
                    </div>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                    {activeComplaint.title}
                  </h2>
                </div>

                <div className="space-y-1.5 text-xs">
                  <h4 className="font-bold text-slate-700 dark:text-slate-200">Description</h4>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-h-24 overflow-y-auto pr-1 scrollbar">
                    {activeComplaint.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-4 text-xs">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-orange-500" /> Location
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {activeComplaint.location}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-blue-500" /> Date Submitted
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400">
                      {new Date(activeComplaint.created_at).toLocaleDateString([], {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={() => setActiveComplaint(null)}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 text-center transition-colors"
                  >
                    Close Window
                  </button>
                  <button
                    onClick={() => {
                      toast.info(`Checking live agency assignment for ticket ${activeComplaint.id}...`);
                      setTimeout(() => {
                        toast.success('Assigned ward engineer notified. Update sent to registered SMS.');
                      }, 1500);
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-md shadow-blue-500/10 text-center flex items-center justify-center gap-1 transition-colors"
                  >
                    <Info className="w-3.5 h-3.5" /> Query Civic Cell
                  </button>
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
