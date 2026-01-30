import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Usamos createBrowserClient para que la sesión se comparta con cookies
// y el Middleware pueda detectar al usuario.
export const supabase = createBrowserClient(supabaseUrl, supabaseKey);
