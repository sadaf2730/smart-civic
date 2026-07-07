import React from 'react';
import Link from 'next/link';
import { Landmark, Mail, Phone, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/50 bg-slate-50 dark:border-slate-800/50 dark:bg-slate-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1: Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-tr from-orange-500 via-blue-600 to-emerald-600 text-white">
                <Landmark className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-orange-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent dark:from-orange-500 dark:via-blue-400 dark:to-emerald-500">
                Smart Bharat
              </span>
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Empowering Indian citizens with cutting-edge AI assistance, automated civic reporting, and intelligent scheme discovery. 
            </p>
          </div>

          {/* Column 2: Portals */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
              Official Portals
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://india.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                >
                  National Portal of India <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://mygov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                >
                  MyGov Citizen Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://pgportal.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                >
                  CPGRAMS PGPortal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
              Support & Helpdesk
            </h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>support@smartbharat-ai.gov.in</span>
              </li>
              <li className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Phone className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>1800-11-2026 (Toll Free)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            &copy; {new Date().getFullYear()} Smart Bharat AI Civic Companion. Developed as a production Hackathon MVP.
          </p>
          <div className="flex gap-4">
            <Link href="/" className="text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300">
              Privacy Policy
            </Link>
            <Link href="/" className="text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
