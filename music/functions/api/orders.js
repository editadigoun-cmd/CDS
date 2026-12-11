import {json,body,requireUser} from "./_lib.js";
import {sendBrevo} from "./_email.js";
const prices={1:400,3:1000,5:1500};
const fedapaySecret=env=>String(env.FEDAPAY_SECRET_KEY||env.FEDAPAY_API_SECRET||env.FEDAPAY_SECRET||"").trim();
const apiBase=env=>String(env.FEDAPAY_ENVIRONMENT||"live").toLowerCase()==="sandbox"?"https://sandbox-api.fedapay.com/v1":"https://api.fedapay.com/v1";
async function fedapay(env,path,options={}) {
 const response=await fetch(apiBase(env)+path,{...options,headers:{authorization:"Bearer "+fedapaySecret(env),"content-type":"application/json",accept:"application/json",...(options.headers||{})}});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.message||data.error||"Erreur FedaPay ("+response.status+").");
 return data;
}
function unwrap(data) {
 return data?.["v1/transaction"]||data?.["v1/transaction/token"]||data?.transaction||data?.data||data;
}
export async function onRequestGet({request,env}) {
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 const rows=await env.DB.prepare("SELECT id,pack_count,amount_xof,status,payment_provider,payment_reference,creation_payload,created_at,updated_at FROM orders WHERE user_id=? ORDER BY created_at DESC").bind(auth.user.id).all();
 return json({orders:(rows.results||[]).map(o=>({...o,creation_payload:undefined,creationId:JSON.parse(o.creation_payload||"{}").creationId||null}))});
}
export async function onRequestPost({request,env}) {
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 if(!fedapaySecret(env))return json({error:"FedaPay n'est pas configuré sur le serveur."},503);
 const d=await body(request),count=Number(d?.packCount),creationId=String(d?.creationId||"").trim();
 if(!prices[count])return json({error:"Ce forfait n'est pas disponible."},400);
 const creation=creationId?await env.DB.prepare("SELECT id,title FROM creations WHERE id=? AND user_id=?").bind(creationId,auth.user.id).first():null;
 if(creationId&&!creation)return json({error:"Création introuvable."},404);
 const orderId=crypto.randomUUID(),origin=new URL(request.url).origin;
 await env.DB.prepare("INSERT INTO orders(id,user_id,email,pack_count,amount_xof,status,payment_provider,creation_payload) VALUES(?,?,?,?,?,'awaiting_payment','fedapay',?)").bind(orderId,auth.user.id,auth.user.email,count,prices[count],JSON.stringify(creation?{creationId:creation.id}:{})).run();
 try {
  const first=String(auth.user.full_name||"Client").trim().split(/\s+/)[0]||"Client";
  const last=String(auth.user.full_name||"CDS Music").trim().split(/\s+/).slice(1).join(" ")||"Music";
  const created=unwrap(await fedapay(env,"/transactions",{method:"POST",body:JSON.stringify({description:"CDS Music — Pack de "+count+" chanson(s)"+(creation?" — "+creation.title:""),amount:prices[count],currency:{iso:"XOF"},callback_url:origin+"/api/fedapay/return?orderId="+encodeURIComponent(orderId),customer:{firstname:first,lastname:last,email:auth.user.email}})}));
  const transactionId=String(created?.id||"");
  if(!transactionId)throw new Error("FedaPay n'a pas retourné d'identifiant de transaction.");
  const tokenData=unwrap(await fedapay(env,"/transactions/"+encodeURIComponent(transactionId)+"/token",{method:"POST",body:"{}"}));
  const checkoutUrl=tokenData?.url||tokenData?.token_url||tokenData?.payment_url||tokenData?.["url"];
  if(!checkoutUrl||!/^https:\/\//i.test(checkoutUrl))throw new Error("FedaPay n'a pas retourné de lien de paiement.");
  await env.DB.prepare("UPDATE orders SET payment_reference=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(transactionId,orderId).run();
  return json({order:{id:orderId,packCount:count,amountXof:prices[count],status:"awaiting_payment",creationId:creation?.id||null},payment:{provider:"FedaPay",checkoutUrl,transactionId}},201);
 } catch(e) {
  await env.DB.prepare("UPDATE orders SET status='payment_error',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(orderId).run();
  return json({error:"Impossible d'initialiser le paiement FedaPay.",detail:String(e.message||e).slice(0,240)},502);
 }
}
