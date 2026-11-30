// usage: node metacheck.mjs <dist-dir> <must-contain-regex> <must-not-contain-regex>
import fs from 'fs';
const [dir,must,mustnot,stale]=process.argv.slice(2);
const h=fs.readFileSync(dir+'/index.html','utf8');
const title=(h.match(/<title>([^<]*)<\/title>/)||[])[1]||'';
const metas=[...h.matchAll(/<meta [^>]*(?:name|property)="(description|og:title|og:description|twitter:title|twitter:description)"[^>]*content="([^"]*)"/g)].map(m=>m[1]+'='+m[2]);
const all=[title,...metas].join(' | ');
const okMust=new RegExp(must,'i').test(title)&&metas.some(m=>m.startsWith('og:title')&&new RegExp(must,'i').test(m));
const bad=mustnot&&new RegExp(mustnot,'i').test(all);
console.log((okMust&&!bad&&metas.length>=3)?'META PASS':'META FAIL',JSON.stringify({title,metaCount:metas.length,bad:!!bad}));
let staleHits=[];
if(stale){const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
 for(const f of walk(dir).filter(f=>/\.(html|js|css|json|svg|webmanifest)$/.test(f))){const t=fs.readFileSync(f,'utf8');const m=t.match(new RegExp('.{0,30}(?:'+stale+').{0,30}','gi'));if(m)staleHits.push(f.replace(dir+'/','')+': '+m.slice(0,2).join(' ~ '))}
 console.log(staleHits.length?'STALE FAIL':'STALE PASS',JSON.stringify(staleHits));}
process.exit(staleHits.length?1:okMust&&!bad&&metas.length>=3?0:1);
