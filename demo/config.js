/* Supabase connection for Ionaura.
   The anon key is meant to be public: the database rules in schema.sql protect the data. */
window.TRIAD_CONFIG = {
  supabaseUrl: "YOUR-URL",
  supabaseAnonKey: "",
  /* AI marking of paper scripts: set markScript to true only after the "mark-script" function is deployed with an Anthropic key. */
  ai: { markScript: false }
};
