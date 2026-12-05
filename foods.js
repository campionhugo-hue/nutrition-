const FOODS=[
["Banane",89,1.1,0.3,22.8],["Pomme",52,0.3,0.2,13.8],["Orange",47,0.9,0.1,11.8],["Clémentine",47,0.9,0.2,12],
["Fraise",32,0.7,0.3,7.7],["Framboise",52,1.2,0.7,11.9],["Myrtille",57,0.7,0.3,14.5],["Raisin",69,0.7,0.2,18],
["Poire",57,0.4,0.1,15],["Kiwi",61,1.1,0.5,14.7],["Ananas",50,0.5,0.1,13],["Mangue",60,0.8,0.4,15],
["Pêche",39,0.9,0.3,9.5],["Abricot",48,1.4,0.4,11],["Cerise",63,1,0.2,16],["Pastèque",30,0.6,0.2,7.6],
["Melon",34,0.8,0.2,8.2],["Avocat",160,2,14.7,8.5],["Citron",29,1.1,0.3,9],
["Courgette",17,1.2,0.3,3.1],["Carotte",41,0.9,0.2,9.6],["Tomate",18,0.9,0.2,3.9],["Concombre",15,0.7,0.1,3.6],
["Poivron",31,1,0.3,6],["Brocoli",34,2.8,0.4,6.6],["Chou-fleur",25,1.9,0.3,5],["Haricots verts",31,1.8,0.2,7],
["Épinards",23,2.9,0.4,3.6],["Salade verte",15,1.4,0.2,2.9],["Aubergine",25,1,0.2,5.9],["Champignons",22,3.1,0.3,3.3],
["Oignon",40,1.1,0.1,9.3],["Courge butternut",45,1,0.1,12],["Poireau",61,1.5,0.3,14],["Petits pois",81,5.4,0.4,14.5],
["Maïs doux",86,3.3,1.4,19],["Betterave cuite",44,1.7,0.2,10],["Chou rouge",31,1.4,0.2,7],["Asperges",20,2.2,0.1,3.9],
["Patate douce crue",86,1.6,0.1,20],["Patate douce cuite",90,2,0.2,21],["Pomme de terre crue",77,2,0.1,17],
["Riz blanc cru",360,7,0.6,79],["Riz cuit",130,2.7,0.3,28],["Pâtes crues",357,12.5,1.5,71],["Pâtes cuites",158,5.8,0.9,31],
["Semoule crue",360,12.7,1.1,73],["Quinoa cru",368,14,6,64],["Boulgour cuit",83,3.1,0.2,18.6],
["Flocons d'avoine",372,13.5,7,60],["Pain complet",247,13,3.4,41],["Baguette",270,9,1.2,55],
["Lentilles cuites",116,9,0.4,20],["Pois chiches cuits",139,8.9,2.6,23],["Haricots rouges cuits",127,8.7,0.5,22.8],
["Blanc de poulet cru",110,23,1.5,0],["Blanc de poulet cuit",165,31,3.6,0],["Escalope de dinde crue",105,24,1,0],
["Bœuf haché 5% cru",125,21,5,0],["Bœuf haché 15% cru",215,18,15,0],["Steak de bœuf cru",130,21,5,0],
["Filet de porc cru",110,21,3,0],["Jambon blanc",107,18,3.5,0.5],
["Saumon cru",208,20,13,0],["Cabillaud cru",82,18,0.7,0],["Thon en conserve naturel",116,26,1,0],
["Crevettes cuites",99,24,0.3,0.2],["Sardines en conserve",208,25,11,0],["Truite crue",148,21,6.6,0],["Merlu cru",80,17,1,0],
["Œuf entier",143,12.6,9.5,0.7],["Blanc d'œuf",52,11,0.2,0.7],
["Lait demi-écrémé",46,3.3,1.6,4.8],["Yaourt nature",55,4,1.5,6],["Skyr",63,11,0.2,4],["Fromage blanc 0%",45,7.5,0.2,4],
["Emmental râpé",380,28,29,0],["Mozzarella",250,18,19,1.5],["Feta",264,14,21,4],
["Beurre",740,0.7,82,0.6],["Huile d'olive",900,0,100,0],["Crème fraîche épaisse",300,2.2,30,2.5],
["Amandes",579,21,50,22],["Noix",654,15,65,14],["Noix de cajou",553,18,44,30],["Cacahuètes",567,26,49,16],
["Beurre de cacahuète",600,25,50,20],["Chocolat noir 70%",570,8,42,35],["Miel",304,0.3,0,82],["Confiture",250,0.4,0.1,60],
["Tofu",76,8,4.8,1.9],["Houmous",177,8,10,14],["Whey (poudre)",400,80,6,7],["Jus d'orange",45,0.7,0.2,10.4]
];
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const fObj=a=>({name:a[0],per100:{k:a[1],p:a[2],l:a[3],g:a[4]}});
const allFoods=()=>FOODS.map(fObj).concat((db.custom||[]).map(c=>({name:c.n,per100:{k:c.k,p:c.p,l:c.l,g:c.g}})));
let fsDlg=null,sIn=null,sOut=null,fsList=[],sg=[];

