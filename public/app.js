const $ = id => document.getElementById(id);
let days = [];
const api = async (path, options={}) => {
  const response = await fetch(`/.netlify/functions/${path}`, {
    credentials:"same-origin", headers:{"Content-Type":"application/json",...(options.headers||{})}, ...options
  });
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.error || "Une erreur est survenue.");
  return data;
};
function parisDate(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
function updateCountdown(){
  const target=new Date("2026-12-25T00:00:00+01:00");
  const diff=target-Date.now();
  $("countdown").textContent=diff>0?`${Math.ceil(diff/86400000)} jours avant Noël ✨`:"Joyeux Noël ❤️";
}
updateCountdown();setInterval(updateCountdown,60000);
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();$("loginError").textContent="";
  try{const result=await api("login",{method:"POST",body:JSON.stringify({password:$("password").value})});$("password").value="";await showCalendar(result.role);}
  catch(err){$("loginError").textContent=err.message;}
});
async function showCalendar(role){
  const result=await api("days");days=result.days;
  $("loginPanel").hidden=true;$("calendarPanel").hidden=false;
  $("adminLink").hidden=role!=="admin";
  renderCalendar();
}
function renderCalendar(){
  const today=parisDate();$("calendar").innerHTML="";
  for(let n=1;n<=24;n++){
    const day=days.find(x=>x.day_number===n);
    const unlocked=!!day?.unlocked;
    const button=document.createElement("button");
    button.className=`door ${unlocked?"unlocked":"locked"} ${today===`2026-12-${String(n).padStart(2,"0")}`?"today":""}`;
    button.textContent=n;button.setAttribute("aria-label",unlocked?`Ouvrir la case ${n}`:`Case ${n} verrouillée`);
    button.disabled=!unlocked;
    if(unlocked)button.addEventListener("click",()=>openSurprise(day));
    $("calendar").append(button);
  }
}
function openSurprise(day){
  $("modalDay").textContent=`✦  ${day.day_number} DÉCEMBRE  ✦`;
  $("modalTitle").textContent=day.title||`Surprise du ${day.day_number} décembre`;
  const body=$("modalBody");body.replaceChildren();
  if(day.message){const p=document.createElement("p");p.textContent=day.message;body.append(p);}
  if(day.media_url){
    let el;
    if(day.content_type==="video"){el=document.createElement("video");el.controls=true;el.src=day.media_url;}
    else if(day.content_type==="music"){el=document.createElement("audio");el.controls=true;el.src=day.media_url;}
    else {el=document.createElement("img");el.src=day.media_url;el.alt="Souvenir du calendrier";}
    body.append(el);
  }
  if(day.external_url){const a=document.createElement("a");a.href=day.external_url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Découvrir ta surprise ↗";body.append(a);}
  if(!day.message&&!day.media_url&&!day.external_url){const p=document.createElement("p");p.textContent="Une jolie surprise se prépare ici… ❤️";body.append(p);}
  $("surpriseModal").hidden=false;
}
$("closeModal").addEventListener("click",()=>$("surpriseModal").hidden=true);
$("surpriseModal").addEventListener("click",e=>{if(e.target===$("surpriseModal"))$("surpriseModal").hidden=true;});
$("logout").addEventListener("click",async()=>{await api("logout",{method:"POST"});$("calendarPanel").hidden=true;$("adminPanel").hidden=true;$("loginPanel").hidden=false;});
$("openAdmin").addEventListener("click",async()=>{await loadAdmin();$("calendarPanel").hidden=true;$("adminPanel").hidden=false;});
$("closeAdmin").addEventListener("click",()=>{$("adminPanel").hidden=true;$("calendarPanel").hidden=false;});
async function loadAdmin(){
  const result=await api("admin-days");days=result.days;
  $("adminDay").innerHTML="";
  for(const d of days){const o=document.createElement("option");o.value=d.day_number;o.textContent=`Case ${d.day_number}`;$("adminDay").append(o);}
  fillAdmin();
}
function fillAdmin(){
  const d=days.find(x=>x.day_number===Number($("adminDay").value))||days[0];if(!d)return;
  $("adminTitle").value=d.title||"";$("adminMessage").value=d.message||"";
  $("adminType").value=d.content_type||"message";$("adminMedia").value=d.media_path||"";$("adminUrl").value=d.external_url||"";
}
$("adminDay").addEventListener("change",fillAdmin);
$("saveDay").addEventListener("click",async()=>{
  $("saveStatus").textContent="Enregistrement…";
  try{
    await api("admin-days",{method:"PUT",body:JSON.stringify({
      day_number:Number($("adminDay").value),title:$("adminTitle").value,message:$("adminMessage").value,
      content_type:$("adminType").value,media_path:$("adminMedia").value,external_url:$("adminUrl").value
    })});
    $("saveStatus").textContent="Case enregistrée avec succès ❤️";
    await loadAdmin();
  }catch(e){$("saveStatus").textContent=e.message;}
});
(async()=>{
  try{
    const r=await api("days");
    // Session encore active : déterminer le rôle avec l'accès admin.
    let role="user";try{await api("admin-days");role="admin";}catch{}
    days=r.days;await showCalendar(role);
  }catch{/* Visiteur non connecté : afficher la page d'accueil */}
})();