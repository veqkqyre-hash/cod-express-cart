import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// Newly added salon functions are not yet in the generated database types.
export const salon: SupabaseClient = supabase as unknown as SupabaseClient;
