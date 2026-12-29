"use strict";
const labels={want:"Por leer",reading:"Leyendo",done:"Leído"};
const normalize=value=>value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim();
const matches=(book,search,state)=>(!state||book.state===state)&&(!search||normalize(book.title+" "+book.author).includes(normalize(search)));
const examples=[
{id:"demo-1",title:"La luz de la ventana",author:"Inés Niebla",state:"reading",rating:0,review:"",quote:"",color:0},
{id:"demo-2",title:"Un mapa de hojas",author:"Nora del Bosque",state:"done",rating:4,review:"Lo leí a ratitos, como si fueran pequeñas postales.",quote:"Las cosas pequeñas también saben cambiar el rumbo.",color:1},
{id:"demo-3",title:"Donde guardamos el verano",author:"Eva Bruma",state:"want",rating:0,review:"",quote:"",color:2},
{id:"demo-4",title:"Té para dos jardines",author:"Mara Cal",state:"done",rating:5,review:"Ideal para una tarde tranquila.",quote:"",color:3},{"id": "demo-5", "title": "La casa de los pájaros", "author": "Clara Alba", "state": "want", "rating": 0, "review": "", "quote": "", "color": 0},{"id": "demo-6", "title": "Las cartas de Iris", "author": "Inés Ríos", "state": "reading", "rating": 0, "review": "", "quote": "", "color": 1},{"id": "demo-7", "title": "El puente de piedra", "author": "Nora Sol", "state": "done", "rating": 4, "review": "", "quote": "", "color": 2},{"id": "demo-8", "title": "Una noche en Kioto", "author": "Lía Paz", "state": "want", "rating": 0, "review": "", "quote": "", "color": 3},{"id": "demo-9", "title": "Cantos de agua", "author": "Clara Alba", "state": "done", "rating": 5, "review": "", "quote": "", "color": 0},{"id": "demo-10", "title": "El jardín invisible", "author": "Mara Cal", "state": "want", "rating": 0, "review": "", "quote": "", "color": 1},{"id": "demo-11", "title": "Los mapas del silencio", "author": "Inés Ríos", "state": "reading", "rating": 0, "review": "", "quote": "", "color": 2},{"id": "demo-12", "title": "La luz de octubre", "author": "Lía Paz", "state": "done", "rating": 4, "review": "", "quote": "", "color": 3}
];
const coverStyles=["romance","fantasia","drama","terror","misterio","ciencia-ficcion","aventura","historica"];
const legacyStyles={landscape:"aventura",botanical:"romance",classic:"historica",celestial:"fantasia"};
const defaultStyles=["aventura","romance","drama","fantasia","historica","misterio","ciencia-ficcion","terror"];
const safeColor=value=>Number.isInteger(value)&&value>=0&&value<=7?value:0;
const safeStyle=(style,color)=>coverStyles.includes(style)?style:Object.hasOwn(legacyStyles,style)?legacyStyles[style]:defaultStyles[safeColor(color)];
const safeImage=value=>typeof value==="string"&&value.length<=280000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)?value:"";
const tidy=x=>Array.isArray(x)?x.filter(b=>b&&typeof b.id==="string"&&typeof b.title==="string"&&typeof b.author==="string"&&Object.hasOwn(labels,b.state)).map(b=>({...b,rating:Number.isInteger(b.rating)&&b.rating>=0&&b.rating<=5?b.rating:0,review:typeof b.review==="string"?b.review:"",quote:typeof b.quote==="string"?b.quote:"",color:safeColor(b.color),coverStyle:safeStyle(b.coverStyle,b.color),coverImage:safeImage(b.coverImage)})):null;
if(typeof module!=="undefined") module.exports={normalize,matches,tidy,examples,safeColor,safeStyle,safeImage};
if(typeof document!=="undefined"){
const $=id=>document.getElementById(id);
const fixture=new URLSearchParams(location.search).has("ejemplo-amplio");
const previewMode=new URLSearchParams(location.search).get("preview")==="1";
let allMode=fixture;
const key="pocketshelf-cottage-demo-v1"+(fixture?"-amplio":""), dialog=$("dialog"),form=$("form"), fields=form.elements;
let books=examples.map(x=>({...x})), active=null, origin=null, readingError=false, pendingDelete=false, lastSurprise=null, editing=false, originBook=null;
if(fixture){const extra=["Las montañas de cristal","El último invernadero","La tinta de junio","El café de la estación","Bosque de nombres","Las cartas de Iris","El paseo del faro","Bajo las nubes verdes","Pan de invierno","Una noche en Kioto","El camino de la luna","La casa de los pájaros","Cuaderno de los mares","La costurera del otoño","El jardín invisible","Un puente en noviembre","La ciudad de papel","Cantos de agua","El viento de agosto","El valle de las luciérnagas","Al borde del cielo","La brújula dorada","Los mapas del silencio","La isla que despierta","El hilo de la niebla","Cartas desde la colina","Cuatro estaciones","Cuaderno de lluvia","La puerta dorada","La luz de octubre","Los días pequeños","Las cosas del bosque","Taller de aves","El roble azul","Historias al alba","Una casa de arena","El verano de Emilia","La noche encendida","Niebla en los montes","Las voces del río"];
for(const [i,title] of extra.entries()){books.push({...examples[i%examples.length],id:"fixture-"+i,title,color:i%4,quote:"",review:""});}}
const shelfButtons=new Map();
const rack=$("shelf");
if(!previewMode)try{const stored=localStorage.getItem(key);if(stored!==null){const decoded=tidy(JSON.parse(stored));if(!decoded)throw Error();books=decoded}}catch{readingError=true;$("status").textContent="No se ha podido leer el guardado local. No se sobrescribirá en esta sesión."}
const node=(tag,text,cls)=>Object.assign(document.createElement(tag),{textContent:text??"",className:cls??""});
function save(message,next=books){
  if(previewMode){$("status").textContent=message;return true}
  try{if(readingError)throw Error();localStorage.setItem(key,JSON.stringify(next));$("status").textContent=message;return true}
  catch{$("status").textContent="No se ha podido guardar. Los datos anteriores se mantienen.";return false}
}
function makeCover(book,type){
  const color=safeColor(book.color),style=safeStyle(book.coverStyle,color),image=safeImage(book.coverImage);
  const cover=node("span","","book-cover color-"+color+" style-"+style);
  cover.setAttribute("aria-hidden","true");
  if(image){
    const img=node("img","","uploaded-cover");img.src=image;img.alt="";cover.classList.add("image-cover");cover.append(img);return cover;
  }
  const title=node("span",book.title||"Tu título","cover-title"), author=node("span",book.author||"Nombre de la autora o autor","cover-author");
  const ns="http://www.w3.org/2000/svg", svg=document.createElementNS(ns,"svg"),use=document.createElementNS(ns,"use");
  svg.setAttribute("viewBox","0 0 160 105");svg.setAttribute("class","cover-motif");svg.setAttribute("aria-hidden","true");use.setAttribute("href","./covers/motifs.svg#"+style);svg.append(use);cover.append(title,svg,author);return cover;
}
const filteredBooks=()=>books.filter(b=>matches(b,$("search").value,$("filter").value));
const visibleBooks=()=>{const found=filteredBooks();return allMode?found:found.slice(0,4)};
function render(){
  const found=filteredBooks(),chosen=visibleBooks(),previous=document.activeElement?.dataset.book;
  rack.replaceChildren();shelfButtons.clear();
  $("surprise").disabled=!found.length;
  $("count").textContent=(chosen.length<found.length?chosen.length+" de "+found.length:chosen.length)+" "+(chosen.length===1?"libro":"libros");
  $("total-count").textContent=books.length;
  $("reading-count").textContent=books.filter(b=>b.state==="reading").length;
  $("done-count").textContent=books.filter(b=>b.state==="done").length;
  $("show-all").hidden=found.length<=4;
  $("show-all").textContent=allMode?"Mostrar selección":"Ver toda la biblioteca";
  $("show-all").setAttribute("aria-expanded",String(allMode));
  $("empty").hidden=chosen.length>0;
  $("empty").textContent=books.length?"No hay libros que coincidan. Prueba otra búsqueda.":"Tu biblioteca está vacía. Añade tu primer libro.";
  for(const book of chosen){
    const row=node("li","","book-item"), button=node("button","","book");
    button.type="button";button.dataset.book=book.id;button.setAttribute("aria-label",book.title+" · "+book.author+" · "+labels[book.state]);
    button.addEventListener("click",()=>openBook(book,button));
    const details=node("span","","book-info");
    details.append(node("strong",book.title,"book-title"),node("span",book.author,"book-author"));
    const meta=node("span","","book-meta");
    const state=node("span",labels[book.state],"state "+book.state);meta.append(state);
    if(book.rating){const rating=node("span","♥ "+book.rating+"/5","rating");rating.setAttribute("aria-label",ratingText(book.rating));meta.append(rating)}
    details.append(meta);button.append(makeCover(book,"cover"),details);row.append(button);rack.append(row);shelfButtons.set(book.id,button);
  }
  if(previous)shelfButtons.get(previous)?.focus({preventScroll:true});
}
function refreshBookmark(){
  const b=books.find(book=>book.quote.trim());$("bookmark").hidden=!b;if(b){$("quote-pick").textContent="«"+b.quote+"»";$("quote-book").textContent=b.title;}
}

const currentBook=()=>books.find(b=>b.id===active);
const ratingText=n=>n?n+" de 5 corazones":"Sin valorar";
function paintRating(){
  const score=Number(fields.namedItem("rating").value)||0;
  form.querySelectorAll("[data-heart]").forEach(mark=>mark.classList.toggle("filled",Number(mark.dataset.heart)<=score));
  $("edit-rating").textContent=ratingText(score);
}
let draftCoverImage="",uploadGeneration=0,uploading=false;
function displayCover(book,live=false){
  const preview=$("detail-cover");preview.replaceChildren();preview.hidden=!book;
  if(book){
    preview.append(makeCover(book,"cover"));
    if(live)preview.append(node("p","Vista previa","preview-caption"));
  }
}
function refreshDraftCover(){
  if(!editing)return;
  const color=Number(fields.namedItem("cover-color").value),style=fields.namedItem("cover-style").value;
  displayCover({title:fields.namedItem("title").value.trim(),author:fields.namedItem("author").value.trim(),color,coverStyle:style,coverImage:draftCoverImage},true);
  $("remove-cover").hidden=!draftCoverImage;
}
function setUploadStatus(message,error=false){
  const status=$("cover-upload-status");status.textContent=message;status.classList.toggle("error",error);
}
function cancelUpload(){
  uploadGeneration++;uploading=false;$("save-book").disabled=false;
}
async function convertCover(file){
  if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw Error("Elige una imagen JPG, PNG o WebP.");
  if(file.size>8*1024*1024)throw Error("La imagen pesa más de 8 MB. Elige otra más ligera.");
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;
    await img.decode();
    if(!img.naturalWidth||!img.naturalHeight)throw Error("No se ha podido abrir la imagen.");
    if(img.naturalWidth>14000||img.naturalHeight>14000||img.naturalWidth*img.naturalHeight>50000000)throw Error("La imagen es demasiado grande. Prueba con una versión más pequeña.");
    let scale=Math.min(1,760/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement("canvas");
    function draw(){canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)}
    draw();let quality=.84,data=canvas.toDataURL("image/jpeg",quality);
    while(data.length>220000&&quality>.56){quality-=.08;data=canvas.toDataURL("image/jpeg",quality)}
    if(data.length>240000){scale*=.72;draw();data=canvas.toDataURL("image/jpeg",.7)}
    if(!safeImage(data))throw Error("No se ha podido preparar una portada ligera. Prueba con otra imagen.");
    return data;
  }finally{URL.revokeObjectURL(url)}
}
$("cover-file").addEventListener("change",async e=>{
  const file=e.target.files?.[0];if(!file)return;
  const generation=++uploadGeneration;uploading=true;$("save-book").disabled=true;setUploadStatus("Preparando imagen…");
  try{
    const data=await convertCover(file);
    if(generation!==uploadGeneration||!editing)return;
    draftCoverImage=data;e.target.value="";setUploadStatus("Imagen lista. Se guarda únicamente en este navegador.");refreshDraftCover();
  }catch(error){
    if(generation!==uploadGeneration||!editing)return;
    e.target.value="";setUploadStatus(error.message||"No se pudo leer la imagen.",true);
  }finally{
    if(generation===uploadGeneration){uploading=false;$("save-book").disabled=false}
  }
});
$("remove-cover").onclick=()=>{cancelUpload();draftCoverImage="";$("cover-file").value="";setUploadStatus("Portada personalizada recuperada.");refreshDraftCover()};
function showDetail(book){
  if(!book)return;
  editing=false;cancelUpload();form.hidden=true;$("read-view").hidden=false;
  $("dialog-title").textContent=book.title;displayCover(book);
  $("read-author").textContent=book.author;$("read-state").textContent=labels[book.state];
  const mark=node("span","","rating-hearts");mark.setAttribute("aria-hidden","true");
  for(let i=1;i<=5;i++)mark.append(node("span",book.rating>=i?"♥":"♡",book.rating>=i?"filled":""));
  $("read-rating").replaceChildren(mark,node("span",ratingText(book.rating)));
  for(const [id,value,empty] of [["read-review",book.review,"Aún no hay reseña."],["read-quote",book.quote,"Aún no hay frase guardada."]]){
    const target=$(id);target.textContent=value||empty;target.classList.toggle("missing",!value);
  }
  $("dialog-title").focus();
}
function showForm(book){
  editing=true;cancelUpload();pendingDelete=false;form.reset();$("error").textContent="";
  $("remove").hidden=!book;$("remove").textContent="Quitar libro";
  $("read-view").hidden=true;form.hidden=false;
  $("dialog-title").textContent=book?"Editar libro":"Añadir libro";
  if(book)for(const property of ["title","author","state","rating","review","quote"])fields.namedItem(property).value=String(book[property]??"");
  const color=book?safeColor(book.color):books.length%8;
  fields.namedItem("cover-color").value=String(color);
  fields.namedItem("cover-style").value=safeStyle(book?.coverStyle,color);
  draftCoverImage=safeImage(book?.coverImage);
  setUploadStatus(draftCoverImage?"Imagen guardada en este navegador. Puedes sustituirla o quitarla.":"No se envía ninguna imagen fuera de este dispositivo.");
  paintRating();refreshDraftCover();fields.namedItem("title").focus();
}
function openBook(book,source){
  origin=source;originBook=book&&source!==$("surprise")?book.id:null;active=book?.id??null;
  if(!dialog.open)dialog.showModal();
  if(book)showDetail(book);else showForm();
}
function finish(){
  render();refreshBookmark();dialog.close();
}
function cancelEdit(){
  const book=currentBook();
  if(book)showDetail(book);else dialog.close();
}
$("new").onclick=e=>openBook(null,e.currentTarget);
$("edit-book").onclick=()=>showForm(currentBook());
$("close-detail").onclick=()=>dialog.close();
$("close-drawer").onclick=()=>dialog.close();
$("cancel").onclick=cancelEdit;
form.addEventListener("input",e=>{if(["title","author"].includes(e.target.name))refreshDraftCover()});
form.addEventListener("change",e=>{if(e.target.name==="rating")paintRating();if(["cover-color","cover-style"].includes(e.target.name)){if(draftCoverImage){draftCoverImage="";setUploadStatus("Diseño personalizado seleccionado. Puedes volver a subir una imagen.");}cancelUpload();refreshDraftCover()}});
$("surprise").onclick=e=>{
  const choices=filteredBooks();if(!choices.length)return;
  const alternatives=choices.filter(b=>b.id!==lastSurprise), pool=alternatives.length?alternatives:choices;
  const pick=pool[Math.floor(Math.random()*pool.length)];lastSurprise=pick.id;
  openBook(pick,e.currentTarget);
};
let lit=false;$("lamp").onclick=()=>{lit=!lit;document.documentElement.classList.toggle("reading-mode",lit);$("lamp").setAttribute("aria-pressed",String(lit));$("lamp").textContent=lit?"Modo claro":"Modo lectura";};
$("show-all").onclick=()=>{allMode=!allMode;render()};
$("search").oninput=()=>{allMode=true;render()};$("filter").onchange=()=>{allMode=true;render()};
dialog.addEventListener("close",()=>{editing=false;cancelUpload();(originBook?(shelfButtons.get(originBook)??$("new")):(origin?.isConnected?origin:$("new"))).focus()});
dialog.addEventListener("cancel",()=>{cancelUpload()});
$("remove").onclick=()=>{
  if(!editing||!active)return;
  if(!pendingDelete){pendingDelete=true;$("remove").textContent="Confirmar retirada";$("error").textContent="Si lo quitas, también se borrarán su reseña y su frase.";return}
  const next=books.filter(b=>b.id!==active);if(!save("Libro retirado.",next)){$("error").textContent="No se ha podido retirar el libro del guardado local.";return}books=next;finish();
};
form.onsubmit=e=>{
  e.preventDefault();if(!editing||uploading)return;const f=new FormData(form), title=String(f.get("title")).trim(), author=String(f.get("author")).trim();
  if(!title||!author){$("error").textContent="Escribe el título y la autoría.";return}
  const current=books.find(b=>b.id===active);const data={title,author,state:String(f.get("state")),rating:Number(f.get("rating")),review:String(f.get("review")).trim(),quote:String(f.get("quote")).trim(),color:safeColor(Number(f.get("cover-color"))),coverStyle:safeStyle(String(f.get("cover-style")),Number(f.get("cover-color"))),coverImage:safeImage(draftCoverImage)};
  const result=current?{...current,...data}:{id:globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2),...data};
  const next=current?books.map(b=>b.id===current.id?result:b):[...books,result];
  if(!save(current?"Ficha actualizada.":"Libro añadido.",next)){$("error").textContent="No se ha podido guardar. Si el almacenamiento está lleno, prueba quitando la imagen o liberando espacio.";return}
  books=next;if(!current)allMode=true;active=result.id;$("search").value="";$("filter").value="";render();refreshBookmark();showDetail(result);
};
render();refreshBookmark();
}
