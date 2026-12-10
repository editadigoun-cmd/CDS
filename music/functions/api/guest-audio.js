import {json} from "./_lib.js";
export async function onRequestGet({request,env}){
 const token=new URL(request.url).searchParams.get("token")||"";
 if(!/^[a-f0-9]{64}$/.test(token))return json({error:"Lien de téléchargement invalide."},404);
 const row=await env.DB.prepare("SELECT title,audio_key,status FROM guest_projects WHERE download_token=?").bind(token).first();
 if(!row||row.status!=="ready"||!row.audio_key)return json({error:"Votre chanson n'est pas encore disponible."},404);
 const object=await env.AUDIO_BUCKET.get(row.audio_key);if(!object)return json({error:"Fichier audio introuvable."},404);
 const headers=new Headers();object.writeHttpMetadata(headers);headers.set("content-type","audio/mpeg");headers.set("content-disposition",'attachment; filename="'+String(row.title||"CDS-Music").replace(/[^a-z0-9-_ ]/gi,"").trim()+'.mp3"');headers.set("cache-control","private, no-store");
 return new Response(object.body,{headers});
}