/* ---------- Recherche ---------- */
const BTN="display:block;width:100%;margin-top:8px;padding:12px;font-size:15px;border-radius:10px;";
function buildSearch(){
  if(fsDlg)return;
  fsDlg=document.createElement("dialog");
  fsDlg.style.cssText="width:92vw;max-width:480px;border:0;border-radius:16px;padding:16px";
  fsDlg.innerHTML=`<h3 style="margin:0 0 8px">🔎 Rechercher un aliment</h3>
  <input id="fsQ" type="search" placeholder="banane, courgette, riz…" style="width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1px solid #ccc;border-radius:10px">
  <div id="fsRes" style="max-height:50vh;overflow:auto;margin-top:8px"></div>
  <button id="fsWeb" style="${BTN}border:1px solid #ccc;background:#fff">🌐 Chercher en ligne (Open Food Facts)</button>
  <button id="fsX" style="${BTN}border:0;background:#eee">Fermer</button>`;
  document.body.appendChild(fsDlg);
  sIn=fsDlg.querySelector("#fsQ");sOut=fsDlg.querySelector("#fsRes");
  sIn.addEventListener("input",()=>{
    const q=norm(sIn.value.trim());
    fsList=q?allFoods().filter(f=>norm(f.name).includes(q)).slice(0,40):[];
    drawRes(q?"":"Tape le nom d'un aliment.");
  });
  sOut.addEventListener("click",e=>{
    const b=e.target.closest("[data-i]");if(!b)return;
    const f=fsList[+b.dataset.i];
    pending={name:f.name,per100:{...f.per100}};
    fsDlg.close();openQty();
  });
  fsDlg.querySelector("#fsWeb").onclick=()=>webSearch(sIn.value);
  fsDlg.querySelector("#fsX").onclick=()=>fsDlg.close();
}
function drawRes(msg){
  sOut.innerHTML=fsList.length?fsList.map((f,i)=>`<button data-i="${i}" style="display:block;width:100%;text-align:left;padding:10px;margin:4px 0;border:1px solid #eee;border-radius:10px;background:#fff;font-size:15px">${esc(f.name)}<br><small style="color:#666">${Math.round(f.per100.k)} kcal · P ${r1(f.per100.p)} · L ${r1(f.per100.l)} · G ${r1(f.per100.g)} / 100 g</small></button>`).join(""):`<p style="color:#666">${msg||"Aucun résultat. Essaie la recherche en ligne."}</p>`;
}
function openSearch(){
  buildSearch();sIn.value="";fsList=[];drawRes("Tape le nom d'un aliment.");
  fsDlg.showModal();setTimeout(()=>sIn.focus(),150);
}
async function webSearch(q){
  if(!q.trim())return;
  sOut.innerHTML='<p style="color:#666">Recherche en cours…</p>';
  try{
    const r=await fetch("https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=20&fields=product_name,brands,nutriments&search_terms="+encodeURIComponent(q));
    const j=await r.json();
    fsList=(j.products||[]).filter(p=>p.product_name&&p.nutriments).map(p=>{
      const n=p.nutriments;
      const kc=n["energy-kcal_100g"]??(n.energy_100g?n.energy_100g/4.184:0);
      return{name:p.product_name+(p.brands?" ("+p.brands.split(",")[0]+")":""),
        per100:{k:+kc||0,p:+n.proteins_100g||0,l:+n.fat_100g||0,g:+n.carbohydrates_100g||0}};
    }).filter(f=>f.per100.k>0);
    drawRes();
  }catch(e){sOut.innerHTML='<p style="color:#c00">Pas de connexion ou service indisponible.</p>'}
}
function injectSearchBtn(){
  if(document.getElementById("fsBtn"))return;
  const b=document.createElement("button");
  b.id="fsBtn";b.textContent="🔎 Rechercher un aliment (banane, riz…)";
  b.style.cssText="display:block;width:calc(100% - 32px);margin:10px 16px;padding:14px;font-size:16px;font-weight:600;border:0;border-radius:12px;background:#c8102e;color:#fff";
  b.onclick=openSearch;
  const anchor=document.getElementById("list");
  const host=(anchor.closest(".card")||anchor.parentElement);
  host.parentNode.insertBefore(b,host);
}

