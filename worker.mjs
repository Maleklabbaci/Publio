/* Publio test privé. Usage personnel uniquement ; non destiné au lancement. */
import app from './cloudflare/app.mjs';
import {autoriser} from './cloudflare/limiteur-r2.mjs';
const enc=new TextEncoder();
const noStore={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const j=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{...noStore,'Content-Type':'application/json; charset=utf-8',...h}});
const hx=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
const randomHex=n=>hx(crypto.getRandomValues(new Uint8Array(n)));
async function key(secret){return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
async function signer(secret,text){return hx(await crypto.subtle.sign('HMAC',await key(secret),enc.encode(text)));}
async function egalSecret(a,b){const aa=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(a))),bb=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(b)));let d=0;for(let i=0;i<aa.length;i++)d|=aa[i]^bb[i];return d===0;}
function cookie(req,name){for(const c of (req.headers.get('Cookie')||'').split(';')){const [k,...v]=c.trim().split('=');if(k===name)return v.join('=')}return '';}
async function autorise(req,secret){
 const token=cookie(req,'publio_prive'), p=token.split('.');
 if(p.length!==3||!/^\d{13}$/.test(p[0])||!/^[a-f0-9]{32}$/.test(p[1])||!/^[a-f0-9]{64}$/.test(p[2]))return false;
 const expire=Number(p[0]);if(expire<=Date.now()||expire>Date.now()+9*3600000)return false;
 return crypto.subtle.verify('HMAC',await key(secret),unhex(p[2]),enc.encode(p[0]+'.'+p[1]));
}
function gatePage(){return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Accès privé — Publio</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f5fc;color:#1d1831;font:16px/1.55 system-ui,sans-serif}main{width:min(420px,calc(100% - 64px));padding:30px;border-radius:22px;background:#fff;box-shadow:0 12px 50px #30234818}h1{font-size:28px;line-height:1.2}input,button{box-sizing:border-box;width:100%;border-radius:12px;padding:13px;font:inherit}input{border:1px solid #c9c4d5}button{margin-top:12px;color:white;background:#7452cf;border:0;font-weight:700;cursor:pointer}small{color:#6243b1;font-weight:700}p{color:#544e64}</style></head><body><main><small>PUBLIO · TEST PRIVÉ</small><h1>Ouvre ton espace de test</h1><p>Entre le code privé configuré dans Cloudflare. Utilise uniquement des données fictives.</p><form id="f"><label for="code">Code privé</label><input id="code" type="password" autocomplete="off" required maxlength="256"><button type="submit">Continuer</button><p id="err" role="alert"></p></form><a href="/">Retour à l’accueil</a></main><script>document.getElementById('f').onsubmit=async function(e){e.preventDefault();let btn=this.querySelector('button');btn.disabled=true;try{let r=await fetch('/acces-prive',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:document.getElementById('code').value})});let d=await r.json();if(r.ok&&d.ok){let q=new URLSearchParams(location.search).get('next');location.href=['/inscription','/connexion-client','/app','/espace'].includes(q)?q:'/connexion-client'}else document.getElementById('err').textContent=d.erreur||'Accès refusé';}catch(e){document.getElementById('err').textContent='Connexion impossible.'}finally{btn.disabled=false}};</script></body></html>`;}
export default {async fetch(req,env){
 const u=new URL(req.url), path=u.pathname, secret=env.PUBLIO_CODE_PRIVE;
 const pages=new Set(['/','/index.html','/produit','/demarrer','/packs','/faq','/terms','/privacy','/mentions','/produit.html','/demarrer.html','/packs.html','/faq.html','/terms.html','/privacy.html','/mentions.html']);
 const assets=new Set(['/publio-favicon.svg','/login-photo.jpg','/inscription-photo.jpg','/coworking-v2-1.jpg','/coworking-v2-2.jpg','/coworking-v2-3.jpg','/final-abstract.jpg']);
 if((pages.has(path)||assets.has(path))&&['GET','HEAD'].includes(req.method))return env.ASSETS.fetch(req);
 if(typeof secret!=='string'||secret.length<32||secret.length>256)return j({ok:false,erreur:'Code privé de test non configuré dans Cloudflare.'},503);
 if(!env.PUBLIO_R2)return j({ok:false,erreur:'Stockage de test indisponible.'},503);
 if(path==='/acces-prive'&&req.method==='GET')return new Response(gatePage(),{headers:{...noStore,'Content-Type':'text/html; charset=utf-8'}});
 if(path==='/acces-prive'&&req.method==='POST'){
  if(req.headers.get('Origin')!==u.origin)return j({ok:false,erreur:'Requête refusée.'},403);
  const ip=req.headers.get('CF-Connecting-IP');if(!ip)return j({ok:false,erreur:'Requête refusée.'},403);
  try{
   const limit=await autoriser(env.PUBLIO_R2,{scope:'code-test',sujet:ip,limite:8,fenetreMs:900000});if(!limit.ok)return j({ok:false,erreur:'Trop de tentatives, réessaie plus tard.'},429,{'Retry-After':String(limit.retryAfter)});
   const len=Number(req.headers.get('content-length')||0);if(len>4096)return j({ok:false,erreur:'Requête trop volumineuse.'},413);
   const reader=req.body?.getReader();if(!reader)return j({ok:false,erreur:'Requête invalide.'},400);
   let taille=0,parts=[];for(;;){let x=await reader.read();if(x.done)break;taille+=x.value.byteLength;if(taille>4096){await reader.cancel();return j({ok:false,erreur:'Requête trop volumineuse.'},413)}parts.push(x.value)}
   let bytes=new Uint8Array(taille), offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.byteLength}const text=new TextDecoder().decode(bytes);
   let data;try{data=JSON.parse(text)}catch{return j({ok:false,erreur:'Requête invalide.'},400)}
   if(!data||typeof data.code!=='string'||data.code.length>256||!await egalSecret(data.code,secret))return j({ok:false,erreur:'Code incorrect.'},401);
   const content=String(Date.now()+8*3600000)+'.'+randomHex(16), sig=await signer(secret,content);
   const secure=u.protocol==='https:'?'; Secure':'';
   return j({ok:true},200,{'Set-Cookie':`publio_prive=${content}.${sig}; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800${secure}`});
  }catch(e){console.error('Accès de test indisponible');return j({ok:false,erreur:'Accès de test indisponible.'},503)}
 }
 if(path.startsWith('/__interface/')||path.endsWith('.html')&&['/app.html','/login.html','/signup.html','/espace.html'].includes(path))return j({ok:false,erreur:'Introuvable.'},404);
 const protectedPath=path.startsWith('/api/')||['/app','/espace','/connexion','/connexion-client','/inscription'].includes(path);
 if(!protectedPath)return j({ok:false,erreur:'Fonction non disponible dans le test.'},404);
 if(!await autorise(req,secret)){
  if(path.startsWith('/api/'))return j({ok:false,erreur:'Accès privé requis.'},401);
  const target=new URL('/acces-prive',u);if(['/inscription','/connexion-client','/app','/espace'].includes(path))target.searchParams.set('next',path);return Response.redirect(target,302);
 }
 const response=await app.fetch(req,env);
 const headers=new Headers(response.headers);headers.set('Cache-Control','no-store');headers.set('X-Frame-Options','DENY');headers.set('Referrer-Policy','no-referrer');headers.set('X-Content-Type-Options','nosniff');headers.set('X-Robots-Tag','noindex, nofollow');
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}};
