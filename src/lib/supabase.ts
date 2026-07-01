import { createClient } from '@supabase/supabase-js';

// These values are PUBLIC by design. The publishable ("anon") key is meant to be
// shipped in client bundles: every write goes through the archive_set_state() /
// archive_verify_secret() RPCs which check a server-side passphrase, and all
// other tables (incl. the unrelated World Cup project) are protected by their own
// Row-Level Security policies. Overridable via Vite env vars if ever needed.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ?? 'https://evwpfhvzdayzuexytmwp.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  'sb_publishable_XJl4XTJ8YZ0LyROqTfaypQ_kQlrkPGA';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
