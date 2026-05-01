import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qmrhueephvckrwnggpmy.supabase.co'
const supabaseKey = 'sb_publishable_BBj1vK-OtF4xHNibhHnipA_6ems1fOs'

export const supabase = createClient(supabaseUrl, supabaseKey)