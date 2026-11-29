import {chromium} from 'playwright';
const ids=['capblanc','nouadhibou','graveyard','boulenouar','erg','train','choum','benamera','aicha','fderik','zouerate','kedia'];
const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>errs.push(String(e)));
for(const id of ids){await p.goto('http://localhost:5175/#'+id+'/1',{waitUntil:'networkidle'});await p.reload({waitUntil:'networkidle'});await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/ms-${id}.png`,clip:{x:420,y:96,width:860,height:704}});}
console.log('ERRS',errs.join('|')||'none');await b.close();
