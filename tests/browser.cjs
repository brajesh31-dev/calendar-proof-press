const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/calendar-proof-press/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(x=>fs.statSync(path.join(root,x)).isFile()));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
  if(u.pathname===prefix)name='index.html';
  const ok=files.has(name);if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});
async function text(page,id,value){assert.equal(await page.locator('#'+id).textContent(),String(value),id);}
async function draft(page,policy,date,valid,flags,day,offset){let input=page.locator('#date');assert.equal(await input.inputValue(),date);assert.equal(await page.locator('#policy').inputValue(),policy);let native=await input.evaluate(e=>({valid:e.validity.valid,missing:e.validity.valueMissing,under:e.validity.rangeUnderflow,over:e.validity.rangeOverflow,step:e.validity.stepMismatch,day:Number.isFinite(e.valueAsNumber)?e.valueAsNumber/86400000:null}));assert.equal(native.valid,valid);assert.equal(native.missing,flags==='missing');assert.equal(native.under,flags==='underflow');assert.equal(native.over,flags==='overflow');assert.equal(native.step,flags==='step mismatch');assert.equal(native.day,day);await text(page,'native',valid?'Valid':'Invalid');await text(page,'model',valid?'Valid':'Invalid');await text(page,'flags',flags);await text(page,'model-flags',flags);await text(page,'utc',day===null?'No date':day);await text(page,'day',day===null?'No date':day);await text(page,'offset',offset===null?'No date':offset);let data=await page.locator('#form').evaluate(e=>Object.fromEntries(new FormData(e)));assert.deepEqual(data,{policy,date});}
async function applied(page,title,date,eligible,day){await text(page,'applied',title+' / '+date);await text(page,'eligible',eligible);await text(page,'applied-day',day);assert.equal(await page.locator('rect[data-selected=true]').count(),1);assert.equal(await page.locator('rect[data-selected=true]').getAttribute('data-date'),date);assert.equal(await page.locator('rect[data-eligible=true]').count(),eligible);}
async function cell(page,date,x,y,eligible){let r=page.locator('rect[data-date="'+date+'"]');assert.equal(await r.count(),1);assert.equal(await r.getAttribute('x'),String(x));assert.equal(await r.getAttribute('y'),String(y));assert.equal(await r.getAttribute('data-eligible'),String(eligible));}
async function journey(browser,url,width,motion){
 const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:motion});const page=await ctx.newPage(),errors=[],outside=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
 for(let name of ['', 'archive.html','method.html','privacy.html']){assert.equal((await page.goto(url+name)).status(),200);assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('img').evaluateAll(a=>a.every(e=>e.complete&&e.naturalWidth>0)),true)}
 await page.goto(url+'lab.html');await page.locator('rect[data-selected=true]').waitFor();let input=page.locator('#date');assert.equal(await input.getAttribute('type'),'date');assert.equal(await input.getAttribute('min'),'2040-02-24');assert.equal(await input.getAttribute('max'),'2040-03-08');assert.equal(await input.getAttribute('step'),'3');assert.equal(await input.evaluate(e=>e.required),true);
 await draft(page,'leap2040','2040-02-27',true,'None',25624,3);await applied(page,'Leap seam','2040-02-27',5,25624);await cell(page,'2040-02-27',58,178,true);await cell(page,'2040-02-24',234,143,true);await cell(page,'2040-03-08',190,73,false);assert.equal(await page.locator('rect[data-max=true]').count(),1);assert.equal(await page.locator('rect[data-min=true]').count(),1);
 await page.locator('#policy').focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'date');
 await input.fill('2040-02-29');await draft(page,'leap2040','2040-02-29',false,'step mismatch',25626,5);await page.locator('#apply').click();await applied(page,'Leap seam','2040-02-27',5,25624);assert.equal(await input.evaluate(e=>document.activeElement===e),true);
 await input.fill('');await draft(page,'leap2040','',false,'missing',null,null);
 await input.fill('2040-02-21');await draft(page,'leap2040','2040-02-21',false,'underflow',25618,-3);
 await input.fill('2040-03-10');await draft(page,'leap2040','2040-03-10',false,'overflow',25636,15);
 await input.fill('2040-03-01');await draft(page,'leap2040','2040-03-01',true,'None',25627,6);await applied(page,'Leap seam','2040-02-27',5,25624);
 if(width<=390)await page.locator('#apply').tap();else{await page.locator('#apply').focus();await page.keyboard.press('Enter');}await applied(page,'Leap seam','2040-03-01',5,25627);
 await page.locator('#policy').selectOption({value:'common2100'});await draft(page,'common2100','2100-02-27',true,'None',47539,2);await page.locator('#apply').click();await applied(page,'Century common','2100-02-27',6,47539);assert.equal(await page.locator('rect[data-date="2100-02-29"]').count(),0);
 await page.locator('#policy').selectOption({value:'leap2000'});await draft(page,'leap2000','2000-02-29',true,'None',11016,2);await page.locator('#apply').click();await applied(page,'Century leap','2000-02-29',4,11016);await cell(page,'2000-02-29',102,178,true);
 await page.locator('#undo').click();await applied(page,'Century common','2100-02-27',6,47539);await draft(page,'common2100','2100-02-27',true,'None',47539,2);
 await page.locator('#reset').click();await applied(page,'Leap seam','2040-02-27',5,25624);await draft(page,'leap2040','2040-02-27',true,'None',25624,3);await text(page,'history',0);assert.equal(await page.locator('#undo').isDisabled(),true);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal((await page.goto(url+'unknown')).status(),404);assert.match(await page.locator('h1').innerText(),/missing/);assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH,'Use an existing Chrome executable.');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
  try{for(const width of [1280,768,390,320])for(const motion of ['no-preference','reduce']){
    await journey(browser,url,width,motion);console.log('Passed',width,motion);
  }}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
