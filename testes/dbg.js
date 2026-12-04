const {chromium}=require('playwright');
const {B,sleep,preparar}=require('./lib');
(async()=>{
 const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();
 pg.on('pageerror',e=>console.log('PAGEERR',e.message));
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await pg.clock.install({time:new Date('2026-12-03T10:00:00')});
 await fetch(B+'/__reset');await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
 await preparar(pg);
 console.log(await pg.evaluate(()=>document.querySelector('.brief').innerText));
 await sleep(1500);
 console.log(await pg.evaluate(()=>DB.get('estado').then(e=>JSON.stringify(e.dia).slice(0,1800))));
 await br.close();
})();