/* ---------- Photo du tableau nutritionnel ---------- */
function loadTess(){
  return new Promise((ok,ko)=>{
    if(window.Tesseract)return ok();
    const s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
    s.onload=ok;s.onerror=()=>ko(new Error("chargement"));
    document.head.appendChild(s);
  });
}
async function readLabel(file){
  if(!file)return;
  const st=document.getElementById("ocrStatus");
  const say=t=>{if(st)st.textContent=t};
  try{
    say("Chargement du lecteur…");await loadTess();
    say("Lecture de la photo…");
    const res=await Tesseract.recognize(file,"fra",{logger:m=>{if(m.status==="recognizing text")say("Lecture… "+Math.round(m.progress*100)+"%")}});
    const t=res.data.text.replace(/,/g,".");
    const get=re=>{const m=t.match(re);return m?m[1]:""};
    let kc=get(/(\d+(?:\.\d+)?)\s*k[ce][ao]l/i);
    if(!kc){const kj=get(/(\d+(?:\.\d+)?)\s*kj/i);if(kj)kc=Math.round(kj/4.184)}
    const p=get(/prot[ée]ines?\D{0,12}?(\d+(?:\.\d+)?)\s*g/i);
    const l=get(/(?:mati[èe]res?\s+grasses?|lipides?)\D{0,12}?(\d+(?:\.\d+)?)\s*g/i);
    const g=get(/glucides?\D{0,12}?(\d+(?:\.\d+)?)\s*g/i);
    if(kc)mK.value=kc;if(p)mP.value=p;if(l)mL.value=l;if(g)mG.value=g;
    const found=[kc,p,l,g].filter(Boolean).length;
    say(found?`${found}/4 valeurs lues. Vérifie-les (colonne « pour 100 g ») avant de valider.`:"Rien de lisible. Reprends la photo bien nette et de face, ou remplis à la main.");
  }catch(e){say("Lecture impossible (connexion ?). Remplis à la main.")}
}
function setupOCR(){
  let inp=dMan.querySelector("input[type=file]");
  if(!inp){
    const b=document.createElement("button");
    b.type="button";b.textContent="📷 Photo du tableau nutritionnel";
    b.style.cssText="display:block;width:100%;margin:6px 0;padding:12px;font-size:15px;border:1px solid #ccc;border-radius:10px;background:#fff";
    inp=document.createElement("input");inp.type="file";inp.accept="image/*";inp.style.display="none";
    b.onclick=()=>inp.click();
    const box=mName.parentNode;
    box.insertBefore(b,mName);box.insertBefore(inp,mName);
    if(!document.getElementById("ocrStatus")){
      const s=document.createElement("div");s.id="ocrStatus";
      s.style.cssText="font-size:13px;color:#666;margin:4px 0";
      box.insertBefore(s,mName);
    }
  }
  inp.addEventListener("change",()=>{readLabel(inp.files[0]);inp.value=""});
}

