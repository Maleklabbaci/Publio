'use strict';
// Uniquement pour l'aperçu privé ; ne déploie pas le serveur Node ni les données locales.
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,out=path.join(root,'publio-apercu');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const notice='<div style="position:fixed;z-index:2147483647;bottom:8px;left:8px;right:8px;margin:auto;max-width:560px;padding:9px 12px;border-radius:10px;background:#241c36;color:white;font:13px/1.4 system-ui,sans-serif;text-align:center">Test privé : pas de données réelles. Réseaux, publications et paiements en préparation. <button type="button" onclick="this.parentElement.remove()" aria-label="Fermer" style="background:none;border:0;color:white;font-size:18px;cursor:pointer">×</button></div>';
function addHtml(text,file,warning=true){text=text.replace(/<head([^>]*)>/i,'<head$1><meta name="robots" content="noindex,nofollow">');if(warning)text=text.replace(/<\/body>/i,notice+'</body>');const p=path.join(out,file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,text);}
addHtml(fs.readFileSync(path.join(root,'serveur/landing.html'),'utf8'),'index.html');
for(const n of ['produit','demarrer','packs','faq'])addHtml(fs.readFileSync(path.join(root,'serveur/pages-publiques',n+'.html'),'utf8'),n+'.html');
for(const n of ['terms','privacy','mentions'])addHtml(fs.readFileSync(path.join(root,'legal',n+'.html'),'utf8'),n+'.html');
const pages=require(path.join(root,'serveur/client-pages.js'));
let espace=pages.ESPACE_PAGE.replace('Pour changer de plan, suspendre ou résilier : contacte ton interlocuteur Publio. Paiement et factures passent par lui.','La gestion des paiements et factures est en préparation.').replace('<b>Un clic, une confirmation, c’est branché.</b> La plateforme elle-même te demande d’autoriser — rien à coller, rien à taper. Le moteur publiera avec <b>ton</b> compte, jamais celui d’un autre. Tes jetons restent cachés sur le serveur.','La connexion des réseaux et la publication réelle sont en préparation.');
for(const [p,n] of [[pages.LOGIN_PAGE,'login.html'],[pages.SIGNUP_PAGE,'signup.html'],[espace,'espace.html'],[fs.readFileSync(path.join(root,'serveur/app-publio.html'),'utf8'),'app.html']])addHtml(p,'__interface/'+n,false);
for(const f of ['publio-favicon.svg','login-photo.jpg','inscription-photo.jpg','coworking-v2-1.jpg','coworking-v2-2.jpg','coworking-v2-3.jpg','final-abstract.jpg'])fs.copyFileSync(path.join(root,'serveur',f),path.join(out,f));
fs.writeFileSync(path.join(out,'_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n');
console.log('Aperçu privé préparé : pas de vraies données ni connexions réseaux.');
