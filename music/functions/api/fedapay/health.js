import {json} from "../_lib.js";
export async function onRequestGet({env}) {
  // Runtime diagnostic for production Pages bindings; never expose secret values.
  const hasSecret=Boolean(String(env.FEDAPAY_SECRET_KEY||env.FEDAPAY_API_SECRET||env.FEDAPAY_SECRET||"").trim());
  return json({
    service:"cds-music-pages",
    fedapaySecretAvailable:hasSecret,
    fedapayEnvironment:String(env.FEDAPAY_ENVIRONMENT||"live").toLowerCase(),
    databaseAvailable:Boolean(env.DB),
    note:hasSecret?"La clé est accessible à cette fonction Pages.":"La clé n’est pas transmise à cette fonction Pages."
  });
}
