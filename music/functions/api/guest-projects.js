import {json,body} from "./_lib.js";
const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
export async function onRequestPost({request,env}){
 const d=await body(request);if(!d)return json({error:"Données invalides."},400);
 const email=String(d.email||"").trim().toLowerCase(),title=String(d.title||"").trim()||"Ma chanson";
 const kind=String(d.kind||"libre"),genre=String(d.genre||""),mood=String(d.mood||""),language=String(d.language||""),voice=String(d.voice||""),prompt=String(d.prompt||"").trim(),lyrics=String(d.lyrics||"").trim(),consent=d.reminderOptIn===true;
 if(!emailOk(email))return json({error:"Saisissez une adresse e-mail valide."},400);
 if(!genre||!mood||!language||!voice||prompt.length<8||prompt.length>5000||lyrics.length>5000)return json({error:"Votre projet est incomplet."},400);
 const id=crypto.randomUUID(),downloadToken=token();
 await env.DB.prepare("INSERT INTO guest_projects(id,email,title,kind,prompt,genre,mood,language,voice,lyrics,download_token,reminder_opt_in,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?, 'awaiting_payment')").bind(id,email,title,kind,prompt,genre,mood,language,voice,lyrics,downloadToken,consent?1:0).run();
 if(consent&&env.MUSIC_GENERATION_QUEUE)await env.MUSIC_GENERATION_QUEUE.send({type:"guest_reminder",guestProjectId:id,stage:1},{delaySeconds:86400}).catch(e=>console.error("GUEST_REMINDER_QUEUE_FAILED",id,e?.message||e));
 return json({project:{id,title,email,token:downloadToken,status:"awaiting_payment"}},201);
}
