import {json} from "./_lib.js";
const fedapaySecret=env=>String(env.FEDAPAY_SECRET_KEY||env.FEDAPAY_API_SECRET||env.FEDAPAY_SECRET||"").trim();
const apiBase=env=>String(env.FEDAPAY_ENVIRONMENT||"live").toLowerCase()==="sandbox"?"https://sandbox-api.fedapay.com/v1":"https://api.fedapay.com/v1";
async function fedapay(env,path,options={}){const r=await fetch(apiBase(env)+path,{...options,headers:{authorization:"Bearer "+fedapaySecret(env),"content-type":"application/json",accept:"application/json",...(options.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||d.error||"FedaPay ("+r.status+").");return d;}
const unwrap=d=>d?.["v1/transaction"]||d?.["v1/transaction/token"]||d?.transaction||d?.data||d;
export async function onRequestGet({request,env}){
 const token=new URL(request.url).searchParams.get("token")||"";
 if(!/^[a-f0-9]{64}$/.test(token))return json({error:"Lien invalide."},404);
 if(!fedapaySecret(env))return json({error:"Paiement momentanément indisponible."},503);
 const p=await env.DB.prepare("SELECT id,email,title,status FROM guest_projects WHERE download_token=?").bind(token).first();
 if(!p)return json({error:"Projet introuvable."},404);
 if(p.status==="ready")return Response.redirect("https://cds-music.pages.dev/api/guest-audio?token="+encodeURIComponent(token),303);
 if(p.status==="generating")return new Response("Votre chanson est en cours de génération. Consultez votre boîte e-mail pour le lien de téléchargement.",{headers:{"content-type":"text/plain; charset=utf-8"}});
 const orderId=crypto.randomUUID(),origin=new URL(request.url).origin;
 await env.DB.prepare("INSERT INTO orders(id,user_id,email,pack_count,amount_xof,status,payment_provider,creation_payload) VALUES(?,NULL,?,1,400,'awaiting_payment','fedapay',?)").bind(orderId,p.email,JSON.stringify({guestProjectId:p.id})).run();
 try{
  const created=unwrap(await fedapay(env,"/transactions",{method:"POST",body:JSON.stringify({description:"CDS Music — "+p.title,amount:400,currency:{iso:"XOF"},callback_url:origin+"/api/fedapay/return?orderId="+encodeURIComponent(orderId),customer:{firstname:"Client",lastname:"CDS Music",email:p.email}})}));
  const tid=String(created?.id||"");if(!tid)throw new Error("Identifiant de transaction manquant.");
  const td=unwrap(await fedapay(env,"/transactions/"+encodeURIComponent(tid)+"/token",{method:"POST",body:"{}"}));
  const url=td?.url||td?.token_url||td?.payment_url;if(!url||!/^https:\/\//i.test(url))throw new Error("Lien FedaPay manquant.");
  await env.DB.batch([env.DB.prepare("UPDATE orders SET payment_reference=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(tid,orderId),env.DB.prepare("UPDATE guest_projects SET order_id=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(orderId,p.id)]);
  return Response.redirect(url,303);
 }catch(e){await env.DB.prepare("UPDATE orders SET status='payment_error',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(orderId).run();return new Response("Impossible d'ouvrir le paiement. Revenez sur CDS Music et réessayez.",{status:502,headers:{"content-type":"text/plain; charset=utf-8"}});}
}
