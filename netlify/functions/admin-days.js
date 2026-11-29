import { json, requireSession, supabase } from "../lib/_auth.js";
const TYPES = new Set(["message","photo","video","music","surprise","mixed"]);
export async function handler(event) {
  if (!requireSession(event,true)) return json(401,{error:"Accès administrateur requis"});
  const db = await supabase();
  if (event.httpMethod === "GET") {
    const {data,error}=await db.from("advent_days").select("*").order("day_number");
    if(error) return json(500,{error:"Lecture impossible"});
    return json(200,{days:data});
  }
  if (event.httpMethod === "PUT") {
    let v;
    try { v=JSON.parse(event.body||"{}"); } catch { return json(400,{error:"Requête invalide"}); }
    const n=Number(v.day_number);
    if (!Number.isInteger(n)||n<1||n>24||!TYPES.has(v.content_type)) return json(400,{error:"Données invalides"});
    const update={
      title:String(v.title||"").slice(0,160),
      message:String(v.message||"").slice(0,10000),
      content_type:v.content_type,
      media_path:v.media_path ? String(v.media_path).slice(0,500) : null,
      external_url:v.external_url ? String(v.external_url).slice(0,2000) : null
    };
    const {error}=await db.from("advent_days").update(update).eq("day_number",n);
    if(error) return json(500,{error:"Enregistrement impossible"});
    return json(200,{ok:true});
  }
  return json(405,{error:"Méthode non autorisée"});
}