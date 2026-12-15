import React, { useEffect, useState, useRef } from "react";
import {
  AudioLines, BadgeCheck, ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  Clock3, CreditCard, Disc3, Download, Headphones, Home, Library, LockKeyhole,
  Menu, Mic2, Music2, Plus, Search, Settings2, ShieldCheck, Sparkles, UserRound, CalendarDays, Megaphone,
  Wallet, WandSparkles, X, Play, Pause, Check, ArrowUpRight, Heart, SlidersHorizontal, Eye, EyeOff
} from "lucide-react";

const genres = ["Afrobeat","Amapiano","Gospel","Rap","Zouk","R&B","Pop","Soul","Hip-hop","Dancehall","Afro-zouk","Afro-fusion","Coupé-décalé","Makossa","Highlife","Reggae","Jazz","Blues","Rock","Électro","Musique traditionnelle"];
const moods = ["Festif","Romantique","Inspirant","Énergique","Mélancolique","Épique","Apaisant","Sombre","Nostalgique","Triomphant","Spirituel","Sensuel"];
const packs = [
  { count: 1, price: "400", note: "Pour découvrir", featured: false },
  { count: 3, price: "1 000", note: "Le plus populaire", featured: true },
  { count: 5, price: "1 500", note: "Pour plusieurs idées", featured: false },
  
];

