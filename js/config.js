// Replace these values with your Supabase project URL and anon/public key.
// Never put your Supabase service_role key in frontend code.
const SUPABASE_URL = "https://pbuobsbgqcacmqxtbugl.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_vo5Znl-fXK6Hi7eAaXk45Q_cUVIBBY4";

window.aquaSupabase = null;
if (window.supabase && SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("YOUR_")) {
  window.aquaSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
