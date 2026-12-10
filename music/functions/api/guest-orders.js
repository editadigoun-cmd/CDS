import {json,body} from "./_lib.js";
const prices={1:400};
const fedapaySecret=env=>String(env.FEDAPAY_SECRET_KEY||env.FEDAPAY_API_SECRET||env.FEDAPAY_SECRET||"").trim();
const apiBase=env=>String(env.FEDAPAY_ENVIRONMENT||"live").toLowerCase()==="sandbox"?"https://sandbox-api.fedapay.com/v1":"https://api.fedapay.com/v1";
async function fedapay(env,path,options={}){const r=await fetch(apiBase(env)+path,{...options,headers:{authorization:"Bearer "+fedapaySecret(env),"content-type":"application/json",accept:"application/json",...(options.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||d.error||"Erreur FedaPay ("+r.status+").");return d;}
const unwrap=d=>d?.["v1/transaction"]||d?.["v1/transaction/token"]||d?.transaction||d?.data||d;
export async function onRequestPost({request,env}){
 const d=await body(request),projectId=String(d?.projectId||""),token=String(d?.token||""),count=Number(d?.packCount||1);
 if(!prices[count]||!projectId||!token)return json({error:"Informations de paiement invalides."},400);
 if(!fedapaySecret(env))return json({error:"Clé secrète FedaPay absente de l’environnement de cette API Pages (Production)."},503);
 const project=await env.DB.prepare("SELECT id,email,title,status,download_token FROM guest_projects WHERE id=?").bind(projectId).first();
 if(!project||project.download_token!==token)return json({error:"Projet introuvable ou lien expiré."},404);
 if(project.status==="ready")return json({error:"Votre chanson est déjà prête. Consultez le lien reçu par e-mail."},409);
 if(project.status==="generating")return json({error:"Votre chanson est déjà en cours de génération."},409);
 const orderId=crypto.randomUUID(),origin=new URL(request.url).origin;
 await env.DB.prepare("INSERT INTO orders(id,user_id,email,pack_count,amount_xof,status,payment_provider,creation_payload) VALUES(?,NULL,?,?,?,'awaiting_payment','fedapay',?)").bind(orderId,project.email,count,prices[count],JSON.stringify({guestProjectId:projectId})).run();
 try{
  const created=unwrap(await fedapay(env,"/transactions",{method:"POST",body:JSON.stringify({description:"CDS Music — "+project.title,amount:prices[count],currency:{iso:"XOF"},callback_url:origin+"/api/fedapay/return?orderId="+encodeURIComponent(orderId),customer:{firstname:"Client",lastname:"CDS Music",email:project.email}})}));
  const transactionId=String(created?.id||"");if(!transactionId)throw new Error("FedaPay n'a pas retourné d'identifiant de transaction.");
  const td=unwrap(await fedapay(env,"/transactions/"+encodeURIComponent(transactionId)+"/token",{method:"POST",body:"{}"}));
  const checkoutUrl=td?.url||td?.token_url||td?.payment_url;
  if(!checkoutUrl||!/^https:\/\//i.test(checkoutUrl))throw new Error("FedaPay n'a pas retourné de lien de paiement.");
  await env.DB.batch([env.DB.prepare("UPDATE orders SET payment_reference=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(transactionId,orderId),env.DB.prepare("UPDATE guest_projects SET order_id=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(orderId,projectId)]);
  return json({order:{id:orderId,status:"awaiting_payment"},payment:{provider:"FedaPay",checkoutUrl,transactionId}},201);
 }catch(e){await env.DB.prepare("UPDATE orders SET status='payment_error',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(orderId).run();return json({error:"Impossible d'initialiser le paiement FedaPay.",detail:String(e.message||e).slice(0,200)},502);}
}
