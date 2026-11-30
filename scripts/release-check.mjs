// release gate: build fails if title/meta/storage keys/strings belong to another atlas
import fs from 'fs';import {spawnSync} from 'child_process';
const cfg=JSON.parse(fs.readFileSync(new URL('./atlas.meta.json',import.meta.url),'utf8'));
const r=spawnSync('node',[new URL('./metacheck.mjs',import.meta.url).pathname,'dist',cfg.must,cfg.mustnot,cfg.stale],{stdio:'inherit'});
if(r.status!==0){console.error('RELEASE CHECK FAILED: dist contains another atlas identity. Do not deploy.');process.exit(1)}
console.log('RELEASE CHECK PASS ('+cfg.name+')');
