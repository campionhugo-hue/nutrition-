let reader=null,editing=null,favEd=null;
const NUM=(id,ph,ev)=>'<input id="'+id+'" type="number" inputmode="decimal" step="any" placeholder="'+ph+'"'+(ev?' oninput="'+ev+'"':'')+'>';
const num=id=>parseFloat($(id).value)||0;
const r2=n=>Math.round(n*100)/100;
function ocr(){}

/* ---------- Fenêtre d'ajout : nom et valeurs modifiables ---------- */
(function(){
  const box=document.createElement("div");
  box.innerHTML=' Nom et valeurs pour 100 g (modifiables) :'
    +'<input id="qName" placeholder="Nom">'
    +''+NUM("qK","kcal","prev()")+NUM("qP","Protéines (g)","prev()")+NUM("qL","Lipides (g)","prev()")+NUM("qG2","Glucides (g)","prev()")+'';
  $("dQty").insertBefore(box,$("qtyG"));
  $("qtyInfo").style.display="none";
})();
function readQ(){return{name:$("qName").value.trim()||"Aliment",per100:{k:num("qK"),p:num("qP"),l:num("qL"),g:num("qG2")}}}
function openQty(){
  const p=pending.per100;
  $("qtyName").textContent="Ajouter un aliment";
  $("qName").value=pending.name;
  $("qK").value=r2(p.k);$("qP").value=r2(p.p);$("qL").value=r2(p.l);$("qG2").value=r2(p.g);
  $("qtyG").value="";$("qFav").checked=false;
  mealOptions($("qMeal"));favBox($("qMeal"),$("qFavW"));
  prev();
  $("dQty").showModal();
}
function prev(){
  const q=parseFloat($("qtyG").value),p=readQ().per100;
  if(!(q>0)){$("qPrev").textContent="";return}
  const f=q/100;
  $("qPrev").textContent="= "+Math.round(p.k*f)+" kcal · P "+r1(p.p*f)+" · L "+r1(p.l*f)+" · G "+r1(p.g*f);
}
function confirmQty(){
  const q=parseFloat($("qtyG").value);
  if(!(q>0))return alert("Indique les grammes mangés.");
  const d=readQ();
  const also=$("qFavW").style.display!=="none"&&$("qFav").checked;
  addItem(d.name,q,d.per100,readMeal($("qMeal")),also);
  $("dQty").close();
}

/* ---------- Modifier un aliment de la liste ---------- */
(function(){
  const d=document.createElement("dialog");d.id="dEdit2";
  d.innerHTML=' Modifier'
    +'<input id="eName" placeholder="Nom">'
    +' Valeurs pour 100 g :'
    +''+NUM("eK","kcal","ePreview()")+NUM("eP","Protéines (g)","ePreview()")+NUM("eL","Lipides (g)","ePreview()")+NUM("eG","Glucides (g)","ePreview()")+''
    +' Grammes mangés :'+NUM("eGr","Grammes","ePreview()")
    +''
    +''
    +''
    +'';
  document.body.appendChild(d);
})();
function ePreview(){
  const g=num("eGr"),f=g/100;
  $("ePrev").textContent=g>0?"= "+Math.round(num("eK")*f)+" kcal · P "+r1(num("eP")*f)+" · L "+r1(num("eL")*f)+" · G "+r1(num("eG")*f):"";
}
function openEdit(id){
  editing=entries().find(e=>e.id===id);if(!editing)return;
  const e=editing;
  $("eInfo").textContent=e.fav?"Du favori « "+e.fav+" »":"";
  $("eName").value=e.name;
  $("eK").value=r2(e.per100.k);$("eP").value=r2(e.per100.p);$("eL").value=r2(e.per100.l);$("eG").value=r2(e.per100.g);
  $("eGr").value=r2(e.grams);
  mealOptions($("eMeal"));$("eMeal").value=e.meal||"Autres";
  $("eFavBtn").style.display=favOf(e)?"flex":"none";
  ePreview();
  $("dEdit2").showModal();
}
function applyEdit(also){
  const g=num("eGr");
  if(!(g>0))return alert("Indique les grammes.");
  const e=editing;
  e.name=$("eName").value.trim()||"Aliment";
  e.per100={k:num("eK"),p:num("eP"),l:num("eL"),g:num("eG")};
  e.grams=g;
  e.meal=readMeal($("eMeal"));
  if(also){const x=favOf(e);if(x){x.it.name=e.name;x.it.grams=g;x.it.per100={...e.per100}}}
  save();$("dEdit2").close();render();
}

