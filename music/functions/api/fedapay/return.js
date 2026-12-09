import {json} from "../_lib.js";
import {sendBrevo} from "../_email.js";
const apiBase=env=>String(env.FEDAPAY_ENVIRONMENT||"live").toLowerCase()==="sandbox"?"https://sandbox-api.fedapay.com/v1":"https://api.fedapay.com/v1";
async function retrieve(env,id) {
 const r=await fetch(apiBase(env)+"/transactions/"+encodeURIComponent(id),{headers:{authorization:"Bearer "+env.FEDAPAY_SECRET_KEY,accept:"application/json"}});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error("Vérification FedaPay impossible.");
 return d?.["v1/transaction"]||d?.transaction||d?.data||d;
}
async function reconcile(env,transactionId,expectedOrderId) {
 const tx=await retrieve(env,transactionId);
 const row=await env.DB.prepare("SELECT id,email,amount_xof,status FROM orders WHERE payment_reference=?").bind(String(transactionId)).first();
 if(!row||(expectedOrderId&&row.id!==expectedOrderId))return {ok:false,status:"unknown"};
 if(Number(tx.amount)!==Number(row.amount_xof))return {ok:false,status:"amount_mismatch"};
 const status=String(tx.status||"").toLowerCase();
 if(status==="approved"&&row.status!=="paid") {
  await env.DB.prepare("UPDATE orders SET status='paid',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status!='paid'").bind(row.id).run();
  await sendBrevo(env,{to:row.email,subject:"Paiement confirmé — CDS Music",text:"Votre paiement de "+row.amount_xof+" FCFA a été confirmé. Votre création est maintenant disponible dans votre bibliothèque.",html:"<p>Votre paiement de <strong>"+row.amount_xof+" FCFA</strong> a été confirmé.</p><p>Votre création CDS Music est maintenant disponible dans votre bibliothèque.</p>"}).catch(()=>{});
  return {ok:true,status:"paid"};
 }
 if(["canceled","declined","refunded"].includes(status))await env.DB.prepare("UPDATE orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status!='paid'").bind(status,row.id).run();
 return {ok:true,status:row.status==="paid"?"paid":status||"pending"};
}
export async function onRequestGet({request,env}) {
 const url=new URL(request.url),transactionId=url.searchParams.get("id"),orderId=url.searchParams.get("orderId");
 let result={ok:false,status:"pending"};
 try {if(transactionId&&env.FEDAPAY_SECRET_KEY)result=await reconcile(env,transactionId,orderId);}catch(e){result={ok:false,status:"verification_error"};}
 const target=new URL("/",url.origin);target.searchParams.set("payment",result.status==="paid"?"success":result.status==="pending"?"pending":"failed");
 if(orderId)target.searchParams.set("order",orderId);
 return Response.redirect(target.toString(),303);
}
