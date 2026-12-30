'use strict';
(function(){
 const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a};
 function render(sections){
  const nav=document.querySelector('nav'),main=document.querySelector('#linkee-content');
  const home=el('a',null,'Accueil');home.href='#accueil';
  const navs=[home],blocks=[];
  for(const [i,s] of sections.entries()){
   const n=el('a',null,s.title);n.href='#'+s.id;navs.push(n);
   const section=el('section');section.id=s.id;
   const aside=el('aside',null,String(i+1).padStart(2,'0')),article=el('article');
   article.append(el('h2',null,s.title),document.createTextNode(s.description));
   const grid=el('div','grid');
   for(const c of s.cards){
    const a=el('a');a.href=c.url;a.target='_blank';a.rel='noopener noreferrer';
    if(c.image){const img=el('img');img.src=c.image;img.alt='';img.width=136;img.height=102;a.append(img)}
    else {const v=el('div','default-visual',c.title.slice(0,1).toUpperCase());v.setAttribute('aria-hidden','true');a.append(v)}
    const label=el('div');label.append(el('b',null,c.title),document.createTextNode(c.description));a.append(label);grid.append(a);
   }
   if(!s.cards.length)grid.append(el('span','empty-grid','Aucune vignette pour le moment.'));
   article.append(grid);section.append(aside,article);blocks.push(section);
  }
  nav.replaceChildren(...navs);main.replaceChildren(...blocks);
  if(typeof active==='function')active();
  const id=location.hash.slice(1);if(id&&id!=='accueil')document.getElementById(id)?.scrollIntoView();
 }
 fetch('./content.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Contenu indisponible');return r.json()}).then(data=>{if(!LinkeeContent.validate(data))throw Error('Contenu invalide');render(data)}).catch(e=>console.warn('Linkee : version intégrée utilisée.',e.message));
})();
