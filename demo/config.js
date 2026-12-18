/* Supabase connection for Ionaura.
   The anon key is meant to be public: the database rules in schema.sql protect the data. */
window.TRIAD_CONFIG = {
  supabaseUrl: "YOUR-URL",
  supabaseAnonKey: "",
  /* Ads (off until you have an approved Google AdSense account on your own domain).
     Paste your publisher id (ca-pub-...) and one ad-unit slot id to switch them on.
     Ads only appear in calm places (home pages, end-of-session screens), never during questions or exam mode. */
  ads: { client: "ca-pub-1261648815621560", slot: "", showToTeachers: true, showToStudents: true },
  /* AI marking of paper scripts: set markScript to true only after the "mark-script" function is deployed with an Anthropic key. */
  ai: { markScript: false }
};
