'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, MapPin, AlignLeft, FileText, CheckCircle, Sparkles, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { insertComplaint, uploadComplaintImage } from '@/lib/supabase';

export default function ReportPage() {
  const router = useRouter();
  const toast = useToast();
  
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  
  // Image handling
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Basic size validation (limit to 5MB for base64 storage)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB.');
        return;
      }

      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      toast.success('Image selected successfully!');
    }
  };

  const handleGPSLocation = () => {
    if ('geolocation' in navigator) {
      toast.info('Retrieving GPS coordinates...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toFixed(6);
          const lng = position.coords.longitude.toFixed(6);
          setLocation(`GPS: Latitude ${lat}, Longitude ${lng}`);
          toast.success('GPS coordinates retrieved successfully!');
        },
        (error) => {
          console.warn('Geolocation error:', error);
          toast.warning('Unable to retrieve GPS. Please type your location manually.');
        }
      );
    } else {
      toast.warning('Geolocation is not supported by your browser.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.warning('Please enter an issue title.');
      return;
    }
    if (!description.trim()) {
      toast.warning('Please enter a description of the problem.');
      return;
    }
    if (!location.trim()) {
      toast.warning('Please specify the location.');
      return;
    }

    setLoading(true);

    try {
      // 1. Call Gemini to classify category first
      let category = 'Other';
      try {
        const classRes = await fetch('/api/classify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, description }),
        });
        if (classRes.ok) {
          const classData = await classRes.json();
          category = classData.category || 'Other';
        }
      } catch (err) {
        console.warn('AI classification failed, falling back to client-side keywords:', err);
        // Basic keywords match as fallback
        const content = (title + ' ' + description).toLowerCase();
        if (content.includes('trash') || content.includes('garbage') || content.includes('waste')) category = 'Garbage';
        else if (content.includes('road') || content.includes('hole') || content.includes('pothole')) category = 'Road Damage';
        else if (content.includes('water') || content.includes('leak') || content.includes('pipe')) category = 'Water Leakage';
        else if (content.includes('power') || content.includes('electricity') || content.includes('wire')) category = 'Electricity';
        else if (content.includes('drain') || content.includes('sewage') || content.includes('clog')) category = 'Drainage';
        else if (content.includes('light') || content.includes('lamp') || content.includes('dark')) category = 'Street Light';
        else if (content.includes('safety') || content.includes('police') || content.includes('harass')) category = 'Public Safety';
      }

      // 2. Upload image and get URL (falls back to base64 DataURL automatically)
      let imageUrl = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop'; // Default placeholder building image
      if (imageFile) {
        imageUrl = await uploadComplaintImage(imageFile);
      }

      // 3. Store complaint in database (falls back to localStorage automatically)
      await insertComplaint({
        title,
        description,
        location,
        category,
        image_url: imageUrl,
      });

      toast.success(`Complaint successfully submitted under category: ${category}`);
      
      // Delay redirect slightly so user sees success toast
      setTimeout(() => {
        router.push('/complaints');
      }, 1000);

    } catch (err) {
      toast.error('Failed to submit complaint. Please check form data and retry.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Title */}
      <div className="border-b border-slate-200/50 pb-4 dark:border-slate-800/50">
        <h1 className="text-2xl font-bold tracking-tight">Report Civic Issue</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Submit details of public grievances. Gemini AI will automatically categorize your complaint and assign it to the proper civic cell.
        </p>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-6 rounded-2xl border border-slate-200 bg-white/50 dark:border-slate-800 dark:bg-slate-900/40 backdrop-blur-md shadow-sm space-y-4">
          
          {/* Issue Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-blue-500" /> Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Garbage Dumped near Central Market Gate"
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 transition-colors"
              required
              disabled={loading}
            />
          </div>

          {/* Issue Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <AlignLeft className="w-3.5 h-3.5 text-blue-500" /> Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide details about the issue. Include milestones, severity level, or duration..."
              rows={4}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 transition-colors resize-none"
              required
              disabled={loading}
            />
          </div>

          {/* Location */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blue-500" /> Location
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Sector 4 Road, Near SBI ATM, New Delhi"
                className="flex-1 text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:border-blue-500 transition-colors"
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={handleGPSLocation}
                disabled={loading}
                className="px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-900 flex items-center gap-1 shrink-0 transition-colors"
                title="Locate via GPS"
              >
                <MapPin className="w-3.5 h-3.5 text-orange-500" /> GPS
              </button>
            </div>
          </div>

          {/* Image Upload Area */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5 text-blue-500" /> Upload Evidence Image
            </label>
            
            <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-blue-500/80 rounded-2xl p-6 text-center cursor-pointer transition-all">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={loading}
              />
              
              {imagePreview ? (
                <div className="space-y-3">
                  <div className="relative w-full h-40 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={imagePreview} 
                      alt="Evidence Preview" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">Click or drag files to replace this image</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Drag & drop photo here or click to browse</p>
                  <p className="text-[10px] text-slate-400">Supports JPEG, PNG up to 5MB</p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Submit action */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-blue-500/10 hover:shadow-lg disabled:opacity-50 transition-all duration-200"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Processing AI Categorization...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" /> Submit Report <Sparkles className="w-3.5 h-3.5 text-orange-300" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
