import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "❌ Supabase misconfigured! Missing environment variables:\n" +
    `  - VITE_SUPABASE_URL: ${supabaseUrl ? "✓ set" : "❌ missing"}\n` +
    `  - VITE_SUPABASE_ANON_KEY: ${supabaseAnonKey ? "✓ set" : "❌ missing"}\n\n` +
    "See .env.example for configuration instructions"
  );
}

export const supabase = createClient(
  supabaseUrl || "",
  supabaseAnonKey || ""
);
