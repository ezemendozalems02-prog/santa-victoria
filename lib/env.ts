import "server-only";

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey =
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

/** null mientras el proyecto no esté conectado a Supabase. */
export const supabaseEnv = url && publishableKey && secretKey ? { url, publishableKey, secretKey } : null;

export const siteUrl = process.env.SITE_URL?.replace(/\/$/, "") || null;
