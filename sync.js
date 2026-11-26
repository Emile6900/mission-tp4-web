const config=window.TP4_FIREBASE_CONFIG;
if(config){
 shared=true; const oldLocal=state; state={}; render();
 $('reset').hidden=true; $('import').hidden=true; $('export').disabled=true;
 $('syncStatus').textContent='Connexion au service…';
 try{
 const base='https://www.gstatic.com/firebasejs/10.14.1/';
 const {initializeApp}=await import(base+'firebase-app.js');
 const {getAuth,signInWithEmailAndPassword,onAuthStateChanged,signOut}=await import(base+'firebase-auth.js');
 const {getDatabase,ref,onValue,update:dbUpdate,runTransaction}=await import(base+'firebase-database.js');
 const app=initializeApp(config), auth=getAuth(app), db=getDatabase(app), root=ref(db,'tp4');
 let stop=null, error='', pending=0;
 function show(){ $('syncStatus').textContent=error || (!auth.currentUser?'Connectez-vous avec votre compte équipe.':!connected?'Hors ligne · modifications désactivées':!ready?'Chargement du suivi partagé…':pending?'Enregistrement…':'Synchronisé · '+auth.currentUser.email); $('seed').hidden=!(ready&&connected&&Object.keys(oldLocal).length); $('export').disabled=!ready; render(); }
 onValue(ref(db,'.info/connected'),snap=>{connected=snap.val()===true;show()});
 onAuthStateChanged(auth,user=>{if(stop)stop();stop=null;ready=false;state={};error='';$('login').hidden=!!user;$('logout').hidden=!user;if(user){stop=onValue(root,snap=>{state=snap.val()||{};ready=true;show()},()=>{error='Accès refusé : vérifiez les règles et votre UID.';ready=false;show()})}show()});
 $('login').onsubmit=async e=>{e.preventDefault();error='';try{await signInWithEmailAndPassword(auth,$('email').value,$('password').value)}catch{error='Connexion impossible. Vérifiez vos identifiants.';show()}finally{$('password').value=''}};
 $('logout').onclick=()=>signOut(auth).catch(()=>{error='Déconnexion impossible.';show()});
 remoteWrite=async(k,patch)=>{error='';pending++;show();try{await dbUpdate(ref(db,'tp4/'+k),patch)}catch{error='Modification non enregistrée. Réessayez.'}finally{pending--;show()}};
 $('seed').onclick=async()=>{if(!ready||!connected||!confirm('Importer uniquement dans les tâches qui ne possèdent encore aucune donnée en ligne ?'))return;try{const clean={};for(const {s,i} of allTasks()){const k=s.id+'-'+i,v=oldLocal[k];if(v&&typeof v==='object'){clean[k]={done:v.done===true};if(['Tous',...names].includes(v.owner))clean[k].owner=v.owner}}await runTransaction(root,current=>{const next={...(current||{})};for(const [k,v] of Object.entries(clean))if(!(k in next))next[k]=v;return next});$('seed').hidden=true;alert('Import terminé. Les tâches déjà enregistrées ont été conservées.')}catch{error='Import impossible.';show()}};
 }catch(e){$('syncStatus').textContent='Firebase indisponible ou configuration invalide. Vérifiez la configuration et rechargez la page.';console.error(e)}
}