/* ---------- Gérer les favoris : tout est modifiable ---------- */
(function(){
  const d=document.createElement("dialog");d.id="dFI";
  d.innerHTML=' Aliment du favori'
    +'<input id="fiName" placeholder="Nom">'
    +' Valeurs pour 100 g :'
    +''+NUM("fiK","kcal")+NUM("fiP","Protéines (g)")+NUM("fiL","Lipides (g)")+NUM("fiG","Glucides (g)")+''
    +' Grammes :'+NUM("fiGr","Grammes")
    +'';
  document.body.appendChild(d);
})();
function openFavMgr(){drawFavMgr();$("dFavs").showModal()}
function drawFavMgr(){
  $("favMgr").innerHTML=db.favs.length?db.favs.map((f,i)=>
    ''
    +f.items.map((it,j)=>''
      +''+esc(it.name)+''+r1(it.grams)+' g · '+Math.round(it.per100.k*it.grams/100)+' kcal'
      +'✎'
      +'').join("")
    +'').join("")
    :' Aucun favori.';
}
function favItemEdit(i,j){
  favEd={i,j};
  const it=j>=0?db.favs[i].items[j]:{name:"",grams:100,per100:{k:0,p:0,l:0,g:0}};
  $("fiTitle").textContent=j>=0?"Modifier dans « "+db.favs[i].name+" »":"Ajouter à « "+db.favs[i].name+" »";
  $("fiName").value=it.name;
  $("fiK").value=r2(it.per100.k);$("fiP").value=r2(it.per100.p);$("fiL").value=r2(it.per100.l);$("fiG").value=r2(it.per100.g);
  $("fiGr").value=r2(it.grams);
  $("dFI").showModal();
}
function saveFavItem(){
  const g=num("fiGr");
  if(!(g>0))return alert("Indique les grammes.");
  const f=db.favs[favEd.i];
  const data={name:$("fiName").value.trim()||"Aliment",grams:g,per100:{k:num("fiK"),p:num("fiP"),l:num("fiL"),g:num("fiG")}};
  if(favEd.j>=0)Object.assign(f.items[favEd.j],data);
  else f.items.push({fid:uid(),...data});
  save();$("dFI").close();drawFavMgr();render();
}

/* ---------- Scan ---------- */
function startScan(){
  $("dScan").showModal();$("codeManuel").value="";
  try{
    reader=new ZXing.BrowserMultiFormatReader();
    reader.decodeFromVideoDevice(null,"video",(res)=>{
      if(res){const c=res.getText();stopScan();$("dScan").close();lookup(c)}
    }).catch(e=>alert("Caméra inaccessible : "+e));
  }catch(e){alert("Scanner indisponible, tape le code à la main.")}
}
function stopScan(){try{reader&&reader.reset()}catch(e){}reader=null}
async function lookup(code){
  if(!code)return;
  try{
    const r=await fetch("https://world.openfoodfacts.org/api/v2/product/"+code+".json?fields=product_name,brands,nutriments");
    const j=await r.json();
    if(j.status!==1)return alert("Produit introuvable. Utilise l'ajout manuel.");
    const n=j.product.nutriments||{};
    const kc=n["energy-kcal_100g"]??(n["energy_100g"]?n["energy_100g"]/4.184:0);
    pending={name:(j.product.product_name||"Produit")+(j.product.brands?" ("+j.product.brands.split(",")[0]+")":""),
      per100:{k:+kc||0,p:+n.proteins_100g||0,l:+n.fat_100g||0,g:+n.carbohydrates_100g||0}};
    openQty();
  }catch(e){alert("Pas de connexion ou erreur réseau.")}
}

/* ---------- Manuel ---------- */
function openManual(){
  ["mName","mK","mP","mL","mG","mGr"].forEach(i=>$(i).value="");
  $("mSave").checked=false;$("mFav").checked=false;$("ocrStatus").textContent="";
  mealOptions($("mMeal"));favBox($("mMeal"),$("mFavW"));
  $("dMan").showModal();
}
function addManual(){
  const gr=num("mGr");
  if(!(gr>0))return alert("Indique les grammes mangés.");
  const per={k:num("mK"),p:num("mP"),l:num("mL"),g:num("mG")};
  const name=$("mName").value.trim()||"Aliment";
  if($("mSave").checked)db.custom.push({n:name,k:per.k,p:per.p,l:per.l,g:per.g});
  const also=$("mFavW").style.display!=="none"&&$("mFav").checked;
  addItem(name,gr,per,readMeal($("mMeal")),also);
  $("dMan").close();
}
