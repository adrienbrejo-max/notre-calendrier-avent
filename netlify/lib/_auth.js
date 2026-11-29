import crypto from "node:crypto";

const COOKIE = "avent_session";
const MAX_AGE = 60 * 60 * 24 * 14;

function b64(value) {
  return Buffer.from(value).toString("base64url");
}
function sign(value) {
  return crypto.createHmac("sha256", process.env.SESSION_SECRET).update(value).digest("base64url");
}
export function makeCookie(role) {
  const payload = b64(JSON.stringify({ role, exp: Math.floor(Date.now()/1000) + MAX_AGE }));
  const token = `${payload}.${sign(payload)}`;
  return `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE}`;
}
export function getRole(event) {
  const cookieHeader = event.headers.cookie || event.headers.Cookie || "";
  const token = cookieHeader.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1);
  if (!token || !process.env.SESSION_SECRET) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a,b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!data.exp || data.exp < Date.now()/1000) return null;
    return data.role === "admin" ? "admin" : data.role === "user" ? "user" : null;
  } catch { return null; }
}
export function json(statusCode, body, headers={}) {
  return { statusCode, headers: { "Content-Type":"application/json", "Cache-Control":"no-store", ...headers }, body: JSON.stringify(body) };
}
export function supabase() {
  // La clé service role reste uniquement dans les variables d'environnement Netlify.
  return import("@supabase/supabase-js").then(({createClient}) =>
    createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession:false, autoRefreshToken:false }
    })
  );
}
export function requireSession(event, admin=false) {
  const role = getRole(event);
  return role && (!admin || role === "admin") ? role : null;
}