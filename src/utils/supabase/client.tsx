import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

const supabaseUrl = `https://${projectId}.supabase.co`;

// Create a singleton Supabase client for use in the frontend
export const supabase = createClient(supabaseUrl, publicAnonKey);

// Types for our application
export interface User {
  id: string;
  email: string;
  name: string;
}

export interface GroceryItem {
  id: string;
  user_id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  purchaseDate: string;
  expiryDate: string;
  location: string;
  notes: string;
  imageUrl: string;
  created_at?: string;
  updated_at?: string;
}
