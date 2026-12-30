/* GitHub : les jetons ne sont conservés que dans l'instance en mémoire. */
(function(global){
'use strict';
class LinkeeGitHub {
 #token; #base; #branch; #folder; #head=null;
 constructor({repository,branch='main',folder='',token}){
   if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)||repository.split('/').some(s=>s==='.'||s==='..'))throw Error('Indique le dépôt sous la forme compte/nom-du-depot.');
   if(!branch||/[\s~^:?*\[\\]/.test(branch)||branch.includes('..')||branch.includes('@{')||branch.startsWith('/')||branch.endsWith('/')||branch.endsWith('.lock'))throw Error('Nom de branche invalide.');
   if(!['','docs/'].includes(folder))throw Error('Dossier de publication invalide.');
   if(!/^github_pat_[A-Za-z0-9_]+$/.test(token))throw Error('Utilise un jeton GitHub à permissions fines (github_pat_…).');
   this.#base='https://api.github.com/repos/'+repository.split('/').map(encodeURIComponent).join('/');
   this.#token=token;this.#branch=branch;this.#folder=folder;
 }
 async #request(path,method='GET',body){
   let response;
   try{response=await fetch(this.#base+path,{method,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+this.#token,'X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});}
   catch{throw Error('Impossible de joindre GitHub. Vérifie ta connexion.')}
   if(!response.ok){
     const errors={401:'Jeton invalide ou expiré.',403:'Autorisation refusée par GitHub. Vérifie Contents: Read and write et les règles de la branche.',404:'Dépôt, branche ou fichier introuvable. Vérifie le chemin et les autorisations.',409:'Conflit GitHub. Recharge le contenu avant de réessayer.',422:'GitHub a refusé la modification. Vérifie la protection de la branche ou recharge le contenu.',429:'Limite de requêtes GitHub atteinte.'};
     throw Error(errors[response.status]||'GitHub a renvoyé une erreur ('+response.status+').');
   }
   return response.json();
 }
 #refPath(plural=false){return '/git/'+(plural?'refs':'ref')+'/heads/'+this.#branch.split('/').map(encodeURIComponent).join('/')}
 #path(file){return (this.#folder+file).split('/').map(encodeURIComponent).join('/')}
 async load(){
   const ref=await this.#request(this.#refPath());
   const head=ref.object.sha;
   const file=await this.#request('/contents/'+this.#path('content.json')+'?ref='+encodeURIComponent(head));
   if(file.encoding!=='base64'||typeof file.content!=='string')throw Error('Le fichier content.json n’est pas lisible. Vérifie son emplacement.');
   const bytes=Uint8Array.from(atob(file.content.replace(/\s/g,'')),s=>s.charCodeAt(0));
   let data;
   try{data=JSON.parse(new TextDecoder().decode(bytes));}catch{throw Error('Le fichier content.json est invalide.')}
   if(!global.LinkeeContent.validate(data))throw Error('Le fichier content.json ne correspond pas au format Linkee.');
   this.#head=head;return data;
 }
 async save(sections,media){
   if(!this.#head)throw Error('Connecte-toi d’abord au dépôt.');
   if(!global.LinkeeContent.validate(sections))throw Error('Vérifie les titres, descriptions, images et liens.');
   const ref=await this.#request(this.#refPath());
   if(ref.object.sha!==this.#head)throw Error('Le dépôt a changé depuis le chargement. Recharge avant d’enregistrer.');
   const parent=await this.#request('/git/commits/'+encodeURIComponent(this.#head));
   const entries=[{path:this.#folder+'content.json',mode:'100644',type:'blob',content:JSON.stringify(sections,null,2)+'\n'}];
   const used=new Set(sections.flatMap(s=>s.cards.map(c=>c.image)));
   for(const [path,base64] of media){
     if(!used.has(path))continue;
     if(!/^images\/[a-f0-9-]{36}\.(png|jpg|webp|gif)$/.test(path))throw Error('Nom d’image invalide.');
     const blob=await this.#request('/git/blobs','POST',{content:base64,encoding:'base64'});
     entries.push({path:this.#folder+path,mode:'100644',type:'blob',sha:blob.sha});
   }
   const tree=await this.#request('/git/trees','POST',{base_tree:parent.tree.sha,tree:entries});
   const commit=await this.#request('/git/commits','POST',{message:'Linkee : mettre à jour les vignettes',tree:tree.sha,parents:[this.#head]});
   await this.#request(this.#refPath(true),'PATCH',{sha:commit.sha,force:false});
   this.#head=commit.sha;
   return commit.sha;
 }
 disconnect(){this.#token='';this.#head=null}
}
global.LinkeeGitHub=LinkeeGitHub;
})(typeof window==='undefined'?globalThis:window);
