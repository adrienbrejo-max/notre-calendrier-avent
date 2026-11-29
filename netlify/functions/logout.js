import { json } from "../lib/_auth.js";
export async function handler() {
  return json(200,{ok:true},{ "Set-Cookie":"avent_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0" });
}