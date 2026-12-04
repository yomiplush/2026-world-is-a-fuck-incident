const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const worker=new Function(fs.readFileSync(require('node:path').join(__dirname,'../site/_worker.js'),'utf8').replace('export default','return'))();
test('legacy hosts permanently redirect while preserving path, query and browser fragment',async()=>{
 for(const host of ['infosec-briefing.net','infosec-briefing.yomiplush.dev','www.infosec-briefing.yomiplush.dev','2026-incident-briefing.pages.dev']){
  const r=await worker.fetch(new Request(`https://${host}/tailworm?lang=ja&from=x`),{});
  assert.equal(r.status,301);assert.equal(r.headers.get('Location'),'https://www.infosec-briefing.net/tailworm?lang=ja&from=x');
  assert.match(r.headers.get('Strict-Transport-Security')||'',/max-age=31536000/);
 }
});
test('canonical and preview assets pass through with security and cache headers without loops',async()=>{
 for(const host of ['www.infosec-briefing.net','preview.2026-incident-briefing.pages.dev']){
  const request=new Request('https://'+host+'/assets/boot-1234567890ab.js');
  const r=await worker.fetch(request,{ASSETS:{fetch:req=>{assert.equal(req,request);return new Response('asset')}}});
  assert.equal(r.status,200);
  assert.equal(await r.text(),'asset');
  assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');
  assert.equal(r.headers.get('X-Frame-Options'),'DENY');
  assert.match(r.headers.get('Content-Security-Policy')||'',/script-src 'self'/);
  assert.match(r.headers.get('Strict-Transport-Security')||'',/max-age=31536000/);
  assert.equal(r.headers.get('Cache-Control'),'public, max-age=31536000, immutable');
 }
});
test('probe and manifest routes receive no-store / no-cache headers in worker',async()=>{
 const probeRes=await worker.fetch(new Request('https://www.infosec-briefing.net/probe/2k.txt'),{ASSETS:{fetch:()=>new Response('ok')}});
 assert.equal(probeRes.headers.get('Cache-Control'),'no-store, max-age=0');
 const manifestRes=await worker.fetch(new Request('https://www.infosec-briefing.net/assets/manifest.json'),{ASSETS:{fetch:()=>new Response('{}')}});
 assert.equal(manifestRes.headers.get('Cache-Control'),'no-cache');
 const sectorRes=await worker.fetch(new Request('https://www.infosec-briefing.net/data/sectors/week/2026-W49.ja.12345678.json'),{ASSETS:{fetch:()=>new Response('{}')}});
 assert.equal(sectorRes.headers.get('Cache-Control'),'public, max-age=31536000, immutable');
});

test('canonical HTTP is upgraded to HTTPS',async()=>{
 const r=await worker.fetch(new Request('http://www.infosec-briefing.net/database?q=test'),{});
 assert.equal(r.status,301);assert.equal(r.headers.get('Location'),'https://www.infosec-briefing.net/database?q=test');
});
