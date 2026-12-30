/* Validation partagée entre l'accueil et l'éditeur. */
(function(global){
'use strict';
const idRx=/^[a-zA-Z0-9_-]{1,80}$/;
const imageRx=/^(?:images\/[a-f0-9-]{36}\.(?:png|jpg|webp|gif)|(?:[0-9]+|solidcraft-logo)\.svg)$/;
function validLink(value){
  if(typeof value!=='string'||value.length>2000||/[\x00-\x20\\]/.test(value))return false;
  try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password}
  catch{return /^(?:\.\/)?[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_%.~-]+)+?(?:[?#][^\s]*)?$/.test(value)&&!value.includes('..')}
}
function validImage(value){return typeof value==='string'&&(value===''||imageRx.test(value)||(/^data:image\/svg\+xml(?:;charset=[a-zA-Z0-9-]+)?,/.test(value)&&value.length<50000)||(/^data:image\/svg\+xml;base64,[a-zA-Z0-9+/=]+$/.test(value)&&value.length<50000))}
function validate(sections){
 if(!Array.isArray(sections)||sections.length>30)return false;
 const seen=new Set();let count=0;
 const str=(s,max,required=false)=>typeof s==='string'&&s.length<=max&&(!required||!!s.trim());
 const id=(s)=>typeof s==='string'&&idRx.test(s)&&s!=='accueil'&&s!=='linkee-content'&&!seen.has(s)&&(seen.add(s),true);
 return sections.every(s=>s&&id(s.id)&&str(s.title,100,true)&&str(s.description,400)&&Array.isArray(s.cards)&&s.cards.every(c=>++count<=300&&c&&id(c.id)&&str(c.title,100,true)&&str(c.description,300)&&validLink(c.url)&&validImage(c.image)));
}
global.LinkeeContent={validLink,validImage,validate,imageRx};
})(typeof window==='undefined'?globalThis:window);