function App() {
  const [generationPreview] = useState(() => new URL(window.location.href).searchParams.get("preview") === "generation");
  const [introVisible, setIntroVisible] = useState(true);
  const [active, setActive] = useState("Studio");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [step, setStep] = useState(1);
  const [kind, setKind] = useState("libre");
  const [genresSelected,setGenresSelected]=useState(["Afrobeat"]);\n  const genre=genresSelected.join(" + ");\n  const setGenre=value=>setGenresSelected([value]);\n  const toggleGenre=value=>setGenresSelected(current=>current.includes(value)?(current.length>1?current.filter(x=>x!==value):current):(current.length<3?[...current,value]:[...current.slice(1),value]));
  const [mood, setMood] = useState("Inspirant");\n  const [tempo,setTempo]=useState("Modéré · 90–110 BPM");\n  const [duration,setDuration]=useState("180");\n  const [instruments,setInstruments]=useState([]);\n  const toggleInstrument=value=>setInstruments(current=>current.includes(value)?current.filter(x=>x!==value):current.length<3?[...current,value]:[...current.slice(1),value]);\n  const musicDirection=["Tempo : "+tempo,"Durée cible : "+duration+" secondes",instruments.length?"Instruments souhaités : "+instruments.join(", "):"Instruments adaptés au style","Styles : "+genresSelected.join(", "),"Ambiance : "+mood].join(". ");\n  const [voice, setVoice] = useState("Voix au choix");
  const [language, setLanguage] = useState("Français");
  const effectiveLanguage = language;
  const [prompt, setPrompt] = useState("");
  const generationPrompt=(prompt.trim()+"\\n\\nDirection musicale : "+musicDirection).slice(0,2000);
  const [title, setTitle] = useState("");
  const [playing, setPlaying] = useState(null);
  const [query, setQuery] = useState("");
  const [pack, setPack] = useState(3);
  const [toast, setToast] = useState("");
  const [accountOpen,setAccountOpen]=useState(false),[accountMode,setAccountMode]=useState("login"),[accountName,setAccountName]=useState(""),[accountEmail,setAccountEmail]=useState(""),[accountPassword,setAccountPassword]=useState(""),[confirmPassword,setConfirmPassword]=useState(""),[showPassword,setShowPassword]=useState(false),[accountBusy,setAccountBusy]=useState(false),[accountError,setAccountError]=useState(""),[currentUser,setCurrentUser]=useState(null),[savedCreations,setSavedCreations]=useState([]),[orders,setOrders]=useState([]),[generationCredits,setGenerationCredits]=useState(0),[activeCreationId,setActiveCreationId]=useState(null),[resetToken,setResetToken]=useState(""),[paymentNotice,setPaymentNotice]=useState(""),[returnedOrderId,setReturnedOrderId]=useState(""),[paymentResult,setPaymentResult]=useState(""),[lyrics,setLyrics]=useState(""),[lyricsBusy,setLyricsBusy]=useState(false),[lyricsError,setLyricsError]=useState(""),[guestEmail,setGuestEmail]=useState(""),[guestReminderOptIn,setGuestReminderOptIn]=useState(false),[guestBusy,setGuestBusy]=useState(false),[guestProject,setGuestProject]=useState(null),[guestOrderStatus,setGuestOrderStatus]=useState(null),[generationFocus,setGenerationFocus]=useState(null);const [waitMessageIndex,setWaitMessageIndex]=useState(0);
  useEffect(()=>{const u=new URL(window.location.href);const token=u.searchParams.get("reset");if(token){setResetToken(token);setAccountMode("reset");setAccountOpen(true);}const payment=u.searchParams.get("payment");setPaymentResult(payment||"");setReturnedOrderId(u.searchParams.get("order")||"");if(payment==="success")setPaymentNotice("Paiement confirmé. La génération de votre chanson démarre en arrière-plan.");else if(payment==="pending")setPaymentNotice("Paiement en cours de vérification. Actualisez votre bibliothèque dans quelques instants.");else if(payment==="failed")setPaymentNotice("Le paiement n’a pas été confirmé. Vous pouvez réessayer depuis vos forfaits.");if(payment){u.searchParams.delete("payment");u.searchParams.delete("order");window.history.replaceState({},"",u.pathname+u.search+u.hash);}fetch("/api/auth/me").then(r=>r.json()).then(d=>setCurrentUser(d.user||null)).catch(()=>{});},[]);
  useEffect(()=>{if(currentUser){fetch("/api/creations").then(r=>r.json()).then(d=>setSavedCreations(d.creations||[])).catch(()=>{});fetch("/api/orders").then(r=>r.json()).then(d=>setOrders(d.orders||[])).catch(()=>{});fetch("/api/credits").then(r=>r.json()).then(d=>setGenerationCredits(Number(d.remaining||0))).catch(()=>{});}else{setSavedCreations([]);setOrders([]);setGenerationCredits(0);}},[currentUser]);
  const readApi=async response=>{const raw=await response.text();let data;try{data=raw?JSON.parse(raw):{};}catch{const hint=raw.trim().startsWith("<")?"Le serveur a renvoyé une page HTML au lieu du résultat attendu. La fonction API est peut-être absente du déploiement ou en erreur.":"Réponse serveur illisible.";throw new Error(hint+" (HTTP "+response.status+").");}if(!response.ok){const details=[data.reference&&"Réf. "+data.reference,data.stage&&"Étape : "+data.stage,data.diagnostic&&"Diagnostic : "+data.diagnostic.name+" — "+data.diagnostic.message].filter(Boolean).join(" · ");throw new Error((data.error||data.message||"Erreur serveur (HTTP "+response.status+").")+(details?" ("+details+")":""));}return data;};
  const submitAccount=async e=>{e.preventDefault();setAccountError("");if(accountMode==="register"&&accountPassword!==confirmPassword){setAccountError("Les deux mots de passe ne correspondent pas.");return;}setAccountBusy(true);try{const endpoint=accountMode==="register"?"/api/auth/register":"/api/auth/login";const payload=accountMode==="register"?{fullName:accountName,email:accountEmail,password:accountPassword}:{email:accountEmail,password:accountPassword};const r=await fetch(endpoint,{method:"POST",headers:{"content-type":"application/json","accept":"application/json"},credentials:"same-origin",body:JSON.stringify(payload)});const d=await readApi(r);setCurrentUser(d.user);setAccountOpen(false);setAccountPassword("");setConfirmPassword("");notify(accountMode==="register"?"Compte créé avec succès.":"Connexion réussie.");}catch(err){setAccountError(err.message);}finally{setAccountBusy(false);}};
  const logout=async()=>{await fetch("/api/auth/logout",{method:"POST"}).catch(()=>{});setCurrentUser(null);notify("Vous êtes déconnecté.");};
  const saveCreation=async()=>{if(!currentUser){setAccountMode("register");setAccountOpen(true);setAccountError("Créez un compte ou connectez-vous pour enregistrer votre projet.");return null;}const r=await fetch("/api/creations",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind,genre,mood,language:effectiveLanguage,voice,prompt:generationPrompt,title,lyrics})});const d=await r.json();if(!r.ok){notify(d.error||"Enregistrement impossible.");return null;}setSavedCreations(v=>[d.creation,...v]);setActiveCreationId(d.creation.id);return d.creation;};
  const suggestLyrics=async()=>{if(String(voice).toLowerCase().includes("instrumental")){setLyrics("");setLyricsError("");return;}setLyricsBusy(true);setLyricsError("");try{const writingBrief=[prompt, "Écris des paroles originales et développées pour une chanson complète, avec une progression narrative claire. Vise environ 2 800 à 3 400 caractères, sans dépasser 3 500. Prévois une introduction courte, deux couplets longs et distincts, un pré-refrain, un refrain mémorable, un troisième couplet ou une variation, un pont et une conclusion. Le refrain peut revenir deux fois au maximum, mais chaque retour doit être bref et ne doit jamais remplacer de nouvelles paroles. Ne répète pas artificiellement les mêmes phrases pour allonger le texte. Chaque couplet doit apporter de nouvelles images, idées et émotions. Respecte strictement la langue choisie : "+effectiveLanguage+". Écris des phrases chantables, naturelles et cohérentes, sans commentaires ni explications. Utilise des balises [Intro], [Verse], [Pre Chorus], [Chorus], [Bridge], [Outro]."].filter(Boolean).join("\n\n");const r=await fetch("/api/lyrics",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind,genre,mood,language:effectiveLanguage,voice,prompt:(writingBrief+"\\n\\n"+musicDirection).slice(0,2500),title})});const d=await readApi(r);if(typeof d.lyrics!=="string"||!d.lyrics.trim())throw new Error("Le service IA a répondu sans fournir de paroles. Réessayez dans quelques instants.");setLyrics(d.lyrics);}catch(error){setLyricsError(error.message||"Impossible de proposer les paroles.");}finally{setLyricsBusy(false);}};
  const startOrder=async(count,creationIdOverride=null)=>{setPack(count);if(!currentUser){setAccountMode("login");setAccountOpen(true);setAccountError("Connectez-vous pour acheter vos crédits de chansons.");return;}const creationId=creationIdOverride||null;const r=await fetch("/api/orders",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({packCount:count,...(creationId?{creationId}:{})})});const d=await r.json();if(!r.ok){notify(d.error||"Impossible de créer la commande.");return;}setOrders(v=>[d.order,...v]);if(d.payment?.checkoutUrl){window.location.assign(d.payment.checkoutUrl);return;}notify("Lien de paiement indisponible.");};
  const startGuestPayment=async e=>{e.preventDefault();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())){notify("Saisissez une adresse e-mail valide.");return;}setGuestBusy(true);try{let project=guestProject;if(!project){const pr=await fetch("/api/guest-projects",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:guestEmail.trim(),kind,genre,mood,language:effectiveLanguage,voice,prompt:generationPrompt,title,lyrics,reminderOptIn:guestReminderOptIn})});const pd=await pr.json();if(!pr.ok)throw new Error(pd.error||"Impossible d'enregistrer votre projet.");project=pd.project;setGuestProject(project);}const r=await fetch("/api/guest-orders",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({projectId:project.id,token:project.token,packCount:1})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Impossible de préparer le paiement.");if(d.payment?.checkoutUrl){window.location.assign(d.payment.checkoutUrl);return;}throw new Error("Lien de paiement indisponible.");}catch(error){notify(error.message||"Une erreur est survenue.");}finally{setGuestBusy(false);}};
  const generateCreation=async id=>{setGenerationFocus(id);const r=await fetch("/api/generate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({creationId:id})});const d=await r.json();if(!r.ok){setGenerationFocus(null);notify(d.error||"Génération indisponible.");fetch("/api/credits").then(x=>x.json()).then(x=>setGenerationCredits(Number(x.remaining||0))).catch(()=>{});return;}setSavedCreations(v=>v.map(c=>c.id===id?{...c,status:d.creation?.status||"generating",audio_key:d.creation?.audioUrl||c.audio_key}:c));fetch("/api/credits").then(x=>x.json()).then(x=>setGenerationCredits(Number(x.remaining||0))).catch(()=>{});notify("Votre chanson est en cours de création. Vous pouvez quitter cette page : elle apparaîtra ici dès qu’elle sera prête.");};
  useEffect(()=>{if(!returnedOrderId||paymentResult!=="success"||currentUser)return;let cancelled=false;let timer;
  const refresh=async()=>{try{const r=await fetch("/api/guest-status?order="+encodeURIComponent(returnedOrderId),{cache:"no-store"});const d=await r.json();if(cancelled)return;if(r.ok){setGuestOrderStatus(d);if(!["ready","failed","queue_error"].includes(d.status))timer=window.setTimeout(refresh,5000);}else setGuestOrderStatus({status:"unknown",message:d.error||"Commande introuvable."});}catch{if(!cancelled)timer=window.setTimeout(refresh,8000);}};
  refresh();return()=>{cancelled=true;window.clearTimeout(timer);};},[returnedOrderId,paymentResult,currentUser]);
  useEffect(()=>{if(!currentUser||!returnedOrderId||paymentResult!=="success")return;let cancelled=false;(async()=>{try{const [or,cr]=await Promise.all([fetch("/api/orders"),fetch("/api/creations")]);const od=await or.json(),cd=await cr.json();if(cancelled)return;setOrders(od.orders||[]);setSavedCreations(cd.creations||[]);const order=(od.orders||[]).find(o=>o.id===returnedOrderId&&o.status==="paid");const [creditResponse]=await Promise.all([fetch("/api/credits")]);const creditData=await creditResponse.json();setGenerationCredits(Number(creditData.remaining||0));if(order?.creationId)await generateCreation(order.creationId);else notify("Forfait activé ! Vos crédits sont disponibles. Créez votre chanson quand vous le souhaitez.");}catch{}})();return()=>{cancelled=true;};},[currentUser,returnedOrderId,paymentResult]);
  const generationWaitMessages=["La création peut prendre quelques minutes.","Merci de patienter et de garder cette page ouverte.","Votre chanson arrive bientôt…"];
  const isGenerationWaiting=Boolean(generationPreview||(currentUser&&generationFocus)||(!currentUser&&paymentResult==="success"&&returnedOrderId&&(!guestOrderStatus||["generating","awaiting_payment","paid","queue_error"].includes(guestOrderStatus.status))));
  useEffect(()=>{if(!isGenerationWaiting){setWaitMessageIndex(0);return;}const timer=window.setInterval(()=>setWaitMessageIndex(i=>(i+1)%generationWaitMessages.length),4200);return()=>window.clearInterval(timer);},[isGenerationWaiting]);
  useEffect(()=>{if(!currentUser||(!savedCreations.some(c=>c.status==="generating")&&!generationFocus))return;const refresh=async()=>{try{const [cr,co]=await Promise.all([fetch("/api/creations"),fetch("/api/credits")]);const cd=await cr.json(),od=await co.json();setSavedCreations(cd.creations||[]);setGenerationCredits(Number(od.remaining||0));const focused=(cd.creations||[]).find(c=>c.id===generationFocus);if(focused&&focused.status!=="generating")setGenerationFocus(null);}catch{}};const timer=window.setInterval(refresh,5000);return()=>window.clearInterval(timer);},[currentUser,generationFocus,savedCreations.some(c=>c.status==="generating")]);
  const resetPassword=async e=>{e.preventDefault();setAccountBusy(true);setAccountError("");try{const r=await fetch("/api/auth/reset-password",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token:resetToken,password:accountPassword})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Réinitialisation impossible.");setAccountMode("login");setResetToken("");setAccountPassword("");window.history.replaceState({},"",window.location.pathname);notify("Mot de passe modifié. Connectez-vous.");}catch(err){setAccountError(err.message);}finally{setAccountBusy(false);}};

  useEffect(() => { const timer = window.setTimeout(() => setIntroVisible(false), 3200); return () => window.clearTimeout(timer); }, []);

  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const openCreator = () => { setStep(1); setLyrics(""); setLyricsError(""); setShowCreate(true); setActive("Créer"); };

  const nav = [
    { label: "Studio", icon: Home },
    { label: "Créer une chanson", icon: WandSparkles },
    { label: "Ma bibliothèque", icon: Library },
    { label: "Forfaits & tarifs", icon: Wallet },
  ];

  const chooseNav = (label) => {
    setMobileMenu(false);
    if (label === "Créer une chanson") {
      openCreator();
      return;
    }
    // Quitter explicitement le créateur avant d'afficher une autre rubrique.
    setShowCreate(false);
    setActive(label);
  };

  // Chaque rubrique démarre en haut, indépendamment de la position de la page précédente.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [active, showCreate]);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <img className="sidebar-full-logo" src="/logo.png" alt="CDS Music" />
          <button className="icon-btn mobile-close" onClick={() => setMobileMenu(false)} aria-label="Fermer"><X size={19}/></button>
        </div>
        <div className="workspace-label">ESPACE DE CRÉATION</div>
        <nav className="main-nav">
          {nav.map(({label, icon: Icon}) => (
            <button key={label} className={`nav-item ${(active === label || (label === "Créer une chanson" && showCreate)) ? "active" : ""}`} onClick={() => chooseNav(label)}>
              <Icon size={18}/><span>{label}</span>{label === "Créer une chanson" && <Plus className="nav-plus" size={15}/>}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider"/>
        <div className="workspace-label">VOTRE ESPACE</div>
        <div className="guest-card">
          
          <div><strong>{currentUser?"Compte connecté":"Espace personnel"}</strong><span>{currentUser?"Vos créations et commandes sont enregistrées dans votre compte.":"Connectez-vous pour conserver et retrouver vos créations."}</span></div>
        </div>
        <div className="sidebar-bottom">
          <button className="support-row support-button" onClick={()=>window.location.href="mailto:editadigoun@gmail.com?subject=Assistance%20CDS%20Music"}><CircleHelp size={17}/><span>Contacter l’assistance</span><ArrowUpRight size={14}/></button>
          <div className="secure-note"><ShieldCheck size={15}/> Paiements sécurisés · Données protégées</div>
          <div className="sidebar-foot">© 2026 CDS Music</div>
        </div>
      </aside>

      <main className="main-area">{paymentNotice&&<div className="payment-notice" role="status">{paymentNotice}<button className="icon-btn" onClick={()=>setPaymentNotice("")} aria-label="Fermer"><X size={16}/></button></div> }
        <header className="topbar">
          <button className="icon-btn menu-trigger" onClick={() => setMobileMenu(true)} aria-label="Ouvrir le menu"><Menu size={21}/></button>
          <div className="topbar-context"><img className="topbar-full-logo" src="/logo.png" alt="CDS Music" /></div>
          <div className="top-actions">
            <button className="help-link" onClick={() => window.location.href="mailto:editadigoun@gmail.com?subject=Assistance%20CDS%20Music"}><CircleHelp size={17}/> Aide</button>
            {currentUser&&<span className="credits-badge"><Sparkles size={13}/>{generationCredits} crédit{generationCredits===1?"":"s"}</span>}<button className="account-btn" onClick={() => {setAccountError("");setAccountOpen(true);}}><span>{currentUser?currentUser.fullName.split(" ")[0]:"Se connecter"}</span>{currentUser&&<ChevronDown size={14}/>}</button>
          </div>
        </header>

        {generationPreview ? (
          <section className="generation-stage" aria-live="polite"><div className="generation-orbit generation-orbit-a"/><div className="generation-orbit generation-orbit-b"/><div className="generation-stage-inner"><div className="generation-disc"><div className="generation-disc-core"><AudioLines size={34}/></div><div className="generation-equalizer"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div><div className="generation-brand">CDS <span>MUSIC</span></div><h1>Votre musique prend forme.</h1><p className="generation-track-name">Aperçu de la création</p><div className="generation-progress"><i/></div><span className="generation-caption generation-live-status"><i className="generation-live-dot"/> CRÉATION EN COURS</span><p key={waitMessageIndex} className="generation-wait-note">{generationWaitMessages[waitMessageIndex]}</p><a className="generation-preview-exit" href="/">Retour à CDS Music</a></div></section>
        ) : generationFocus&&currentUser ? (
          <section className="generation-stage" aria-live="polite"><div className="generation-orbit generation-orbit-a"/><div className="generation-orbit generation-orbit-b"/><div className="generation-stage-inner"><div className="generation-disc"><div className="generation-disc-core"><AudioLines size={34}/></div><div className="generation-equalizer"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div><div className="generation-brand">CDS <span>MUSIC</span></div><h1>Votre musique prend forme.</h1><p className="generation-track-name">{savedCreations.find(c=>c.id===generationFocus)?.title||"Votre création"}</p><div className="generation-progress"><i/></div><span className="generation-caption generation-live-status"><i className="generation-live-dot"/> CRÉATION EN COURS</span><p key={waitMessageIndex} className="generation-wait-note">{generationWaitMessages[waitMessageIndex]}</p></div></section>
        ) : paymentResult==="success"&&returnedOrderId&&!currentUser ? (
          <section className="content creator-content"><div className="generation-stage guest-generation-stage" aria-live="polite"><div className="generation-stage-inner">
            {!guestOrderStatus||["generating","awaiting_payment","paid","queue_error"].includes(guestOrderStatus.status) ? <><div className="generation-disc"><div className="generation-disc-core"><AudioLines size={34}/></div><div className="generation-equalizer"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div><div className="generation-brand">CDS <span>MUSIC</span></div><h1>{guestOrderStatus?.status==="queue_error"?"Nous vérifions votre création.":"Votre musique prend forme."}</h1><p className="generation-track-name">{guestOrderStatus?.status==="queue_error"?"Un instant supplémentaire":"Votre chanson arrive bientôt"}</p><div className="generation-progress"><i/></div><span className="generation-caption generation-live-status"><i className="generation-live-dot"/>{guestOrderStatus?.status==="queue_error"?" VÉRIFICATION EN COURS":" CRÉATION EN COURS"}</span><p key={waitMessageIndex} className="generation-wait-note">{generationWaitMessages[waitMessageIndex]}</p></> : guestOrderStatus.status==="ready" ? <><div className="generation-ready-icon"><BadgeCheck size={36}/></div><div className="generation-brand">CDS <span>MUSIC</span></div><h1>Votre chanson est prête.</h1><p className="generation-track-name">{guestOrderStatus.title||"Votre création"}</p><a className="primary-btn" href={guestOrderStatus.downloadUrl}><Download size={17}/> Télécharger</a></> : <><div className="generation-ready-icon"><Headphones size={34}/></div><div className="generation-brand">CDS <span>MUSIC</span></div><h1>Une vérification est nécessaire.</h1><p className="generation-track-name">{guestOrderStatus.message||"Contactez notre assistance."}</p></>}
          </div></div></section>
        ) : showCreate ? (
          <section className="content creator-content">
            <div className="creator-page-heading">
              <h1>Créez ma chanson<span>.</span></h1>
          
            </div>
            <div className="creator-layout">
              <div className="creator-main panel">
                <div className="stepper">
                  {[["1","Idée"],["2","Style"],["3","Paroles"],["4","Validation"],["5","E-mail"]].map(([n,l],i) => <div className={`step-item ${step === i+1 ? "current" : step > i+1 ? "done" : ""}`} key={n} aria-current={step===i+1?"step":undefined}><span className="step-number">{step > i+1 ? <Check size={13}/> : n}</span><span>{l}</span></div>)}
                </div>
                {step === 1 && <div className="form-step">
                  <div className="step-title"><span>ÉTAPE 1 / 4</span><h2>Quelle chanson souhaitez-vous créer ?</h2><p>Choisissez votre point de départ. Vous pourrez préciser votre idée ensuite.</p></div>
                  <div className="creation-types">
                    {[
                      ["libre","Création libre","Une idée, une émotion, un univers…",WandSparkles],
                      ["personnalisee","Chanson personnalisée","Pour une personne, une histoire ou un message.",Heart],
                      ["evenement","Un événement","Anniversaire, mariage, célébration, hommage…",CalendarDays],
                      ["marque","Une marque ou un projet","Jingle, publicité, identité sonore…",Megaphone]
                    ].map(([id,name,desc,Icon]) => <button key={id} type="button" className={`type-card ${kind===id?"selected":""}`} onClick={() => setKind(id)}><span className="type-symbol"><Icon size={25} strokeWidth={1.8}/></span><span className="type-copy"><strong>{name}</strong><small>{desc}</small></span><span className="radio-dot">{kind===id && <Check size={12}/>}</span></button>)}
                  </div>
                  <label className="field-label" htmlFor="idea">Décrivez votre idée <span>Obligatoire · 8 caractères minimum</span></label>
                  <textarea id="idea" className="idea-input" maxLength={2000} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Ex. : Une chanson pleine d’énergie qui parle de persévérance et de réussite…"/>
                  <div className="field-hint"><Sparkles size={14}/> Même quelques mots suffisent. Vous pourrez affiner votre idée à l’étape suivante.</div>
                  <div className="step-actions"><span className="privacy-note"><LockKeyhole size={14}/> Votre idée reste confidentielle.</span><button className="primary-btn" disabled={prompt.trim().length<8} onClick={() => setStep(2)}>Continuer <ChevronRight size={17}/></button></div>
                </div>}
                {step === 2 && <div className="form-step">
                  <div className="step-title"><span>ÉTAPE 2 / 4</span><h2>Définissons votre univers sonore.</h2><p>Choisissez une direction. Notre moteur musical s’occupe du reste.</p></div>
                  <label className="field-label">Styles musicaux <span>1 à 3 styles maximum</span></label><div className="chip-grid">{genres.map(g=><button type="button" key={g} className={`choice-chip ${genresSelected.includes(g)?"chosen":""}`} aria-pressed={genresSelected.includes(g)} onClick={()=>toggleGenre(g)}>{g}{genresSelected.includes(g)?" ✓":""}</button>)}</div>
                  <label className="field-label">Ambiance recherchée</label><div className="chip-grid mood-grid">{moods.map(m=><button key={m} className={`choice-chip ${mood===m?"chosen":""}`} onClick={()=>setMood(m)}>{m}</button>)}</div>
                  <div className="field-columns">
                    <div><label className="field-label" htmlFor="language">Langue chantée</label><select id="language" value={language} onChange={e=>setLanguage(e.target.value)}>{["Français","Anglais","Espagnol","Portugais","Fon","Yoruba","Swahili","Arabe"].map(x=><option key={x}>{x}</option>)}</select></div>
                    <div><label className="field-label" htmlFor="voice">Voix</label><select id="voice" value={voice} onChange={e=>setVoice(e.target.value)}><option>Voix au choix</option><option>Voix masculine</option><option>Voix féminine</option><option>Voix en duo</option><option>Instrumental uniquement</option></select></div>
                  </div>
                  <div className="field-columns"><div><label className="field-label" htmlFor="tempo">Tempo / rythme</label><select id="tempo" value={tempo} onChange={e=>setTempo(e.target.value)}><option>Lent · 60–80 BPM</option><option>Modéré · 90–110 BPM</option><option>Entraînant · 110–125 BPM</option><option>Rapide · 125–145 BPM</option><option>Très rapide · 145–170 BPM</option></select></div><div><label className="field-label" htmlFor="duration">Durée cible</label><select id="duration" value={duration} onChange={e=>setDuration(e.target.value)}><option value="90">1 min 30</option><option value="120">2 minutes</option><option value="150">2 min 30</option><option value="180">3 minutes</option><option value="210">3 min 30</option><option value="240">4 minutes</option></select></div></div><label className="field-label">Instruments souhaités <span>Jusqu’à 3 · facultatif</span></label><div className="chip-grid">{["Piano","Guitare","Basse","Batterie","Percussions africaines","Balafon","Kora","Synthétiseur","Cordes","Cuivres","Saxophone"].map(x=><button type="button" key={x} className={`choice-chip ${instruments.includes(x)?"chosen":""}`} aria-pressed={instruments.includes(x)} onClick={()=>toggleInstrument(x)}>{x}{instruments.includes(x)?" ✓":""}</button>)}</div><div className="field-hint"><Sparkles size={14}/> Ces réglages guident le moteur ; leur rendu exact et la durée peuvent varier selon le modèle utilisé.</div>
                  <label className="field-label" htmlFor="songtitle">Titre souhaité <span>Facultatif</span></label><input id="songtitle" maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Donnez un titre à votre chanson"/>
                  <div className="step-actions"><button className="secondary-btn" onClick={()=>setStep(1)}><ChevronLeft size={17}/> Retour</button><button className="primary-btn" onClick={()=>{setStep(3);if(!String(voice).toLowerCase().includes("instrumental")&&!lyrics.trim())suggestLyrics();}}>Proposer les paroles <ChevronRight size={17}/></button></div>
                </div>}
                {step === 3 && <div className="form-step">
                  <div className="step-title"><span>ÉTAPE 3 / 4</span><h2>Écrivons les paroles de votre chanson.</h2><p>Notre assistant vous propose un premier texte. Vous pouvez le modifier librement avant de valider.</p></div>
                  {String(voice).toLowerCase().includes("instrumental") ? <div className="lyrics-empty"><Headphones size={24}/><strong>Création instrumentale</strong><p>Vous avez choisi une chanson sans voix. Aucune parole n’est nécessaire.</p></div> : <>
                    <div className="lyrics-toolbar"><span><Sparkles size={15}/> PROPOSITION DE L’IA CLOUDFLARE</span><button className="secondary-btn" disabled={lyricsBusy} onClick={suggestLyrics}>{lyricsBusy?"Rédaction en cours…":"Regénérer les paroles"}</button></div>
                    {lyricsBusy && <div className="lyrics-loading"><span className="loading-dot"/> L’assistant rédige une proposition originale…</div>}
                    {lyricsError && <div className="lyrics-error">{lyricsError} Vous pouvez saisir vos propres paroles ci-dessous ou réessayer.</div>}
                    <label className="field-label" htmlFor="lyrics-editor">Paroles proposées · Modifiables</label>
                    <textarea id="lyrics-editor" className="idea-input lyrics-editor" value={lyrics} onChange={e=>setLyrics(e.target.value)} placeholder="Les paroles de votre chanson apparaîtront ici. Vous pouvez aussi les écrire vous-même…" maxLength={3500}/>
                    <div className="field-hint"><Sparkles size={14}/> Prenez le temps de corriger les noms, les expressions et les passages importants. Seule votre version validée sera utilisée.</div>
                  </>}
                  <div className="step-actions"><button className="secondary-btn" onClick={()=>setStep(2)}><ChevronLeft size={17}/> Retour</button><button className="primary-btn" disabled={!String(voice).toLowerCase().includes("instrumental")&&!lyrics.trim()||lyricsBusy} onClick={()=>setStep(4)}>Valider les paroles <ChevronRight size={17}/></button></div>
                </div>}
                {step === 4 && <div className="form-step">
                  <div className="step-title"><span>ÉTAPE 4 / 4</span><h2>Votre chanson est prête à prendre forme.</h2><p>Vérifiez votre projet et confirmez. La génération audio sera lancée avec votre crédit ou après paiement.</p></div>
                  <div className="summary-card"><div className="summary-icon"><Disc3 size={25}/></div><div><small>VOTRE CRÉATION</small><strong>{title||"Nouvelle création"}</strong></div></div>
                  <div className="summary-grid"><div><small>STYLES</small><strong>{genre}</strong></div><div><small>AMBIANCE</small><strong>{mood}</strong></div><div><small>TEMPO</small><strong>{tempo}</strong></div><div><small>DURÉE CIBLE</small><strong>{Math.floor(Number(duration)/60)} min</strong></div><div><small>INSTRUMENTS</small><strong>{instruments.length?instruments.join(", "):"Selon le style"}</strong></div><div><small>LANGUE</small><strong>{effectiveLanguage || "Langue à préciser"}</strong></div><div><small>VOIX</small><strong>{voice}</strong></div></div>
                  {prompt && <div className="summary-prompt"><small>VOTRE IDÉE</small><p>{prompt}</p></div>}
                  {lyrics && <div className="summary-prompt lyrics-preview"><small>PAROLES VALIDÉES</small><p>{lyrics}</p><button className="text-back" onClick={()=>setStep(3)}>Modifier les paroles</button></div>}
                  <div className="step-actions"><button className="secondary-btn" onClick={()=>setStep(3)}><ChevronLeft size={17}/> Retour</button><button className="primary-btn" onClick={async()=>{if(!currentUser){setStep(5);return;}const saved=await saveCreation();if(saved){setShowCreate(false);if(generationCredits>0){setActive("Ma bibliothèque");await generateCreation(saved.id);}else{setActive("Forfaits & tarifs");notify("Votre projet est conservé. Choisissez un pack de crédits, puis lancez votre chanson depuis votre bibliothèque.");}}}}>Confirmer ma chanson <ChevronRight size={17}/></button></div>
                  <p className="demo-disclaimer">{generationCredits>0?generationCredits+" crédit(s) disponible(s) : la génération démarre maintenant.":"À l’étape suivante, indiquez votre e-mail pour payer et recevoir votre chanson sans créer de compte."}</p>
                </div>}
                {step === 5 && <div className="form-step">
                  <div className="step-title"><span>DERNIÈRE ÉTAPE · AVANT PAIEMENT</span><h2>Où devons-nous vous envoyer votre chanson ?</h2><p>Nous conservons votre projet. Après paiement, vous recevrez un e-mail dès que le fichier audio sera prêt, même si vous quittez le site.</p></div>
                  <form className="guest-checkout-form" onSubmit={startGuestPayment}>
                    <label className="field-label" htmlFor="guest-email">Votre adresse e-mail</label>
                    <input id="guest-email" className="guest-email-input" type="email" autoComplete="email" required value={guestEmail} onChange={e=>setGuestEmail(e.target.value)} placeholder="vous@exemple.com"/>
                    <div className="guest-delivery-note"><ShieldCheck size={18}/><span><strong>Livraison par e-mail</strong><small>Confirmation du paiement, puis lien de téléchargement sécurisé dès que votre chanson est prête.</small></span></div>
                    <label className="guest-consent"><input type="checkbox" checked={guestReminderOptIn} onChange={e=>setGuestReminderOptIn(e.target.checked)}/><span>J’accepte de recevoir au maximum deux rappels par e-mail si je ne termine pas mon paiement. Je peux ignorer ces messages.</span></label>
                    <div className="guest-order-summary"><div><span>Génération d’une chanson</span><strong>400 FCFA</strong></div><small>Pas de compte à créer · Paiement sécurisé par FedaPay</small></div>
                    <div className="step-actions"><button type="button" className="secondary-btn" onClick={()=>setStep(4)}><ChevronLeft size={17}/> Retour</button><button type="submit" className="primary-btn" disabled={guestBusy}>{guestBusy?"Préparation du paiement…":"Continuer vers le paiement · 400 FCFA"} <ChevronRight size={17}/></button></div>
                  </form>
                </div>}
              </div>
              <aside className="creator-aside">
                <div className="aside-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-disc"><AudioLines size={42}/></div><div className="floating-note note-one">♫</div><div className="floating-note note-two">♪</div></div>
                <div className="aside-copy"><span className="eyebrow">L’INSPIRATION N’A PAS DE LIMITE</span><h3>Une idée devient une mélodie.</h3><p>Une chanson pour vous, pour quelqu’un, pour une marque ou simplement pour le plaisir de créer.</p></div>
                <div className="aside-feature"><span><ShieldCheck size={16}/></span><div><strong>Votre création, vos choix</strong><small>Vous gardez le contrôle de votre direction musicale.</small></div></div>
                <div className="aside-feature"><span><Headphones size={16}/></span><div><strong>Une expérience guidée</strong><small>Avancez à votre rythme, étape par étape.</small></div></div>
              </aside>
            </div>
          </section>
        ) : active === "Ma bibliothèque" ? (
          <section className="content">
            <div className="page-heading"><div><div className="eyebrow"><Library size={14}/> VOTRE ESPACE AUDIO</div><h1>Votre bibliothèque<span className="title-dot">.</span></h1><p>Retrouvez vos créations et reprenez votre parcours à tout moment.</p></div><button className="primary-btn" onClick={openCreator}><Plus size={17}/> Créer une chanson</button></div>
            <div className="library-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une chanson..."/></div></div>
            {!currentUser?<div className="library-empty-note"><LockKeyhole size={15}/> Connectez-vous pour consulter vos projets personnels. <button className="text-back" onClick={()=>setAccountOpen(true)}>Se connecter</button></div>:<><div className="track-list">{savedCreations.filter(t=>(t.title+t.genre+t.mood).toLowerCase().includes(query.toLowerCase())).map(t=><TrackRow key={t.id} track={{title:t.title,style:t.genre+" · "+t.mood,date:new Date(t.created_at||Date.now()).toLocaleDateString("fr-FR"),duration:"—",audioUrl:t.audio_key?(t.audio_key.startsWith("http")?t.audio_key:"/api/audio/"+t.id):"",status:t.status==="ready"?"Prête":t.status==="failed"?"Échec":t.status==="generating"?"En cours":"À débloquer",color:"violet"}} playing={false} onPlay={()=>{if(!t.audio_key){if(generationCredits>0)generateCreation(t.id);else notify("La chanson sera générée après confirmation du paiement.");}}} onDownload={()=>t.audio_key?(()=>{const a=document.createElement("a");a.href=t.audio_key.startsWith("http")?t.audio_key:"/api/audio/"+t.id;a.download=(t.title||"cds-music")+".mp3";a.click();})():(generationCredits>0?generateCreation(t.id):startOrder(1,t.id))}/>)}</div>{savedCreations.length===0&&<div className="library-empty-note"><Library size={15}/> Votre bibliothèque est vide. Lancez une création pour la retrouver ici.</div>}</>}
          </section>
        ) : active === "Forfaits & tarifs" ? (
          <section className="content">
            <div className="page-heading centered-heading"><div><div className="eyebrow"><Wallet size={14}/> TARIFS SIMPLES ET TRANSPARENTS</div><h1>Choisissez votre <em>inspiration.</em></h1><p>Un forfait adapté à vos envies. Sans abonnement obligatoire.</p></div></div>
            <div className="pricing-grid">{packs.map(p=><div key={p.count} className={`price-card ${p.featured?"price-featured":""}`}>{p.featured&&<div className="popular-label">LE PLUS CHOISI</div>}<div className="price-count">{p.count}<span> chanson{p.count>1?"s":""}</span></div><div className="price-amount">{p.price==="À définir"?p.price:<>{p.price}<small> FCFA</small></>}</div><p>{p.note}</p><ul><li><Check size={15}/> Créations musicales personnalisées</li><li><Check size={15}/> Accès à votre espace de commande</li><li><Check size={15}/> Téléchargement audio après livraison</li></ul><button className={p.featured?"primary-btn":"secondary-btn"} onClick={()=>startOrder(p.count)}>{pack===p.count?"Commander ce forfait":"Choisir ce forfait"} <ChevronRight size={16}/></button></div>)}</div>
            <div className="pricing-foot"><ShieldCheck size={17}/> Paiement sécurisé · Aucun abonnement · Accès à votre espace personnel</div>
          </section>
        ) : (
          <section className="content">
            <div className="music-landing-hero">
              <div className="landing-orb landing-orb-one"/><div className="landing-orb landing-orb-two"/>
              <div className="landing-topline"><span><i/> STUDIO MUSICAL IA</span><span>UNE IDÉE. UNE CHANSON. VOUS.</span></div>
              <div className="landing-center">
                <div className="eyebrow"><Sparkles size={14}/> CDS MUSIC · VOTRE STUDIO CRÉATIF</div>
                <h1>Faites entendre<br/><em>ce que vous imaginez.</em></h1>
                <p>Votre idée devient une chanson.</p>
                <button className="primary-btn landing-create-btn" onClick={openCreator}><Sparkles size={17}/> Créer ma chanson <ArrowUpRight size={16}/></button>
                <div className="landing-tags"><span>Afrobeat</span><span>Gospel</span><span>R&B</span><span>Amapiano</span><span>Zouk</span></div>
              </div>
              <div className="landing-art-row" aria-hidden="true">
                <div className="landing-art-card art-card-a"><div className="art-shape"><AudioLines size={28}/></div><span>01 · ÉMOTION</span><strong>Une histoire à raconter</strong></div>
                <div className="landing-art-card art-card-b"><div className="art-shape"><Disc3 size={28}/></div><span>02 · RYTHME</span><strong>Un son qui vous ressemble</strong></div>
                <div className="landing-art-card art-card-c"><div className="art-shape"><Mic2 size={28}/></div><span>03 · SIGNATURE</span><strong>Votre univers, en musique</strong></div>
              </div>
              <div className="landing-bottomline"><span><ShieldCheck size={14}/> Simple à créer</span><span><Headphones size={14}/> Écoutez votre idée prendre vie</span><button onClick={()=>setActive("Forfaits & tarifs")}>Voir les tarifs <ArrowUpRight size={14}/></button></div>
            </div>
            <div className="section-heading"><div><span className="eyebrow">VOTRE MUSIQUE, VOS RÈGLES</span><h2>Qu’avez-vous envie de créer ?</h2></div><span className="section-sub">Tout commence avec votre inspiration.</span></div>
            <section className="showcase-section" aria-labelledby="showcase-title">
              <div className="section-heading showcase-heading"><div><span className="eyebrow">À DÉCOUVRIR EN MUSIQUE</span><h2 id="showcase-title">Quelques créations du studio.</h2><p>Écoutez nos réalisations et imaginez la vôtre.</p></div></div>
              <div className="showcase-grid">
                <article className="showcase-card"><img src="/showcase/covers/cds-music.png" alt="Pochette CDS Music"/><div className="showcase-card-body"><span className="showcase-kicker">CRÉATION DU STUDIO</span><h3>CDS Music</h3><ShowcasePlayer src="/api/showcase-audio/cds-music"/></div></article>
                <article className="showcase-card"><img src="/showcase/covers/joyeux-anniversaire-fernande.png" alt="Pochette Joyeux anniversaire Fernande"/><div className="showcase-card-body"><span className="showcase-kicker">CHANSON PERSONNALISÉE</span><h3>Joyeux anniversaire Fernande</h3><ShowcasePlayer src="/api/showcase-audio/joyeux-anniversaire-fernande"/></div></article>
                <article className="showcase-card"><img src="/showcase/covers/mon-amour-pour-toujours.png" alt="Pochette romantique Mon amour pour toujours"/><div className="showcase-card-body"><span className="showcase-kicker">DUO ROMANTIQUE</span><h3>Toi et moi, pour toujours</h3><ShowcasePlayer src="/api/showcase-audio/toi-et-moi-pour-toujours"/></div></article>
                <article className="showcase-card"><img src="/showcase/covers/maman-pardonne-moi.png" alt="Pochette Maman, pardonne-moi"/><div className="showcase-card-body"><span className="showcase-kicker">HOMMAGE À UNE MÈRE</span><h3>Maman, pardonne-moi</h3><ShowcasePlayer src="/api/showcase-audio/maman-pardonne-moi"/></div></article>
                <article className="showcase-card"><img src="/showcase/covers/tu-mas-brise-le-coeur.png" alt="Pochette Tu m’as brisé le cœur"/><div className="showcase-card-body"><span className="showcase-kicker">AFRO-ZOUK · VOIX FÉMININE</span><h3>Tu m’as brisé le cœur</h3><ShowcasePlayer src="/api/showcase-audio/tu-mas-brise-le-coeur"/></div></article>
                <article className="showcase-card"><img src="/showcase/covers/je-ne-vais-pas-abandonner.png" alt="Pochette Je ne vais pas abandonner"/><div className="showcase-card-body"><span className="showcase-kicker">CHANSON INSPIRANTE</span><h3>Je ne vais pas abandonner</h3><ShowcasePlayer src="/api/showcase-audio/je-ne-vais-pas-abandonner"/></div></article>
              </div>
            </section>
            <div className="quick-grid">
              <button className="quick-card" onClick={openCreator}><span className="quick-icon purple"><Sparkles size={20}/></span><strong>Une création libre</strong><small>Créez librement.</small><span className="quick-arrow"><ArrowUpRight size={17}/></span></button>
              <button className="quick-card" onClick={()=>{setKind("personnalisee");openCreator();}}><span className="quick-icon pink"><Heart size={20}/></span><strong>Une chanson personnalisée</strong><small>Une chanson qui vous ressemble.</small><span className="quick-arrow"><ArrowUpRight size={17}/></span></button>
              <button className="quick-card" onClick={()=>{setKind("evenement");openCreator();}}><span className="quick-icon gold"><Disc3 size={20}/></span><strong>Un événement</strong><small>Célébrez vos moments.</small><span className="quick-arrow"><ArrowUpRight size={17}/></span></button>
              <button className="quick-card" onClick={()=>{setKind("marque");openCreator();}}><span className="quick-icon cyan"><AudioLines size={20}/></span><strong>Une identité sonore</strong><small>Votre signature sonore.</small><span className="quick-arrow"><ArrowUpRight size={17}/></span></button>
            </div>
            <nav className="seo-topic-links" aria-label="Découvrir les créations musicales">
              <a href="/chanson-personnalisee/">Chanson personnalisée</a>
              <a href="/chanson-anniversaire/">Chanson d’anniversaire</a>
              <a href="/chanson-mariage/">Chanson de mariage</a>
              <a href="/jingle-publicitaire/">Jingle publicitaire</a>
            </nav>
            <div className="home-intro-band">
              <div><span className="eyebrow">DE L’IDÉE AU MORCEAU</span><h2>Votre histoire mérite<br/>sa propre bande-son.</h2><p>Une idée suffit pour commencer.</p><button className="primary-btn" onClick={openCreator}>Imaginer ma chanson <ArrowUpRight size={17}/></button></div>
              <div className="home-intro-art"><div className="intro-disc"><Disc3 size={66}/></div><span className="intro-note note-a">♪</span><span className="intro-note note-b">♫</span><span className="intro-tag">100 % votre univers</span></div>
            </div>
            <div className="section-heading home-section-heading"><div><span className="eyebrow">UN PARCOURS SIMPLE</span><h2>De votre idée à votre chanson.</h2></div><span className="section-sub">Vous gardez le fil à chaque étape.</span></div>
            <div className="process-grid">
              <article className="process-card"><span className="process-index">01</span><div className="process-icon"><Mic2 size={22}/></div><h3>Racontez votre idée</h3><p>Décrivez l’occasion, le message ou l’émotion que vous voulez transmettre.</p></article>
              <article className="process-card"><span className="process-index">02</span><div className="process-icon"><SlidersHorizontal size={22}/></div><h3>Choisissez votre univers</h3><p>Définissez le style, l’ambiance, la langue et le type de voix souhaité.</p></article>
              <article className="process-card"><span className="process-index">03</span><div className="process-icon"><Headphones size={22}/></div><h3>Préparez votre création</h3><p>Retrouvez vos choix et votre forfait dans un parcours clair, sans complication.</p></article>
            </div>
            <div className="section-heading home-section-heading"><div><span className="eyebrow">DES POSSIBILITÉS SANS FRONTIÈRES</span><h2>Une chanson pour chaque occasion.</h2></div></div>
            <div className="occasion-grid">
              <article className="occasion-card occasion-warm"><span>01 / PERSONNEL</span><Heart size={25}/><h3>Les mots que l’on n’oublie pas.</h3><p>Un anniversaire, une déclaration, un hommage ou un merci qui vient du cœur.</p><button onClick={()=>{setKind("personnalisee");openCreator();}}>Créer une chanson personnelle <ArrowUpRight size={16}/></button></article>
              <article className="occasion-card occasion-green"><span>02 / CÉLÉBRATION</span><Disc3 size={25}/><h3>Faites de vos moments un souvenir.</h3><p>Mariage, fête, réussite, naissance ou événement : donnez le ton à votre célébration.</p><button onClick={()=>{setKind("evenement");openCreator();}}>Créer pour un événement <ArrowUpRight size={16}/></button></article>
              <article className="occasion-card occasion-dark"><span>03 / PROFESSIONNEL</span><AudioLines size={25}/><h3>Faites entendre votre identité.</h3><p>Jingle, musique publicitaire ou signature sonore pour votre activité et vos projets.</p><button onClick={()=>{setKind("marque");openCreator();}}>Créer pour ma marque <ArrowUpRight size={16}/></button></article>
            </div>
            <div className="section-heading home-section-heading"><div><span className="eyebrow">EXPLOREZ LES COULEURS MUSICALES</span><h2>Quel sera votre son ?</h2></div><span className="section-sub">Un style pour chaque émotion.</span></div>
            <div className="genre-showcase">{[["Afrobeat","Rythmes solaires"],["Amapiano","Groove et profondeur"],["Gospel","Force et émotion"],["Zouk","Douceur et romance"],["Rap","Mots et caractère"],["Traditionnel","Racines et modernité"]].map(([g,d],i)=><button key={g} className="genre-tile" onClick={()=>{setGenre(g==="Traditionnel"?"Musique traditionnelle":g);openCreator();}}><span>0{i+1}</span><strong>{g}</strong><small>{d}</small><ArrowUpRight size={17}/></button>)}</div>
            <div className="section-heading home-section-heading"><div><span className="eyebrow">POURQUOI CDS MUSIC</span><h2>Une expérience pensée autour de vos idées.</h2></div><span className="section-sub">La liberté de créer, sans parcours compliqué.</span></div>
            <div className="benefit-grid">
              <article className="benefit-card"><span className="benefit-number">01</span><div className="benefit-icon"><WandSparkles size={22}/></div><h3>Votre idée au centre</h3><p>Partez d'une émotion, d'une personne, d'un événement ou d'un projet. Pas besoin de connaître la musique pour commencer.</p></article>
              <article className="benefit-card"><span className="benefit-number">02</span><div className="benefit-icon"><SlidersHorizontal size={22}/></div><h3>Un univers à votre image</h3><p>Choisissez votre style, l'ambiance, la langue et le type de voix qui correspondent à votre intention.</p></article>
              <article className="benefit-card"><span className="benefit-number">03</span><div className="benefit-icon"><Headphones size={22}/></div><h3>Un parcours accompagné</h3><p>Avancez étape par étape, vérifiez vos choix et sélectionnez le forfait qui vous convient.</p></article>
              <article className="benefit-card"><span className="benefit-number">04</span><div className="benefit-icon"><Wallet size={22}/></div><h3>Une formule simple</h3><p>Choisissez le nombre de chansons souhaité. Pas d'abonnement mensuel imposé.</p></article>
            </div>
            <div className="home-manifesto">
              <div className="manifesto-mark"><AudioLines size={34}/></div>
              <div><span className="eyebrow">CDS MUSIC · CDS MUSIC À VOTRE ÉCOUTE</span><h2>Ce n'est pas juste une chanson.<br/><em>C'est votre histoire qui prend forme.</em></h2><p>Un mot, un souvenir, un rêve ou le nom de votre entreprise : chaque création commence par ce que vous souhaitez raconter.</p></div>
              <button className="primary-btn" onClick={openCreator}>Commencer ma création <ArrowUpRight size={17}/></button>
            </div>
            <div className="home-pricing">
              <div><span className="eyebrow">SIMPLE ET SANS ABONNEMENT</span><h2>La bonne formule<br/>pour votre inspiration.</h2><p>Commencez avec une chanson ou choisissez un pack pour donner vie à plusieurs idées.</p><button className="secondary-btn" onClick={()=>setActive("Forfaits & tarifs")}>Voir tous les forfaits <ChevronRight size={16}/></button></div>
              <div className="home-price-highlight"><span>À PARTIR DE</span><strong>400 <small>FCFA</small></strong><p>Pour une chanson</p><div><Check size={15}/> Achat à l’unité</div><div><Check size={15}/> Sans abonnement</div></div>
            </div>
            <div className="faq-strip"><div><span className="eyebrow">BESOIN D’ÊTRE RASSURÉ ?</span><h2>La création commence simplement.</h2></div><div><strong>Faut-il savoir écrire une chanson ?</strong><p>Non. Quelques mots sur votre idée suffisent pour commencer. Vous pourrez préciser votre intention dans le parcours.</p></div><div><strong>Puis-je choisir la langue et le style ?</strong><p>Oui. Le parcours vous permet d’indiquer votre style musical, votre ambiance, la langue et le type de voix.</p></div></div>
            <div className="bottom-banner"><div className="banner-icon"><Headphones size={22}/></div><div><strong>Une idée en tête ? Faisons-en le point de départ.</strong><span>Votre prochain morceau commence ici.</span></div><button onClick={openCreator}>Commencer <ChevronRight size={16}/></button></div>
          </section>
        )}
      </main>
      {introVisible && <div className="intro-screen" role="dialog" aria-label="Bienvenue dans CDS Music">
        <div className="intro-grain"/><div className="intro-aura intro-aura-left"/><div className="intro-aura intro-aura-right"/>
        <div className="intro-content">
          <div className="intro-brand"><img className="intro-full-logo" src="/logo.png" alt="CDS Music" /></div>
          <div className="intro-disc-wrap"><div className="intro-ring intro-ring-one"/><div className="intro-ring intro-ring-two"/><div className="intro-disc"><div className="intro-disc-center"><AudioLines size={28}/></div></div><div className="intro-eq"><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div>
          <div className="intro-copy"><span className="intro-kicker"><i/> VOTRE STUDIO MUSICAL</span><h1>Votre imagination.<br/><em>Votre musique.</em></h1><p>Chaque grande chanson commence par une idée.</p></div>
          <button className="intro-enter" onClick={()=>setIntroVisible(false)}>Entrer dans le studio <ArrowUpRight size={17}/></button>
          <div className="intro-loading"><span>CRÉEZ VOTRE PROPRE UNIVERS SONORE</span><div><i/></div></div>
        </div>
        <div className="intro-footer"><span>CDS MUSIC</span><span>CRÉEZ · RESSENTEZ · PARTAGEZ</span></div>
      </div>}
      {accountOpen && <div className="account-overlay" onClick={()=>setAccountOpen(false)}><section className="account-modal" onClick={e=>e.stopPropagation()}><button className="icon-btn account-close" onClick={()=>setAccountOpen(false)} aria-label="Fermer"><X size={19}/></button><div className="eyebrow"><UserRound size={14}/> VOTRE ESPACE CDS MUSIC</div><h2>{currentUser?"Votre compte":accountMode==="reset"?"Nouveau mot de passe":accountMode==="register"?"Créer votre compte":"Connexion"}</h2>{currentUser?<><p>Connecté en tant que <strong>{currentUser.email}</strong>.</p><p>{savedCreations.length} création(s) · {orders.length} commande(s) · {generationCredits} crédit(s) de génération</p><button className="secondary-btn account-submit" onClick={logout}>Se déconnecter</button></>:<form onSubmit={accountMode==="reset"?resetPassword:submitAccount}>{accountMode==="register"&&<label className="account-field">Nom complet<input value={accountName} onChange={e=>setAccountName(e.target.value)} required minLength={2} autoComplete="name"/></label>}{accountMode!=="reset"&&<label className="account-field">Adresse e-mail<input type="email" value={accountEmail} onChange={e=>setAccountEmail(e.target.value)} required autoComplete="email"/></label>}<label className="account-field">{accountMode==="reset"?"Nouveau mot de passe":"Mot de passe"}<span className="password-control"><input type={showPassword?"text":"password"} value={accountPassword} onChange={e=>setAccountPassword(e.target.value)} required minLength={accountMode==="register"||accountMode==="reset"?10:1} autoComplete={accountMode==="register"||accountMode==="reset"?"new-password":"current-password"}/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?"Masquer le mot de passe":"Afficher le mot de passe"}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span></label>{accountMode==="register"&&<label className="account-field">Confirmer le mot de passe<span className="password-control"><input type={showPassword?"text":"password"} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required minLength={10} autoComplete="new-password"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?"Masquer le mot de passe":"Afficher le mot de passe"}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span></label>}{accountMode==="login"&&<p className="account-switch"><button type="button" onClick={async()=>{const email=accountEmail||window.prompt("Adresse e-mail de votre compte");if(!email)return;setAccountBusy(true);setAccountError("");try{const r=await fetch("/api/auth/forgot-password",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Envoi impossible.");notify(d.message||"Vérifiez votre boîte e-mail.");}catch(err){setAccountError(err.message);}finally{setAccountBusy(false);}}}>Mot de passe oublié ?</button></p>}{accountError&&<p className="account-error">{accountError}</p>}<button className="primary-btn account-submit" disabled={accountBusy}>{accountBusy?"Veuillez patienter…":accountMode==="register"?"Créer mon compte":accountMode==="reset"?"Enregistrer le nouveau mot de passe":"Me connecter"}</button><p className="account-switch">{accountMode==="reset"?"Vous avez retrouvé votre mot de passe ?":accountMode==="register"?"Déjà inscrit ?":"Pas encore de compte ?"} {accountMode!=="reset"&&<button type="button" onClick={()=>{setAccountMode(accountMode==="register"?"login":"register");setAccountError("");}}>{accountMode==="register"?"Se connecter":"Créer un compte"}</button>}{accountMode==="reset"&&<button type="button" onClick={()=>{setAccountMode("login");setResetToken("");window.history.replaceState({},"",window.location.pathname);}}>Se connecter</button>}</p></form>}</section></div>}
      {toast && <div className="toast"><BadgeCheck size={17}/>{toast}</div>}
    </div>
  );
}

function ShowcasePlayer({src}) {
  const audioRef=useRef(null);
  const [playing,setPlaying]=useState(false);
  const [current,setCurrent]=useState(0);
  const [duration,setDuration]=useState(0);
  const fmt=n=>{if(!Number.isFinite(n))return "0:00";return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");};
  const toggle=async()=>{const audio=audioRef.current;if(!audio)return;try{if(audio.paused)await audio.play();else audio.pause();}catch{setPlaying(false);}};
  const seek=e=>{const v=Number(e.target.value);if(audioRef.current){audioRef.current.currentTime=v;setCurrent(v);}};
  const progress=duration?Math.min(100,current/duration*100):0;
  return <div className="showcase-player">
    <audio ref={audioRef} src={src} preload="none" onLoadedMetadata={e=>setDuration(e.currentTarget.duration||0)} onDurationChange={e=>setDuration(e.currentTarget.duration||0)} onTimeUpdate={e=>setCurrent(e.currentTarget.currentTime)} onPlay={e=>{document.querySelectorAll("audio").forEach(other=>{if(other!==e.currentTarget)other.pause();});setPlaying(true);}} onPause={()=>setPlaying(false)} onEnded={()=>{setPlaying(false);setCurrent(0);}}/>
    <button className="showcase-play" onClick={toggle} aria-label={playing?"Mettre en pause":"Écouter"}>{playing?<Pause size={16}/>:<Play size={16}/>}</button>
    <span className="showcase-time">{fmt(current)}</span>
    <input className="showcase-seek" type="range" min="0" max={duration||100} step="0.1" value={duration?current:0} onChange={seek} style={{"--showcase-progress":progress+"%"}} aria-label="Position dans la chanson"/>
    <span className="showcase-time">{fmt(duration)}</span>
  </div>;
}

function TrackRow({track,playing,onPlay,onDownload}) {
  const audioRef=useRef(null);
  const [isPlaying,setIsPlaying]=useState(false);
  const [currentTime,setCurrentTime]=useState(0);
  const [duration,setDuration]=useState(0);
  const formatTime=value=>{if(!Number.isFinite(value))return "0:00";const m=Math.floor(value/60),s=Math.floor(value%60);return m+":"+String(s).padStart(2,"0");};
  const toggle=async()=>{if(!track.audioUrl){onPlay?.();return;}try{if(audioRef.current.paused)await audioRef.current.play();else audioRef.current.pause();}catch{setIsPlaying(false);}};
  const seek=e=>{const next=Number(e.target.value);if(audioRef.current&&duration){audioRef.current.currentTime=next;setCurrentTime(next);}};
  const progress=duration?Math.min(100,(currentTime/duration)*100):0;
  return <div className="track-row">
    <button className={`track-art ${track.color}`} onClick={toggle} aria-label={isPlaying?"Mettre en pause":"Écouter"}>{isPlaying?<Pause size={19}/>:<Play size={19}/>}</button>
    <div className="track-info">
      <div className="track-title-line"><strong>{track.title}</strong><span className={`status ${track.status==="Prête"?"ready":"pending"}`}>{track.status}</span></div>
      <span className="track-style">{track.style}</span>
      {track.audioUrl&&<div className="track-player">
        <audio ref={audioRef} src={track.audioUrl} preload="metadata" onLoadedMetadata={e=>setDuration(e.currentTarget.duration||0)} onTimeUpdate={e=>setCurrentTime(e.currentTarget.currentTime)} onPlay={e=>{document.querySelectorAll("audio").forEach(other=>{if(other!==e.currentTarget)other.pause();});setIsPlaying(true);}} onPause={()=>setIsPlaying(false)} onEnded={()=>setIsPlaying(false)}/>
        <div className="track-player-controls"><button className="player-toggle" onClick={toggle} aria-label={isPlaying?"Pause":"Lecture"}>{isPlaying?<Pause size={15}/>:<Play size={15}/>}</button><span className="player-time">{formatTime(currentTime)}</span><input className="player-seek" type="range" min="0" max={duration||100} step="0.1" value={duration?currentTime:0} onChange={seek} style={{"--player-progress":progress+"%"}} aria-label="Position dans la chanson"/><span className="player-time">{formatTime(duration)}</span></div>
      </div>}
    </div>
    <div className="track-row-actions"><span className="track-date">{track.date}</span><button className="track-download" onClick={onDownload} aria-label={track.audioUrl?"Télécharger":track.status==="En cours"?"Génération en cours":"Débloquer le téléchargement"}>{track.audioUrl?<Download size={17}/>:track.status==="En cours"?<Clock3 size={17}/>:<Download size={17}/>}</button></div>
  </div>;
}

export default App;