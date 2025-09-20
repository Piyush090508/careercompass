import { createClient } from '@supabase/supabase-js';

// IMPORTANT: These values were provided by the user. 
// In a real production app, these should be managed as environment variables and not hardcoded.
const supabaseUrl = 'https://mhnurogbwcxrapambxap.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1obnVyb2did2N4cmFwYW1ieGFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxMjgxNzIsImV4cCI6MjA3MzcwNDE3Mn0.ayL-1LuoPLv8nxGDMl2e4vk7J3AQC_Tfpq4UcUy0qAY';

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase URL and Anon Key are required.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
