// Ionaura: AI marking of a student's paper script (Supabase Edge Function).
// NOT deployed yet. To switch on:
//   1. Create an Anthropic Console account and add credit (pay as you go).
//   2. Supabase > Edge Functions > Secrets: add ANTHROPIC_API_KEY (never put it in config.js or the website).
//   3. Deploy this function as "mark-script", then set ai.markScript: true in config.js.
// Only logged-in teachers can call it. Images are sent to Anthropic for marking and are not stored by Ionaura.
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS = { "Access-Control-Allow-Origin": "https://ionaura.app", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const auth = req.headers.get("Authorization") || "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: u } = await sb.auth.getUser();
  if (!u?.user) return json({ error: "Please log in." }, 401);
  const { data: prof } = await sb.from("profiles").select("role").eq("id", u.user.id).single();
  if (prof?.role !== "teacher") return json({ error: "Teachers only." }, 403);

  const body = await req.json().catch(() => null);
  if (!body) return json({ error: "Bad request" }, 400);
  const questions: { l: string; max: number }[] = (body.questions || []).slice(0, 60);
  const scheme: string = String(body.scheme || "").slice(0, 20000);
  const schemeImages: string[] = (body.schemeImages || []).slice(0, 8);
  const scriptImages: string[] = (body.scriptImages || []).slice(0, 16);
  if (!questions.length || !scriptImages.length) return json({ error: "Add the questions and at least one photo of the script." }, 400);
  const img = (b64: string) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64.replace(/^data:image\/\w+;base64,/, "") } });

  const prompt = `You are an experienced Cambridge IGCSE examiner. Mark the student's handwritten script in the photos strictly against the mark scheme.
Questions and maximum marks: ${questions.map((q) => `${q.l} (max ${q.max})`).join(", ")}.
${scheme ? "Mark scheme (text):\n" + scheme : "The mark scheme is in the first photos, before the student's script."}
Rules: award a mark only for a point the mark scheme credits; never exceed the maximum; if an answer is missing or unreadable give 0 and say so.
Reply with JSON only, no other text, in this shape:
{"marks":[{"q":"Q1","mark":2,"reason":"short reason"}],"comment":"two or three sentences of feedback to the student: strengths, what lost marks, what to revise"}`;

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 2500, messages: [{ role: "user", content: [...schemeImages.map(img), ...scriptImages.map(img), { type: "text", text: prompt }] }] }),
  });
  if (!r.ok) return json({ error: "The AI service did not respond. Try again later." }, 502);
  const out = await r.json();
  const text = (out.content || []).map((c: { text?: string }) => c.text || "").join("");
  let res;
  try { res = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch { return json({ error: "Could not read the AI's marks. Try clearer photos." }, 502); }
  const marks = questions.map((q) => { const m = (res.marks || []).find((x: { q: string }) => String(x.q).trim().toLowerCase() === q.l.toLowerCase()); const v = Math.max(0, Math.min(q.max, Number(m?.mark) || 0)); return { q: q.l, mark: v, reason: String(m?.reason || "").slice(0, 300) }; });
  return json({ marks, comment: String(res.comment || "").slice(0, 1500) });
});
