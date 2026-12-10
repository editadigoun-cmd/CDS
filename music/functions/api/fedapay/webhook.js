import {json,markOrderPaid,markOrderRefunded,verifyFedaPaySignature,queuePaidGuest} from "../_lib.js";
import {sendBrevo} from "../_email.js";
const fedapaySecret=env=>String(env.FEDAPAY_SECRET_KEY||env.FEDAPAY_API_SECRET||env.FEDAPAY_SECRET||"").trim();
const apiBase=env=>String(env.FEDAPAY_ENVIRONMENT||"live").toLowerCase()==="sandbox"?"https://sandbox-api.fedapay.com/v1":"https://api.fedapay.com/v1";
export async function onRequestPost({request,env}) {
 if(!fedapaySecret(env)||!env.FEDAPAY_WEBHOOK_SECRET)return json({error:"FedaPay API key or webhook secret is not configured."},503);
 const payload=await request.text();
 if(!await verifyFedaPaySignature(payload,request.headers.get("X-FEDAPAY-SIGNATURE"),env.FEDAPAY_WEBHOOK_SECRET))return json({error:"Invalid webhook signature"},401);
 const event=(()=>{try{return JSON.parse(payload);}catch{return null;}})();
 const txId=event?.entity?.id||event?.data?.id||event?.data?.object?.id||event?.["v1/transaction"]?.id||event?.id;
 if(!txId)return json({received:true,ignored:true});
 try {
  const response=await fetch(apiBase(env)+"/transactions/"+encodeURIComponent(String(txId)),{headers:{authorization:"Bearer "+fedapaySecret(env),accept:"application/json"}});
  const raw=await response.json().catch(()=>({}));
  if(!response.ok)return json({error:"Transaction verification failed"},502);
  const tx=raw?.["v1/transaction"]||raw?.transaction||raw?.data||raw;
  const order=await env.DB.prepare("SELECT id,user_id,email,amount_xof,status,pack_count,creation_payload FROM orders WHERE payment_reference=?").bind(String(txId)).first();
  if(!order)return json({received:true,ignored:true});
  if(Number(tx.amount)!==Number(order.amount_xof))return json({error:"Amount mismatch"},400);
  const currency=tx.currency?.iso||tx.currency?.code||tx.currency;if(currency&&String(currency).toUpperCase()!=="XOF")return json({error:"Currency mismatch"},400);
  const status=String(tx.status||"").toLowerCase();
  if(status==="approved") {
   const transitioned=await markOrderPaid(env,order);
   await queuePaidGuest(env,order);
   if(transitioned){let payload={};try{payload=JSON.parse(order.creation_payload||"{}");}catch{}const guest=Boolean(payload.guestProjectId);await sendBrevo(env,{to:order.email,subject:"Paiement confirmé — CDS Music",text:guest?"Votre paiement de "+order.amount_xof+" FCFA est confirmé. Votre chanson est en cours de génération. Nous vous enverrons son lien de téléchargement dès qu’elle sera prête.":"Votre paiement de "+order.amount_xof+" FCFA a été confirmé. Votre création est maintenant disponible dans votre bibliothèque.",html:guest?"<p>Votre paiement de <strong>"+order.amount_xof+" FCFA</strong> est confirmé.</p><p>Votre chanson est en cours de génération. Nous vous enverrons son lien de téléchargement dès qu’elle sera prête.</p>":"<p>Votre paiement de <strong>"+order.amount_xof+" FCFA</strong> a été confirmé.</p><p>Votre création CDS Music est maintenant disponible dans votre bibliothèque.</p>"}).catch(()=>{});}
  } else if(status==="refunded") {
   await markOrderRefunded(env,order);
  } else if(["canceled","declined"].includes(status)&&order.status!=="paid") {
   await env.DB.prepare("UPDATE orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(status,order.id).run();
  }
  return json({received:true});
 } catch(e){return json({error:"Webhook processing failed"},500);}
}
