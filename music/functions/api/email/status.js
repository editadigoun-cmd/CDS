import {json} from "../_lib.js";
export async function onRequestGet({env}){return json({configured:!!(env.BREVO_API_KEY&&env.BREVO_SENDER_EMAIL),provider:"Brevo"});}
