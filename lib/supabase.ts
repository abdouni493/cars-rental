
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dbubvgaajtkkurdzjrdi.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRidWJ2Z2FhanRra3VyZHpqcmRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2MDc5MzYsImV4cCI6MjA4NTE4MzkzNn0.eq_on_67GJ2ugVRrIcgyaii1VpziFlFEuTyNhLbxduQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
