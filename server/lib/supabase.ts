import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ override: true });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error(
    "❌ Supabase misconfigured (server)! Missing environment variables:\n" +
    `  - VITE_SUPABASE_URL: ${supabaseUrl ? "✓ set" : "❌ missing"}\n` +
    `  - SUPABASE_SERVICE_ROLE_KEY: ${supabaseServiceKey ? "✓ set" : "❌ missing"}\n\n` +
    "API calls requiring admin access will fail. See .env.example"
  );
}

export const supabaseAdmin = createClient(
  supabaseUrl || "",
  supabaseServiceKey || ""
);

export async function ensureBucketExists(bucketName: string) {
  try {
    const { data: buckets } = await supabaseAdmin.storage.listBuckets();
    if (!buckets?.find((b) => b.name === bucketName)) {
      console.log(`Creating bucket: ${bucketName}`);
      const { error } = await supabaseAdmin.storage.createBucket(bucketName, {
        public: true,
      });
      if (error) console.error(`Error creating bucket ${bucketName}:`, error);
    }
  } catch (err) {
    console.error(`Unexpected error checking/creating bucket ${bucketName}:`, err);
  }
}
