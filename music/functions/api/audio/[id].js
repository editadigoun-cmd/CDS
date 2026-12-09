import {json,requireUser} from "../_lib.js";
export async function onRequestGet({request,env,params}) {
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 const id=String(params?.id||"");
 const row=await env.DB.prepare("SELECT audio_key,title FROM creations WHERE id=? AND user_id=? AND status='ready'").bind(id,auth.user.id).first();
 if(!row?.audio_key)return json({error:"Fichier audio introuvable."},404);
 if(row.audio_key.startsWith("https://"))return Response.redirect(row.audio_key,302);
 const object=await env.AUDIO_BUCKET.get(row.audio_key);
 if(!object)return json({error:"Fichier audio introuvable dans le stockage."},404);
 const headers=new Headers();
 object.writeHttpMetadata(headers);
 headers.set("content-type",headers.get("content-type")||"audio/mpeg");
 headers.set("content-disposition",'inline; filename="'+String(row.title||"cds-music").replace(/[^a-z0-9-_ ]/gi,"").trim()+'.mp3"');
 headers.set("cache-control","private, no-store");
 headers.set("accept-ranges","bytes");
 return new Response(object.body,{headers});
}
