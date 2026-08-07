// Replace these two values with your Supabase project values.
// IMPORTANT: The anon/publishable key is safe to use in browser code
// only when your Supabase Row Level Security policies are configured correctly.
// NEVER put a Supabase service_role/secret key in this file.

const SUPABASE_URL = "https://dsvhmijfazeivxndaeat.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_kszRXg8ZELpnyeWPv9XQkg_o__M6jLF";

const supabaseClient = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);