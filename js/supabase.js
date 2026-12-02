// ========================================
// SUPABASE CONFIGURATION
// ========================================

const SUPABASE_URL = "https://yhycyapdjepzkmjjbryz.supabase.co";

// Paste your sb_publishable_ key here
const SUPABASE_KEY = "sb_publishable_T8wN-NCIzePhwKaIfcbx2w_SlgNr58r";

// Create Supabase client
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);