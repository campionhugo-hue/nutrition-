const GOALS={kcal:2800,p:142,l:70,g:400};
const KEY="nutri-v1";
const $=id=>document.getElementById(id);
let db=JSON.parse(localStorage.getItem(KEY)||'{}');
db.days=db.days||{};db.favs=db.favs||[];db.custom=db.custom||[];
let cur=new Date();cur.setHours(12,0,0,0);
let pending=null,groups=[];
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const dk=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>{const t=new Date();t.setHours(12,0,0,0);return t};
const entries=()=>db.days[dk(cur)]||(db.days[dk(cur)]=[]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r1=n=>Math.round(n*10)/10;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const val=e=>{const f=e.grams/100;return{k:e.per100.k*f,p:e.per100.p*f,l:e.per100.l*f,g:e.per100.g*f}};

/* Migration des anciennes données */
function mig(it){
  if(it.per100&&it.grams)return it;
  let name=it.name||"Aliment",grams=100;
  const m=name.match(/\s(\d+(?:\.\d+)?)g$/);
  if(m){grams=parseFloat(m[1]);name=name.replace(m[0],"")}
  const f=100/grams;
  it.name=name;it.grams=grams;
  it.per100=it.per100||{k:(it.kcal||0)*f,p:(it.p||0)*f,l:(it.l||0)*f,g:(it.g||0)*f};
  return it;
}
Object.keys(db.days).forEach(k=>db.days[k].forEach(e=>{mig(e);e.meal=e.meal||"Autres"}));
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

/* ---------- Affichage ---------- */
function drawMacros(t){
  const M=[["Protéines","p","#4a8fc7"],["Lipides","l","#e0a850"],["Glucides","g","#82c4d8"]];
  $("macros").innerHTML=' Apports nutritionnels'+M.map(([n,k,c])=>{
    const raw=t[k]/GOALS[k]*100;
    return ''
      +''+n+''
      +''+Math.round(raw)+'% | '+r1(t[k])+'g / '+GOALS[k]+'g'
      +''
      +'';
  }).join("");
}

function renderList(){
  const box=$("list");
  try{
    const es=entries();
    const g={};
    es.forEach(e=>{const m=e.meal||"Autres";(g[m]=g[m]||[]).push(e)});
    groups=Object.keys(g);
    let h=''+es.length+' aliment(s) enregistré(s) ce jour';
    groups.forEach((n,i)=>{
      let K=0,P=0,L=0,G=0;
      g[n].forEach(e=>{const v=val(e);K+=v.k;P+=v.p;L+=v.l;G+=v.g});
      const isFav=db.favs.some(f=>f.name===n);
      h+='';
    });
    if(!es.length)h+=' Rien pour ce jour.';
    box.innerHTML=h;
  }catch(err){
    box.innerHTML=' Erreur : '+esc(err.message)+'';
  }
}

function render(){
  const t=totals();
  $("dateLabel").textContent=label();
  $("kcal").textContent=Math.round(t.kcal);
  $("kcalGoal").textContent=GOALS.kcal+" kcal";
  $("kcalBar").style.width=Math.min(100,t.kcal/GOALS.kcal*100)+"%";
  const rest=GOALS.kcal-t.kcal;
  $("reste").textContent=rest>=0?"Il vous reste "+Math.round(rest)+" kcal !":"Dépassement de "+Math.round(-rest)+" kcal";
  const h1=document.querySelector("header h1");if(h1)h1.textContent="Tableau de bord · v4";
  drawMacros(t);
  $("favs").innerHTML=db.favs.map((f,i)=>'').join("")
    +(db.favs.length?''
    :'Aucun favori. Ajoute des aliments, puis touche « Enregistrer en favori » dans un repas.');
  renderList();
  try{suggest(t)}catch(e){}
}
const MAIN={render,renderList};

/* ---------- Favoris ---------- */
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
  if(old>=0&&!confirm("Remplacer le favori « "+n+" » par le contenu actuel ?"))return;
  const fav={name:n,items:its.map(e=>({fid:uid(),name:e.name,grams:e.grams,per100:{...e.per100}}))};
  its.forEach((e,j)=>{e.meal=n;e.fav=n;e.fid=fav.items[j].fid});
  if(old>=0)db.favs[old]=fav;else db.favs.push(fav);
  save();render();
}
function favRemove(i,j){if(confirm("Retirer cet aliment du favori ?")){db.favs[i].items.splice(j,1);save();drawFavMgr();render()}}
function delFav(i){if(confirm("Supprimer ce favori ?")){db.favs.splice(i,1);save();drawFavMgr();render()}}
function renameFav(i){
  const n=prompt("Nouveau nom :",db.favs[i].name);if(!n)return;
  const o=db.favs[i].name;db.favs[i].name=n;
  Object.keys(db.days).forEach(k=>db.days[k].forEach(e=>{if(e.fav===o){e.fav=n;if(e.meal===o)e.meal=n}}));
  save();drawFavMgr();render();
}
function del(id){
  const e=entries().find(e=>e.id===id);if(!e)return;
  const x=favOf(e);
  if(x&&confirm("Retirer aussi « "+e.name+" » du favori « "+e.fav+" » ?"))x.f.items=x.f.items.filter(i=>i.fid!==e.fid);
  db.days[dk(cur)]=entries().filter(a=>a.id!==id);save();render();
}

/* ---------- Repas ---------- */
function mealOptions(sel){
  const names=[...new Set(["Autres",...db.favs.map(f=>f.name),...entries().map(e=>e.meal||"Autres")])];
  sel.innerHTML=names.map(n=>'').join("")+'';
  sel.value="Autres";
}
function readMeal(sel){let m=sel.value;if(m==="__new")m=prompt("Nom du repas ?")||"Autres";return m}
function favBox(sel,w){w.style.display=db.favs.some(f=>f.name===sel.value)?"block":"none"}
function addItem(name,grams,per100,meal,also){
  const e={id:uid(),name,grams,per100,meal};
  if(also){const f=db.favs.find(f=>f.name===meal);if(f){const fid=uid();f.items.push({fid,name,grams,per100:{...per100}});e.fav=f.name;e.fid=fid}}
  entries().push(e);save();render();
}

/* ---------- Chargement des autres fichiers ---------- */
function loadJS(src,next){
  const s=document.createElement("script");
  s.src=src+"?t="+Date.now();
  s.onload=s.onerror=next;
  document.head.appendChild(s);
}
render();
loadJS("edit.js",()=>loadJS("foods.js",()=>{
  render=MAIN.render;renderList=MAIN.renderList;
  render();
}));
