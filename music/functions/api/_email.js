export async function sendBrevo(env,{to,name,subject,html,text}) {
 if(!env.BREVO_API_KEY||!env.BREVO_SENDER_EMAIL)return {sent:false,reason:"not_configured"};
 const response=await fetch("https://api.brevo.com/v3/smtp/email",{method:"POST",headers:{"api-key":env.BREVO_API_KEY,"content-type":"application/json","accept":"application/json"},body:JSON.stringify({sender:{name:env.BREVO_SENDER_NAME||"CDS Music",email:env.BREVO_SENDER_EMAIL},to:[{email:to,name:name||undefined}],subject,htmlContent:html,textContent:text})});
 if(!response.ok)throw new Error("Brevo a refusé l'envoi ("+response.status+").");
 return {sent:true,data:await response.json()};
}
