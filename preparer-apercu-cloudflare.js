'use strict';
// Site de présentation : pas d'authentification ni de données client.
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,out=path.join(root,'publio-apercu');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const notice='<div style="position:fixed;z-index:2147483647;bottom:8px;left:8px;right:8px;margin:auto;max-width:570px;padding:8px 12px;border-radius:10px;background:#241c36;color:#fff;font:13px/1.4 system-ui,sans-serif;text-align:center">Aperçu visuel : aucun compte créé. Utilisez uniquement des données fictives.</div>';
function addHtml(text,file,extra=''){
 text=text.replace(/<head([^>]*)>/i,'<head$1><meta name="robots" content="noindex,nofollow">'+extra);
 text=text.replace(/<\/body>/i,notice+'</body>');fs.writeFileSync(path.join(out,file),text);
}
addHtml(fs.readFileSync(path.join(root,'serveur/landing.html'),'utf8'),'index.html');
for(const n of ['produit','demarrer','packs','faq'])addHtml(fs.readFileSync(path.join(root,'serveur/pages-publiques',n+'.html'),'utf8'),n+'.html');
for(const n of ['terms','privacy','mentions'])addHtml(fs.readFileSync(path.join(root,'legal',n+'.html'),'utf8'),n+'.html');
const pages=require(path.join(root,'serveur/client-pages.js'));
const signupScript=`<script>document.addEventListener('DOMContentLoaded',function(){var f=document.getElementById('form-inscription');f.addEventListener('submit',function(e){if(document.getElementById('cta-texte').textContent.trim()==='Voir l’aperçu'){e.preventDefault();e.stopImmediatePropagation();location.href='/app';}},true);});</script>`;
let signup=pages.SIGNUP_PAGE.replaceAll("'Créer mon compte'", "'Voir l’aperçu'").replace('Créer mon compte</span>', 'Voir l’aperçu</span>');
signup=signup.replace('</form>','<p class="lien-bas"><a href="/app">Voir directement l’interface →</a></p></form>');
addHtml(signup,'inscription.html',signupScript);
const loginScript=`<script>document.addEventListener('DOMContentLoaded',function(){document.getElementById('form-connexion').addEventListener('submit',function(e){e.preventDefault();e.stopImmediatePropagation();location.href='/app';},true);});</script>`;
let login=pages.LOGIN_PAGE.replace('</form>','<p class="aide"><a href="/app">Voir directement l’interface →</a></p></form>');
addHtml(login,'connexion-client.html',loginScript);
addHtml(fs.readFileSync(path.join(root,'serveur/app-publio.html'),'utf8'),'app.html','<script>window.PUBLIO_FORCER_PLAN="agence";</script>');
for(const f of ['publio-favicon.svg','login-photo.jpg','inscription-photo.jpg','coworking-v2-1.jpg','coworking-v2-2.jpg','coworking-v2-3.jpg','final-abstract.jpg'])fs.copyFileSync(path.join(root,'serveur',f),path.join(out,f));
console.log('Aperçu visuel préparé : aucun compte réel.');
