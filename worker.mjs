// Aperçu visuel public : aucun compte, stockage R2 ou paiement.
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname;
 if(!['GET','HEAD'].includes(req.method)) return Response.json({ok:false,erreur:'Fonction indisponible dans cet aperçu.'},{status:405,headers:{'Cache-Control':'no-store'}});
 if(p.startsWith('/api/')) return Response.json({ok:false,erreur:'Fonction indisponible dans cet aperçu.'},{status:404,headers:{'Cache-Control':'no-store'}});
 if(p==='/espace'||p==='/connexion')return Response.redirect(new URL(p==='/espace'?'/app':'/connexion-client',u),302);
 const alias={'/':'/index.html','/app':'/app.html','/inscription':'/inscription.html','/connexion-client':'/connexion-client.html','/produit':'/produit.html','/demarrer':'/demarrer.html','/packs':'/packs.html','/faq':'/faq.html','/privacy':'/privacy.html','/terms':'/terms.html','/mentions':'/mentions.html'};
 const safe=new Set(['/index.html','/app.html','/inscription.html','/connexion-client.html','/produit.html','/demarrer.html','/packs.html','/faq.html','/privacy.html','/terms.html','/mentions.html','/publio-favicon.svg','/login-photo.jpg','/inscription-photo.jpg','/coworking-v2-1.jpg','/coworking-v2-2.jpg','/coworking-v2-3.jpg','/final-abstract.jpg']);
 const path=alias[p]||p;if(!safe.has(path))return new Response('Page introuvable.',{status:404});
 const r=await env.ASSETS.fetch(new Request(new URL(path,u),{method:req.method,headers:req.headers}));
 const h=new Headers(r.headers);h.set('X-Content-Type-Options','nosniff');h.set('X-Robots-Tag','noindex, nofollow');h.set('Cache-Control','no-store');
 return new Response(r.body,{status:r.status,headers:h});
}};
