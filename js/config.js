// Replace these values with your Supabase project URL and anon/public key.
// Never put your Supabase service_role key in frontend code.
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

window.aquaSupabase = null;
if (window.supabase && SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("YOUR_")) {
  window.aquaSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
