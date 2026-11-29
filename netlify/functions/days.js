import { json, requireSession, supabase } from "../lib/_auth.js";
export async function handler(event) {
  if (event.httpMethod !== "GET") return json(405,{error:"Méthode non autorisée"});
  if (!requireSession(event)) return json(401,{error:"Connexion requise"});
  const db = await supabase();
  const {data,error} = await db.from("advent_days").select("id,day_number,title,message,content_type,media_path,external_url,unlock_at").order("day_number");
  if (error) {
  console.error("Erreur Supabase advent_days :", error.message, error.code);
  return json(500,{error:"Impossible de charger le calendrier"});
}
  const now = Date.now();
  const visible = [];
  for (const day of data || []) {
    const unlocked = new Date(day.unlock_at).getTime() <= now;
    if (!unlocked) {
      visible.push({day_number:day.day_number,unlock_at:day.unlock_at,unlocked:false});
      continue;
    }
    let media_url = null;
    if (day.media_path) {
      const {data: signed} = await db.storage.from("avent-media").createSignedUrl(day.media_path, 3600);
      media_url = signed?.signedUrl || null;
    }
    visible.push({...day,unlocked:true,media_url});
  }
  return json(200,{days:visible});
}
