import {json,requireUser} from "./_lib.js";
export async function onRequestGet({request,env}) {
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 const row=await env.DB.prepare("SELECT COALESCE(SUM(total),0) AS purchased,COALESCE(SUM(remaining),0) AS remaining FROM generation_credits WHERE user_id=?").bind(auth.user.id).first();
 return json({purchased:Number(row?.purchased||0),remaining:Number(row?.remaining||0)});
}