/* ---------- Suggestions ---------- */
function suggBox(){
  for(const id of ["sugg","suggest","suggestions","sug"]){const x=document.getElementById(id);if(x&&x.tagName!=="SCRIPT")return x}
  let b=document.getElementById("fsSugg");
  if(b)return b;
  b=document.createElement("div");b.id="fsSugg";
  const h=[...document.querySelectorAll("h1,h2,h3,b,div,span")].find(x=>x.children.length===0&&/atteindre/i.test(x.textContent));
  (h?h.parentElement:document.body).appendChild(b);
  return b;
}
function sgAdd(i){
  const s=sg[i];if(!s)return;
  pending={name:s.f.name,per100:{...s.f.per100}};
  openQty();qtyG.value=s.g;prev();
}
window.suggest=function(t){
  const box=suggBox();
  const rest={k:GOALS.kcal-t.kcal,p:GOALS.p-t.p,l:GOALS.l-t.l,g:GOALS.g-t.g};
  sg=[];
  if(rest.k<=40){box.innerHTML='<p style="margin:6px 0">🎯 Objectif atteint, bravo !</p>';return}
  const pos=n=>Math.max(0,Math.round(n));
  let h=`<p style="margin:6px 0"><b>Il te reste :</b> ${pos(rest.k)} kcal · P ${pos(rest.p)} g · L ${pos(rest.l)} g · G ${pos(rest.g)} g</p>`;
  const sb="display:block;width:100%;text-align:left;margin:4px 0;padding:10px;font-size:14px;border:1px solid #ddd;border-radius:10px;background:#fff";
  const done=new Set(entries().map(e=>e.fav).filter(Boolean));
  const fits=db.favs.map((f,i)=>({f,i,k:f.items.reduce((a,it)=>a+it.grams*it.per100.k/100,0)}))
    .filter(x=>x.f.items.length&&!done.has(x.f.name)&&x.k<=rest.k+60);
  if(fits.length){
    h+='<div style="margin-top:8px"><b>Tes favoris qui rentrent</b></div>';
    fits.forEach(x=>{h+=`<button style="${sb}" onclick="addFav(${x.i})">⭐ ${esc(x.f.name)} · ${Math.round(x.k)} kcal</button>`});
  }
  const by={};allFoods().forEach(f=>by[f.name]=f);
  const plan=[
    ["p","Protéines",rest.p,8,["Blanc de poulet cuit","Skyr","Thon en conserve naturel","Fromage blanc 0%","Œuf entier","Escalope de dinde crue"]],
    ["g","Glucides",rest.g,25,["Riz cuit","Pâtes cuites","Banane","Patate douce cuite","Flocons d'avoine","Pain complet"]],
    ["l","Lipides",rest.l,6,["Amandes","Avocat","Noix","Beurre de cacahuète","Huile d'olive"]]
  ];
  const off=cur.getDate();
  plan.forEach(([m,lab,gap,min,names])=>{
    if(gap<min)return;
    const picks=[];
    for(let i=0;i<names.length&&picks.length<3;i++){const f=by[names[(off+i)%names.length]];if(f)picks.push(f)}
    if(!picks.length)return;
    h+=`<div style="margin-top:8px"><b>${lab} : il manque ~${Math.round(gap)} g</b></div>`;
    picks.forEach(f=>{
      let g=gap/(f.per100[m]/100);
      const maxK=rest.k/(f.per100.k/100);
      const cap=f.per100.k>500?40:300;
      g=Math.min(g,maxK,cap);
      g=Math.max(5,Math.round(g/5)*5);
      sg.push({f,g});
      h+=`<button style="${sb}" onclick="sgAdd(${sg.length-1})">+ ${esc(f.name)} · ${g} g <small style="color:#666">(${Math.round(f.per100.k*g/100)} kcal · ${r1(f.per100[m]*g/100)} g)</small></button>`;
    });
  });
  box.innerHTML=h;
};

injectSearchBtn();
setupOCR();
render();
