import { createClient } from '@supabase/supabase-js';

// <-- MODIFICACIÓN: Inyección directa como fallback para evadir el fallo de lectura del .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://akgcphtcvstyjvcnfvky.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_vQkbfWJ0XVyyyRH1f8xVJw_Mtnbyq8I';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);