const tracks={
 "cds-music":"guest-audio/98d38752-18ef-4c3b-8c6d-90a9dbc0df6c.mp3",
 "joyeux-anniversaire-fernande":"guest-audio/943f5b9b-59b8-478b-b5ba-e5a148c3c0ac.mp3",
 "toi-et-moi-pour-toujours":"guest-audio/b23c5233-7321-4ca6-a52b-f00f37212f9b.mp3",
 "tu-mas-brise-le-coeur":"guest-audio/d4b71f5e-7a93-4c20-9d61-6b8c2f41a903.mp3",
 "maman-pardonne-moi":"guest-audio/b9e28f6d-5c3a-4f71-9d20-8a6c4e1f7302.mp3",
 "je-ne-vais-pas-abandonner":"guest-audio/89c16f78-0c1f-481c-8538-e02f2ed749ac.mp3"
};
export async function onRequestGet({request,env,params}){
 const key=tracks[String(params?.id||"")];
 if(!key)return new Response("Piste introuvable.",{status:404});
 const range=request.headers.get("range");
 let object,status=200,headers=new Headers();
 if(range){
  const match=range.match(/^bytes=(\d+)-(\d*)$/);
  if(!match)return new Response(null,{status:416,headers:{"content-range":"bytes */*"}});
  const offset=Number(match[1]);
  const head=await env.AUDIO_BUCKET.head(key);
  if(!head)return new Response("Piste introuvable.",{status:404});
  const end=match[2]?Math.min(Number(match[2]),head.size-1):head.size-1;
  if(offset>=head.size||end<offset)return new Response(null,{status:416,headers:{"content-range":"bytes */"+head.size}});
  object=await env.AUDIO_BUCKET.get(key,{range:{offset,length:end-offset+1}});
  status=206;headers.set("content-range","bytes "+offset+"-"+end+"/"+head.size);headers.set("content-length",String(end-offset+1));
 }else object=await env.AUDIO_BUCKET.get(key);
 if(!object)return new Response("Piste introuvable.",{status:404});
 object.writeHttpMetadata(headers);
 headers.set("content-type","audio/mpeg");
 headers.set("content-disposition",'inline; filename="'+String(params?.id||"cds-music")+'.mp3"');
 headers.set("cache-control","public, max-age=86400, s-maxage=604800");
 headers.set("accept-ranges","bytes");
 return new Response(object.body,{status,headers});
}
