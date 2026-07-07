'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageSquare, Search, FileText, CheckSquare, Sparkles, Shield, Users, Trophy } from 'lucide-react';

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100 } },
  };

  const features = [
    {
      title: 'AI Civic Assistant',
      description: 'Ask questions about government procedures (Passport, PAN, Aadhaar) and receive step-by-step application instructions instantly.',
      icon: MessageSquare,
      link: '/assistant',
      cta: 'Chat with AI',
      color: 'from-orange-500 to-amber-500',
    },
    {
      title: 'Scheme Finder',
      description: 'Find personalized central and state government schemes tailored to your age, occupation, income, and education profile.',
      icon: Search,
      link: '/schemes',
      cta: 'Discover Schemes',
      color: 'from-blue-600 to-indigo-600',
    },
    {
      title: 'Report Civic Issues',
      description: 'Report local grievances (road damage, street lights, garbage) and let our AI categorize the issue automatically.',
      icon: FileText,
      link: '/report',
      cta: 'File Complaint',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      title: 'Tracking Dashboard',
      description: 'Monitor the status of your reported complaints in real-time, filtered by urgency and category, inside a modern tracker.',
      icon: CheckSquare,
      link: '/complaints',
      cta: 'Track Status',
      color: 'from-slate-700 to-slate-900',
    },
  ];

  const stats = [
    { label: 'Total Complaints Resolved', value: '14,800+', icon: Trophy, color: 'text-orange-500' },
    { label: 'Active Citizen Users', value: '1.2 Million', icon: Users, color: 'text-blue-600' },
    { label: 'AI Responses Generated', value: '3.4 Million', icon: Sparkles, color: 'text-emerald-600' },
    { label: 'State Jurisdictions Covered', value: '28 States & UTs', icon: Shield, color: 'text-indigo-600' },
  ];

  return (
    <div className="space-y-20 py-8 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-[-10%] left-[-20%] w-[500px] h-[500px] rounded-full bg-orange-200/20 blur-3xl -z-10 dark:bg-orange-950/10" />
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-200/20 blur-3xl -z-10 dark:bg-emerald-950/10" />
      <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] rounded-full bg-blue-200/20 blur-3xl -z-10 dark:bg-blue-950/10" />

      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6 pt-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold dark:bg-blue-950/30 dark:border-blue-900/50 dark:text-blue-400"
        >
          <Sparkles className="w-3.5 h-3.5" /> AI-Powered Citizen Platform
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight"
        >
          Empowering Indian Citizens Through{' '}
          <span className="bg-gradient-to-r from-orange-500 via-blue-600 to-emerald-600 bg-clip-text text-transparent dark:from-orange-400 dark:via-blue-400 dark:to-emerald-400">
            Smart Governance
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
        >
          Smart Bharat is a premium AI-driven civic companion designed to bridge the gap between citizens and administration. Get instant document help, search welfare schemes, and report local civic problems in seconds.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-4 pt-4"
        >
          <Link
            href="/assistant"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 text-white font-semibold shadow-md shadow-orange-500/10 hover:shadow-lg hover:shadow-orange-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            Ask AI Assistant
          </Link>
          <Link
            href="/report"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            Report Civic Issue
          </Link>
          <Link
            href="/schemes"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            Find Schemes
          </Link>
        </motion.div>
      </section>

      {/* Feature Cards Grid */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight">Interactive Modules</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Click on any module below to start exploring our smart civic utilities.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group flex flex-col justify-between p-6 rounded-2xl border border-slate-200/80 bg-white/50 backdrop-blur-md shadow-sm hover:shadow-md hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/50 dark:hover:border-slate-700 transition-all duration-300"
            >
              <div className="space-y-4">
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} text-white shadow-md`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
              <div className="pt-6">
                <Link
                  href={feature.link}
                  className="w-full text-center flex items-center justify-center py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {feature.cta}
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Statistics Section */}
      <section className="p-8 sm:p-12 rounded-3xl border border-slate-200/60 bg-white/30 backdrop-blur-md dark:border-slate-800/60 dark:bg-slate-900/30">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col items-center text-center space-y-2">
              <div className={`p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/50 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">{stat.value}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
