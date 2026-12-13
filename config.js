/* Supabase connection for Ionaura.
   The anon key is meant to be public: the database rules in schema.sql protect the data. */
window.TRIAD_CONFIG = {
  supabaseUrl: "https://lahcoepvizlawgoijzfn.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxhaGNvZXB2aXpsYXdnb2lqemZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMzE1MTIsImV4cCI6MjExMjYwNzUxMn0.tmktGORKoTQldq05cJekNmeh61YT_5QkaOTWQKZegSY",
  /* Ads (off until you have an approved Google AdSense account on your own domain).
     Paste your publisher id (ca-pub-...) and one ad-unit slot id to switch them on.
     Ads only appear in calm places (home pages, end-of-session screens), never during questions or exam mode. */
  ads: { client: "ca-pub-1261648815621560", slot: "", showToTeachers: true, showToStudents: true },
  /* AI marking of paper scripts: set markScript to true only after the "mark-script" function is deployed with an Anthropic key. */
  ai: { markScript: false }
};
