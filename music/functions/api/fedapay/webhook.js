import {json} from "../_lib.js";
const apiBase=env=>String(env.FEDAPAY_ENVIRONMENT||"live").toLowerCase()==="sandbox"?"https://sandbox-api.fedapay.com/v1":"https://api.fedapay.com/v1";
export async function onRequestPost({request,env}) {
 if(!env.FEDAPAY_SECRET_KEY)return json({error:"Not configured"},503);
 const event=await request.json().catch(()=>null);
 const txId=event?.entity?.id||event?.data?.id||event?.["v1/transaction"]?.id||event?.id;
 if(!txId)return json({received:true,ignored:true});
 try {
  const response=await fetch(apiBase(env)+"/transactions/"+encodeURIComponent(String(txId)),{headers:{authorization:"Bearer "+env.FEDAPAY_SECRET_KEY,accept:"application/json"}});
  const raw=await response.json().catch(()=>({}));
  if(!response.ok)return json({error:"Transaction verification failed"},502);
  const tx=raw?.["v1/transaction"]||raw?.transaction||raw?.data||raw;
  const order=await env.DB.prepare("SELECT id,amount_xof,status FROM orders WHERE payment_reference=?").bind(String(txId)).first();
  if(!order)return json({received:true,ignored:true});
  if(Number(tx.amount)!==Number(order.amount_xof))return json({error:"Amount mismatch"},400);
  const status=String(tx.status||"").toLowerCase();
  if(status==="approved")await env.DB.prepare("UPDATE orders SET status='paid',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(order.id).run();
  else if(["canceled","declined","refunded"].includes(status)&&order.status!=="paid")await env.DB.prepare("UPDATE orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(status,order.id).run();
  return json({received:true});
 } catch(e){return json({error:"Webhook processing failed"},500);}
}
