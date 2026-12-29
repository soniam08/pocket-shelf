"use strict";
(() => {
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
const api={labels,normalize,matches,tidy,examples,safeColor,safeStyle,safeImage};
if(typeof module!=="undefined") module.exports=api;else globalThis.PocketShelfModel=api;

})();
