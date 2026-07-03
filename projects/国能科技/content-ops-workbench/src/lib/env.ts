export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  openAiApiKey: process.env.OPENAI_API_KEY ?? "",
};

export const integrationReadiness = {
  supabase: Boolean(env.supabaseUrl && env.supabaseAnonKey),
  openai: Boolean(env.openAiApiKey),
};
