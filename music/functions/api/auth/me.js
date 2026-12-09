import {json,userFor} from "../_lib.js";
export async function onRequestGet({request,env}){const user=await userFor(request,env);return user?json({user:{id:user.id,email:user.email,fullName:user.full_name,emailVerified:!!user.email_verified}}):json({user:null},200);}
