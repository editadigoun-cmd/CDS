import {json,markOrderPaid,markOrderRefunded,queuePaidGuest} from "../_lib.js";
import {sendBrevo} from "../_email.js";
const fedapaySecret=env=>String(env.FEDAPAY_SECRET_KEY||env.FEDAPAY_API_SECRET||env.FEDAPAY_SECRET||"").trim();
const apiBase=env=>String(env.FEDAPAY_ENVIRONMENT||"live").toLowerCase()==="sandbox"?"https://sandbox-api.fedapay.com/v1":"https://api.fedapay.com/v1";
async function retrieve(env,id) {
 const r=await fetch(apiBase(env)+"/transactions/"+encodeURIComponent(id),{headers:{authorization:"Bearer "+fedapaySecret(env),accept:"application/json"}});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error("Vérification FedaPay impossible.");
 return d?.["v1/transaction"]||d?.transaction||d?.data||d;
}
async function reconcile(env,transactionId,expectedOrderId) {
 const tx=await retrieve(env,transactionId);
 const row=await env.DB.prepare("SELECT id,user_id,email,amount_xof,status,pack_count,creation_payload FROM orders WHERE payment_reference=?").bind(String(transactionId)).first();
 if(!row||(expectedOrderId&&row.id!==expectedOrderId))return {ok:false,status:"unknown"};
 if(Number(tx.amount)!==Number(row.amount_xof))return {ok:false,status:"amount_mismatch"};
 const currency=tx.currency?.iso||tx.currency?.code||tx.currency;if(currency&&String(currency).toUpperCase()!=="XOF")return {ok:false,status:"currency_mismatch"};
 const status=String(tx.status||"").toLowerCase();
 if(status==="approved") {
  const transitioned=await markOrderPaid(env,row);
  await queuePaidGuest(env,row);
  if(transitioned){let payload={};try{payload=JSON.parse(row.creation_payload||"{}");}catch{}const guest=Boolean(payload.guestProjectId);await sendBrevo(env,{to:row.email,subject:"Paiement confirmé — CDS Music",text:guest?"Votre paiement de "+row.amount_xof+" FCFA est confirmé. Votre chanson est en cours de génération. Nous vous enverrons son lien de téléchargement dès qu’elle sera prête.":"Votre paiement de "+row.amount_xof+" FCFA a été confirmé. Votre création est maintenant disponible dans votre bibliothèque.",html:guest?"<p>Votre paiement de <strong>"+row.amount_xof+" FCFA</strong> est confirmé.</p><p>Votre chanson est en cours de génération. Nous vous enverrons son lien de téléchargement dès qu’elle sera prête.</p>":"<p>Votre paiement de <strong>"+row.amount_xof+" FCFA</strong> a été confirmé.</p><p>Votre création CDS Music est maintenant disponible dans votre bibliothèque.</p>"}).catch(()=>{});}
  return {ok:true,status:"paid"};
 }
 if(status==="refunded")await markOrderRefunded(env,row);
 else if(["canceled","declined"].includes(status))await env.DB.prepare("UPDATE orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status!='paid'").bind(status,row.id).run();
 return {ok:true,status:status==="refunded"?"refunded":row.status==="paid"?"paid":status||"pending"};
}
export async function onRequestGet({request,env}) {
 const url=new URL(request.url),transactionId=url.searchParams.get("id"),orderId=url.searchParams.get("orderId");
 let result={ok:false,status:"pending"};
 try {if(transactionId&&fedapaySecret(env))result=await reconcile(env,transactionId,orderId);}catch(e){result={ok:false,status:"verification_error"};}
 const target=new URL("/",url.origin);target.searchParams.set("payment",result.status==="paid"?"success":result.status==="pending"?"pending":"failed");
 if(orderId)target.searchParams.set("order",orderId);
 return Response.redirect(target.toString(),303);
}
