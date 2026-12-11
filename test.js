const assert=require('assert'),fs=require('fs');
const dataDir=fs.mkdtempSync('/tmp/stremio-test-');
const rows=[1,4,3,2,5,6,7].map(n=>({_id:'id'+n,name:'Serie '+n,type:'series',removed:n===7,state:{timeOffset:n===6?0:50,duration:100,lastWatched:'2026-01-0'+n,video_id:'tt1:2:3'}}));
const ctx={dataDir,fetch:{read:async(url,opt)=>{
 const result=url.includes('/create')?{code:'abc'}:url.includes('/read')?{authKey:'TESTKEY'}:rows;
 if(result===rows) assert.equal(JSON.parse(opt.body).authKey,'TESTKEY');
 return {body:Buffer.from(JSON.stringify({result}))};
}},luna:async(uri,p)=>({returnValue:p.id==='io.strem.tv'})};
(async()=>{
 const service=require('./catalog/stremio-es/service');
 const {feed,action}=service.create(ctx).cards;
 assert((await feed()).link);
 await action('',{},'link');
 const r=await feed();
 assert.deepEqual(r.items.map(i=>i.title),[5,4,3,2].map(n=>'Serie '+n));
 assert.equal(r.items[0].sub,'T2 · E3');
 assert.equal(r.items[0].pct,50);
 assert(!JSON.stringify(r).includes('TESTKEY'));
 assert.equal((await service.create(ctx).cards.feed('',{count:'3'})).items.length,3);
 assert((await action('',{},'open')).ok);
 await action('',{},'logout');
 await action('',{},'confirm');
 assert((await feed()).link);
 fs.rmdirSync(dataDir);
 console.log('OK');
})().catch(e=>{console.error(e);process.exitCode=1});
