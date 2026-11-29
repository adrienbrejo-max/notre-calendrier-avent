import crypto from "node:crypto";
import { makeCookie, json } from "../lib/_auth.js";

export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405,{error:"Méthode non autorisée"});
  let input;
  try { input = JSON.parse(event.body || "{}"); } catch { return json(400,{error:"Requête invalide"}); }
  const password = String(input.password || "");
  if (!process.env.SESSION_SECRET || !process.env.AVENT_PASSWORD || !process.env.ADMIN_PASSWORD)
    return json(500,{error:"Configuration serveur incomplète."});
  const safeEqual = (a,b) => {
    const x=crypto.createHash("sha256").update(a).digest();
    const y=crypto.createHash("sha256").update(b).digest();
    return crypto.timingSafeEqual(x,y);
  };
  let role = null;
  if (safeEqual(password, process.env.ADMIN_PASSWORD)) role = "admin";
  else if (safeEqual(password, process.env.AVENT_PASSWORD)) role = "user";
  if (!role) return json(401,{error:"Mot de passe incorrect."});
  return json(200,{ok:true, role},{ "Set-Cookie":makeCookie(role) });
}