import { createClient } from '@supabase/supabase-js';
import type { Job } from '../types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Jobs
export async function fetchJobs(filters = {}) {
  let query = supabase
    .from('jobs')
    .select('*')
    .eq('status', 'active');

  // Apply filters
  if (filters.category) query = query.eq('category', filters.category);
  if (filters.location) query = query.ilike('location', `%${filters.location}%`);
  if (filters.experience) query = query.eq('experience_level', filters.experience);
  if (filters.workType) query = query.eq('work_type', filters.workType);

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createJob(jobData: Partial<Job>) {
  const { data, error } = await supabase
    .from('jobs')
    .insert([jobData])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateJob(id: string, updates: Partial<Job>) {
  const { data, error } = await supabase
    .from('jobs')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteJob(id: string) {
  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// Real-time subscriptions
export function subscribeToJobs(callback: (payload: any) => void) {
  return supabase
    .channel('public:jobs')
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'jobs' },
      callback
    )
    .subscribe();
}