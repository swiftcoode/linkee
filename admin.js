
document.body.classList.toggle('dark',localStorage.theme==='dark');
const $=id=>document.getElementById(id),root=$('sections'),save=$('save'),status=$('status'),addSection=$('addSection');
let sections=[],dirty=false,busy=false,uploads=0,version=0,drag=null,github=null;
const pendingMedia=new Map(),previews=new Map();
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a};
const button=(text,fn,cls)=>{let b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
const uid=()=>crypto.randomUUID();
function message(text,error=false){status.textContent=text;status.classList.toggle('error',error)}
function updateSave(){save.disabled=!github||busy||!dirty||uploads>0;$('disconnect').disabled=busy||uploads>0;}
function change(){dirty=true;version++;message('Modifications non enregistrées');updateSave();}
function field(title,value,fn,kind='input',max=100){let l=el('label',null,title),x=el(kind);x.value=value;x.maxLength=max;x.addEventListener('input',()=>fn(x.value));l.append(x);return l;}
function thumb(card){let x=el('div','thumb');if(card.image){let img=el('img');img.src=previews.get(card.image)||card.image;img.alt='';x.append(img)}else x.append(el('div','initial',card.title.slice(0,1).toUpperCase()||'+'));return x}
function reorder(list,i,delta){let j=i+delta;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]];change();render()}
function moveCard(cardId,sourceId,targetId,index){let source=sections.find(x=>x.id===sourceId),target=sections.find(x=>x.id===targetId);if(!source||!target)return;let old=source.cards.findIndex(x=>x.id===cardId);if(old<0)return;let [c]=source.cards.splice(old,1);if(source===target&&old<index)index--;target.cards.splice(Math.max(0,Math.min(index,target.cards.length)),0,c);change();render()}
function dropZone(node,s,index){node.addEventListener('dragover',e=>{if(!drag)return;e.preventDefault();node.classList.add('drag-over')});node.addEventListener('dragleave',()=>node.classList.remove('drag-over'));node.addEventListener('drop',e=>{if(!drag)return;e.preventDefault();e.stopPropagation();node.classList.remove('drag-over');const d=drag;drag=null;moveCard(d.card,d.section,s.id,index)})}
function preview(c){let x=el('div','preview-card');x.append(thumb(c),el('strong',null,c.title),el('span',null,c.description));$('previewContent').replaceChildren(x);$('preview').showModal()}
$('closePreview').onclick=()=>$('preview').close();
function cardUI(s,c,i){let node=el('div','card'),top=el('div','card-top'),handle=el('span','drag','⠿ Déplacer');handle.draggable=true;handle.addEventListener('dragstart',e=>{drag={card:c.id,section:s.id};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',c.id)});handle.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.drag-over').forEach(x=>x.classList.remove('drag-over'))});let arrows=el('div');let up=button('↑',()=>reorder(s.cards,i,-1));up.title='Remonter';up.disabled=i===0;let down=button('↓',()=>reorder(s.cards,i,1));down.title='Descendre';down.disabled=i===s.cards.length-1;arrows.append(up,down);top.append(handle,arrows);let pic=thumb(c);
let title=field('Titre',c.title,v=>{c.title=v;change();if(!c.image)pic.firstChild.textContent=v.slice(0,1).toUpperCase()||'+';});
let desc=field('Description',c.description,v=>{c.description=v;change()},'textarea',300);
let link=field('Lien',c.url,v=>{c.url=v;change()},'input',2000);link.querySelector('input').placeholder='https://…';
let imgLabel=el('label',null,'Image ou logo'),file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';imgLabel.append(file);
file.onchange=async()=>{const f=file.files[0];if(!f)return;if(f.size>2000000){message('Image limitée à 2 Mo.',true);file.value='';return}uploads++;updateSave();file.disabled=true;message('Préparation de l’image…');try{
const b=new Uint8Array(await f.arrayBuffer()),ascii=(a,z)=>String.fromCharCode(...b.slice(a,z));
const ext=b[0]===137&&ascii(1,4)==='PNG'?'png':b[0]===255&&b[1]===216&&b[2]===255?'jpg':ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP'?'webp':ascii(0,6)==='GIF87a'||ascii(0,6)==='GIF89a'?'gif':null;
if(!ext)throw Error('Format accepté : PNG, JPG, WebP ou GIF.');
const path='images/'+uid()+'.'+ext;let binary='';for(let i=0;i<b.length;i+=16384)binary+=String.fromCharCode(...b.subarray(i,i+16384));const base64=btoa(binary);
pendingMedia.set(path,base64);previews.set(path,'data:image/'+(ext==='jpg'?'jpeg':ext)+';base64,'+base64);c.image=path;change();let n=thumb(c);pic.replaceWith(n);pic=n;
}catch(e){message(e.message||'Importation impossible',true)}finally{uploads--;file.disabled=false;file.value='';updateSave()}};
let move=el('label',null,'Rubrique');let select=el('select');sections.forEach(sec=>{let opt=el('option',null,sec.title);opt.value=sec.id;select.append(opt)});select.value=s.id;select.onchange=()=>moveCard(c.id,s.id,select.value,sections.find(x=>x.id===select.value).cards.length);move.append(select);
let bottom=el('div','card-bottom');bottom.append(button('Aperçu',()=>preview(c)),button('Retirer image',()=>{c.image='';change();render()}),button('Supprimer',()=>{if(confirm('Supprimer la vignette « '+c.title+' » ?')){s.cards.splice(i,1);change();render()}},'danger'));
node.append(top,pic,title,desc,link,imgLabel,move,bottom);dropZone(node,s,i);return node}
function render(){root.className='';root.replaceChildren();if(!sections.length)root.append(el('div','empty','Aucune rubrique. Ajoutez-en une pour commencer.'));sections.forEach((s,i)=>{let sec=el('div','section');let header=el('div','section-title');let n=el('span','num',String(i+1).padStart(2,'0'));let title=el('input','title');title.value=s.title;title.maxLength=100;title.setAttribute('aria-label','Nom de la rubrique');title.oninput=()=>{s.title=title.value;change()};let up=button('↑',()=>reorder(sections,i,-1));up.title='Remonter la rubrique';up.disabled=i===0;let down=button('↓',()=>reorder(sections,i,1));down.title='Descendre la rubrique';down.disabled=i===sections.length-1;let remove=button('Supprimer rubrique',()=>{if(confirm('Supprimer « '+s.title+' » et ses '+s.cards.length+' vignette(s) ?')){sections.splice(i,1);change();render()}},'danger');header.append(n,title,up,down,remove);
let desc=field('Description de la rubrique',s.description,v=>{s.description=v;change()},'input',400);desc.classList.add('section-desc');let grid=el('div','grid');s.cards.forEach((c,j)=>grid.append(cardUI(s,c,j)));let add=button('',()=>{s.cards.push({id:uid(),title:'Nouvelle vignette',description:'',url:'',image:''});change();render();const live=root.children[i];const cards=live.querySelectorAll('.card');cards[cards.length-1].querySelector('input').focus();},'add-card');add.className='add-card';add.innerHTML='<div><span>+</span>Ajouter une vignette</div>';dropZone(add,s,s.cards.length);grid.append(add);sec.append(header,desc,grid);root.append(sec)})}
addSection.onclick=()=>{sections.push({id:uid(),title:'Nouvelle rubrique',description:'',cards:[]});change();render();root.lastElementChild.scrollIntoView({behavior:'smooth',block:'center'});root.lastElementChild.querySelector('.title').focus()};
const validLink=LinkeeContent.validLink;
save.onclick=async()=>{if(!github||busy||uploads)return;for(const s of sections){if(!s.title.trim()){message('Chaque rubrique doit avoir un titre.',true);return}for(const c of s.cards){if(!c.title.trim()||!validLink(c.url)){message('Complète le titre et le lien de « '+c.title+' ».',true);return}}}
if(!LinkeeContent.validate(sections)){message('Vérifie les champs et limites des rubriques.',true);return;}
const snapshot=structuredClone(sections),media=new Map(pendingMedia),v=version;busy=true;updateSave();message('Publication vers GitHub…');
try{await github.save(snapshot,media);for(const path of media.keys())pendingMedia.delete(path);dirty=version!==v;message(dirty?'Nouvelles modifications non enregistrées':'Commit enregistré ✓ · GitHub Pages va actualiser le site');}
catch(e){message(e.message||'Impossible de publier.',true)}finally{busy=false;updateSave()}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
function setConnected(connected){$('login').hidden=connected;$('editor').hidden=!connected;$('disconnect').hidden=!connected;$('repoStatus').hidden=!connected;addSection.disabled=!connected;updateSave()}
$('loginForm').onsubmit=async e=>{e.preventDefault();const token=$('token').value.trim();$('token').value='';$('loginError').textContent='';$('connect').disabled=true;message('Connexion…');let candidate=null;try{candidate=new LinkeeGitHub({repository:'swiftcoode/linkee',branch:'main',folder:'',token});sections=await candidate.load();github=candidate;dirty=false;version=0;setConnected(true);render();message('Connecté · site à jour');}catch(e){candidate?.disconnect();$('loginError').textContent=e.message||'Connexion impossible';message('Déconnecté',true)}finally{$('connect').disabled=false}};
$('disconnect').onclick=()=>{if(busy||uploads)return;if(dirty&&!confirm('Quitter sans publier les modifications ?'))return;github?.disconnect();github=null;sections=[];pendingMedia.clear();previews.clear();dirty=false;root.replaceChildren();setConnected(false);message('Déconnecté');};
setConnected(false);
