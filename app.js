const GOALS={kcal:2800,p:142,l:70,g:400};
const KEY="nutri-v1";
let db=JSON.parse(localStorage.getItem(KEY)||'{"days":{},"favs":[],"custom":[]}');
db.custom=db.custom||[];
let cur=new Date();cur.setHours(12,0,0,0);
let pending=null,reader=null,editing=null,groups=[];
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const dk=d=>d.toISOString().slice(0,10);
const today=()=>{const t=new Date();t.setHours(12,0,0,0);return t};
const entries=()=>db.days[dk(cur)]||(db.days[dk(cur)]=[]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r1=n=>Math.round(n*10)/10;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const val=e=>{const f=e.grams/100;return{k:e.per100.k*f,p:e.per100.p*f,l:e.per100.l*f,g:e.per100.g*f}};

function mig(it){
  if(it.per100)return it;
  let name=it.name||"Aliment",grams=100;
  const m=name.match(/\s(\d+(?:\.\d+)?)g$/);
  if(m){grams=parseFloat(m[1]);name=name.replace(m[0],"")}
  const f=100/grams;
  it.name=name;it.grams=grams;
  it.per100={k:(it.kcal||0)*f,p:(it.p||0)*f,l:(it.l||0)*f,g:(it.g||0)*f};
  return it;
}
Object.values(db.days).forEach(a=>a.forEach(e=>{mig(e);e.meal=e.meal||"Autres"}));
db.favs.forEach(f=>f.items.forEach(it=>{mig(it);it.fid=it.fid||uid()}));
save();

function shiftDay(n){cur.setDate(cur.getDate()+n);render()}
function label(){
  const diff=Math.round((cur-today())/86400000);
  const base=cur.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  return (diff===0?"Aujourd'hui · ":diff===1?"Demain · ":diff===-1?"Hier · ":"")+base;
}
function totals(){
  return entries().reduce((a,e)=>{const v=val(e);return{kcal:a.kcal+v.k,p:a.p+v.p,l:a.l+v.l,g:a.g+v.g}},{kcal:0,p:0,l:0,g:0});
}
window.suggest=window.suggest||function(){};

function render(){
  dateLabel.textContent=label();
  const t=totals();
  kcal.textContent=Math.round(t.kcal);
  kcalGoal.textContent=GOALS.kcal+" kcal";
  kcalBar.style.width=Math.min(100,t.kcal/GOALS.kcal*100)+"%";
  const rest=GOALS.kcal-t.kcal;
  reste.textContent=rest>=0?`Il vous reste ${Math.round(rest)} kcal !`:`Dépassement de ${Math.round(-rest)} kcal`;
  const M=[["Protéines","p","#2e8fd0"],["Lipides","l","#f2ab3f"],["Glucides","g","#6ecde0"]];
  macros.innerHTML=" Apports nutritionnels "+M.map(([n,k,c])=>{
    const pct=Math.round(t[k]/GOALS[k]*100);
    return ` ${n}${pct}% | ${r1(t[k])}g / ${GOALS[k]}g
    `}).join("");
  favs.innerHTML=db.favs.map((f,i)=>``).join("")
    +(db.favs.length?``
    :'Aucun favori. Ajoute des aliments, puis touche « Enregistrer en favori » dans un repas.');
  renderList();
  suggest(t);
}

function renderList(){
  const g={};
  entries().forEach(e=>{(g[e.meal||"Autres"]=g[e.meal||"Autres"]||[]).push(e)});
  groups=Object.keys(g);
  list.innerHTML=groups.length?groups.map((n,i)=>{
    const T={k:0,p:0,l:0,g:0};
    g[n].forEach(e=>{const v=val(e);for(const x in T)T[x]+=v[x]});
    const isFav=db.favs.some(f=>f.name===n);
    return ` `;
  }).join(""):' Rien pour ce jour.';
}

/* Favoris */
const favOf=e=>{const f=db.favs.find(f=>f.name===e.fav);const it=f&&f.items.find(i=>i.fid===e.fid);return it?{f,it}:null};
function addFav(i){
  const f=db.favs[i];
  f.items.forEach(it=>entries().push({id:uid(),name:it.name,grams:it.grams,per100:{...it.per100},meal:f.name,fav:f.name,fid:it.fid}));
  save();render();
}
function saveMealFav(i){
  let n=groups[i];
  const its=entries().filter(e=>(e.meal||"Autres")===n);
  if(n==="Autres"){n=prompt("Nom du favori (ex : Petit-déjeuner)");if(!n)return}
  const old=db.favs.findIndex(f=>f.name===n);
  if(old>=0&&!confirm(`Remplacer le favori « ${n} » par le contenu actuel ?`))return;
  const fav={name:n,items:its.map(e=>({fid:uid(),name:e.name,grams:e.grams,per100:{...e.per100}}))};
  its.forEach((e,j)=>{e.meal=n;e.fav=n;e.fid=fav.items[j].fid});
  if(old>=0)db.favs[old]=fav;else db.favs.push(fav);
  save();render();
}
function openFavMgr(){drawFavMgr();dFavs.showModal()}
function drawFavMgr(){
  favMgr.innerHTML=db.favs.length?db.favs.map((f,i)=>` `
    +f.items.map((it,j)=>` ${esc(it.name)}${r1(it.grams)} g `).join("")+` `).join("")
    :' Aucun favori.';
}
function favGrams(i,j){const it=db.favs[i].items[j];const v=parseFloat(prompt("Nouveau grammage (g) :",it.grams));if(v>0){it.grams=v;save();drawFavMgr()}}
function favRemove(i,j){if(confirm("Retirer cet aliment du favori ?")){db.favs[i].items.splice(j,1);save();drawFavMgr();render()}}
function delFav(i){if(confirm("Supprimer ce favori ?")){db.favs.splice(i,1);save();drawFavMgr();render()}}
function renameFav(i){
  const n=prompt("Nouveau nom :",db.favs[i].name);if(!n)return;
  const o=db.favs[i].name;db.favs[i].name=n;
  Object.values(db.days).forEach(a=>a.forEach(e=>{if(e.fav===o){e.fav=n;if(e.meal===o)e.meal=n}}));
  save();drawFavMgr();render();
}

/* Modifier / supprimer un aliment */
function openEdit(id){
  editing=entries().find(e=>e.id===id);if(!editing)return;
  edName.textContent=editing.name;
  edInfo.textContent=editing.fav?`Du favori « ${editing.fav} »`:"";
  edG.value=editing.grams;
  edFavBtn.style.display=favOf(editing)?"flex":"none";
  dEdit.showModal();
}
function applyEdit(also){
  const g=parseFloat(edG.value);if(!g||g<=0)return;
  editing.grams=g;
  if(also){const x=favOf(editing);if(x)x.it.grams=g}
  save();dEdit.close();render();
}
function del(id){
  const e=entries().find(e=>e.id===id);if(!e)return;
  const x=favOf(e);
  if(x&&confirm(`Retirer aussi « ${e.name} » du favori « ${e.fav} » ?`))x.f.items=x.f.items.filter(i=>i.fid!==e.fid);
  db.days[dk(cur)]=entries().filter(a=>a.id!==id);save();render();
}

/* Repas */
function mealOptions(sel){
  const names=[...new Set(["Autres",...db.favs.map(f=>f.name),...entries().map(e=>e.meal||"Autres")])];
  sel.innerHTML=names.map(n=>``).join("")+'';
  sel.value="Autres";
}
function readMeal(sel){let m=sel.value;if(m==="__new")m=prompt("Nom du repas ?")||"Autres";return m}
function favBox(sel,w){w.style.display=db.favs.some(f=>f.name===sel.value)?"block":"none"}
function addItem(name,grams,per100,meal,also){
  const e={id:uid(),name,grams,per100,meal};
  if(also){const f=db.favs.find(f=>f.name===meal);if(f){const fid=uid();f.items.push({fid,name,grams,per100:{...per100}});e.fav=f.name;e.fid=fid}}
  entries().push(e);save();render();
}

/* Scan */
function startScan(){
  dScan.showModal();codeManuel.value="";
  try{
    reader=new ZXing.BrowserMultiFormatReader();
    reader.decodeFromVideoDevice(null,"video",(res)=>{
      if(res){const c=res.getText();stopScan();dScan.close();lookup(c)}
    }).catch(e=>alert("Caméra inaccessible : "+e));
  }catch(e){alert("Scanner indisponible, tape le code à la main.")}
}
function stopScan(){try{reader&&reader.reset()}catch(e){}reader=null}
async function lookup(code){
  if(!code)return;
  try{
    const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments`);
    const j=await r.json();
    if(j.status!==1)return alert("Produit introuvable. Utilise l'ajout manuel.");
    const n=j.product.nutriments||{};
    const kc=n["energy-kcal_100g"]??(n["energy_100g"]?n["energy_100g"]/4.184:0);
    pending={name:(j.product.product_name||"Produit")+(j.product.brands?" ("+j.product.brands.split(",")[0]+")":""),
      per100:{k:+kc||0,p:+n.proteins_100g||0,l:+n.fat_100g||0,g:+n.carbohydrates_100g||0}};
    openQty();
  }catch(e){alert("Pas de connexion ou erreur réseau.")}
}
function openQty(){
  const p=pending.per100;
  qtyName.textContent=pending.name;
  qtyInfo.textContent=`Pour 100 g : ${Math.round(p.k)} kcal · P ${r1(p.p)} · L ${r1(p.l)} · G ${r1(p.g)}`;
  qtyG.value="";qPrev.textContent="";qFav.checked=false;
  mealOptions(qMeal);favBox(qMeal,qFavW);
  dQty.showModal();
}
function prev(){
  const q=parseFloat(qtyG.value),p=pending&&pending.per100;
  if(!q||!p){qPrev.textContent="";return}
  const f=q/100;
  qPrev.textContent=`${Math.round(p.k*f)} kcal · P ${r1(p.p*f)} · L ${r1(p.l*f)} · G ${r1(p.g*f)}`;
}
function confirmQty(){
  const q=parseFloat(qtyG.value);if(!q||q<=0)return;
  const also=qFavW.style.display!=="none"&&qFav.checked;
  addItem(pending.name,q,pending.per100,readMeal(qMeal),also);
  dQty.close();
}

/* Manuel */
function openManual(){
  [mName,mK,mP,mL,mG,mGr].forEach(i=>i.value="");
  mSave.checked=false;mFav.checked=false;ocrStatus.textContent="";
  mealOptions(mMeal);favBox(mMeal,mFavW);
  dMan.showModal();
}
function addManual(){
  const gr=parseFloat(mGr.value);
  if(!gr||gr<=0)return alert("Indique les grammes mangés.");
  const per={k:+mK.value||0,p:+mP.value||0,l:+mL.value||0,g:+mG.value||0};
  const name=mName.value||"Aliment";
  if(mSave.checked)db.custom.push({n:name,k:per.k,p:per.p,l:per.l,g:per.g});
  const also=mFavW.style.display!=="none"&&mFav.checked;
  addItem(name,gr,per,readMeal(mMeal),also);
  dMan.close();
}

/* Charge le fichier 3 (recherche, photo, suggestions) */
const s3=document.createElement("script");
s3.src="foods.js";
document.head.appendChild(s3);
render();
/* ---------- Correctif : liste par repas + apports en une ligne ---------- */
renderList=function(){
  try{
    const g={};
    entries().forEach(e=>{const m=e.meal||"Autres";(g[m]=g[m]||[]).push(e)});
    groups=Object.keys(g);
    let h="";
    groups.forEach((n,i)=>{
      let K=0,P=0,L=0,G=0;
      g[n].forEach(e=>{const v=val(e);K+=v.k;P+=v.p;L+=v.l;G+=v.g});
      const isFav=db.favs.some(f=>f.name===n);
      h+='';
    });
    list.innerHTML=h||' Rien pour ce jour.';
  }catch(err){
    list.innerHTML=' Erreur : '+esc(err.message)+'';
  }
};

render=function(){
  dateLabel.textContent=label();
  const t=totals();
  kcal.textContent=Math.round(t.kcal);
  kcalGoal.textContent=GOALS.kcal+" kcal";
  kcalBar.style.width=Math.min(100,t.kcal/GOALS.kcal*100)+"%";
  const rest=GOALS.kcal-t.kcal;
  reste.textContent=rest>=0?"Il vous reste "+Math.round(rest)+" kcal !":"Dépassement de "+Math.round(-rest)+" kcal";

  const M=[["Protéines","p","#2e8fd0"],["Lipides","l","#f2ab3f"],["Glucides","g","#6ecde0"]];
  macros.innerHTML=" Apports nutritionnels "+M.map(([n,k,c])=>{
    const pct=Math.min(100,t[k]/GOALS[k]*100);
    return ''
      +''+n+''
      +''
      +''+Math.round(t[k])+' / '+GOALS[k]+' g';
  }).join("");

  favs.innerHTML=db.favs.map((f,i)=>'').join("")
    +(db.favs.length?''
    :'Aucun favori. Ajoute des aliments, puis touche « Enregistrer en favori » dans un repas.');

  renderList();
  suggest(t);
};
render();
