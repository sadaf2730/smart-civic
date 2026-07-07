import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Check if Supabase credentials are configured
export const isSupabaseConfigured = 
  supabaseUrl.trim() !== '' && 
  supabaseUrl !== 'your-supabase-url' &&
  supabaseAnonKey.trim() !== '' && 
  supabaseAnonKey !== 'your-supabase-anon-key';

// Initialize real Supabase client if configured, otherwise null
export const supabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface Complaint {
  id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved';
  image_url: string;
  created_at: string;
}

// Initial seed complaints for the mock database to look realistic
const MOCK_COMPLAINTS_KEY = 'smart_bharat_complaints';
const SEED_COMPLAINTS: Complaint[] = [
  {
    id: 'mock-1',
    title: 'Severe Potholes on MG Road',
    description: 'There are multiple large potholes near the main metro station exit that are causing severe traffic jams and waterlogging.',
    location: 'MG Road, Near Metro Station, Bengaluru',
    category: 'Road Damage',
    status: 'In Progress',
    image_url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=800&auto=format&fit=crop',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
  },
  {
    id: 'mock-2',
    title: 'Water Leakage from Main Supply Pipe',
    description: 'Clean drinking water has been leaking from the main pipeline connection on 4th cross road for the last 2 days.',
    location: '4th Cross, Sector 2, HSR Layout, Bengaluru',
    category: 'Water Leakage',
    status: 'Assigned',
    image_url: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800&auto=format&fit=crop',
    created_at: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString(), // 1.5 days ago
  },
  {
    id: 'mock-3',
    title: 'Uncollected Garbage Pile near Public Park',
    description: 'Large pile of plastic bags and organic waste sitting right outside the park gate. Stray animals are scattering it.',
    location: 'Park Street, Gandhi Nagar, Mumbai',
    category: 'Garbage',
    status: 'Submitted',
    image_url: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=800&auto=format&fit=crop',
    created_at: new Date().toISOString(), // Today
  },
  {
    id: 'mock-4',
    title: 'Street Lights Not Working',
    description: 'The entire block has been pitch black for the past week. It is unsafe for women and children walking home at night.',
    location: 'Vikas Marg, Block B, New Delhi',
    category: 'Street Light',
    status: 'Resolved',
    image_url: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=800&auto=format&fit=crop',
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), // 6 days ago
  }
];

// Helper to initialize local storage complaints if they don't exist
const getLocalStorageComplaints = (): Complaint[] => {
  if (typeof window === 'undefined') return SEED_COMPLAINTS;
  const stored = localStorage.getItem(MOCK_COMPLAINTS_KEY);
  if (!stored) {
    localStorage.setItem(MOCK_COMPLAINTS_KEY, JSON.stringify(SEED_COMPLAINTS));
    return SEED_COMPLAINTS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return SEED_COMPLAINTS;
  }
};

const setLocalStorageComplaints = (complaints: Complaint[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(MOCK_COMPLAINTS_KEY, JSON.stringify(complaints));
  }
};

// Database interface methods
export async function getComplaints(): Promise<Complaint[]> {
  if (isSupabaseConfigured && supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Failed to fetch from Supabase, falling back to localStorage:', err);
      return getLocalStorageComplaints().sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
  } else {
    return getLocalStorageComplaints().sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
}

export async function insertComplaint(complaint: Omit<Complaint, 'id' | 'created_at' | 'status'>): Promise<Complaint> {
  const newComplaint: Complaint = {
    ...complaint,
    id: 'complaint-' + Math.random().toString(36).substr(2, 9),
    status: 'Submitted',
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('complaints')
        .insert([newComplaint])
        .select();
      
      if (error) throw error;
      if (data && data[0]) return data[0];
      return newComplaint;
    } catch (err) {
      console.warn('Failed to insert into Supabase, saving to localStorage instead:', err);
      const complaints = getLocalStorageComplaints();
      complaints.push(newComplaint);
      setLocalStorageComplaints(complaints);
      return newComplaint;
    }
  } else {
    const complaints = getLocalStorageComplaints();
    complaints.push(newComplaint);
    setLocalStorageComplaints(complaints);
    return newComplaint;
  }
}

// Convert a file to Base64
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

export async function uploadComplaintImage(file: File): Promise<string> {
  if (isSupabaseConfigured && supabaseClient) {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
      const filePath = `complaints/${fileName}`;

      const { error: uploadError } = await supabaseClient.storage
        .from('complaint-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabaseClient.storage
        .from('complaint-images')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (err) {
      console.warn('Failed to upload to Supabase storage, converting to base64 DataURL:', err);
      return await fileToBase64(file);
    }
  } else {
    return await fileToBase64(file);
  }
}
