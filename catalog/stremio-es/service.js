'use strict';
const fs = require('fs');
const linkApi = 'https://link.stremio.com/api/v2/';
function recent(rows) {
  const date = r => Date.parse(r.state.lastWatched || r._mtime) || 0;
  const seen = new Set(), items = [];
  for (const r of rows.filter(r => r && r.state && r.name && (!r.removed || r.temp)
      && ['movie','series'].includes(r.type) && Number(r.state.timeOffset)>0
      && (!(r.state.duration>0) || Number(r.state.timeOffset)<Number(r.state.duration)))
      .sort((a,b)=>date(b)-date(a))) {
    const key = r._id || r.type + r.name;
    if (seen.has(key)) continue;
    seen.add(key);
    const s = r.state, ep = /:(\d+):(\d+)$/.exec(s.video_id || s.videoId || '');
    items.push({title:String(r.name).slice(0,100),
      sub:r.type==='movie'?'Película':ep?'T'+ep[1]+' · E'+ep[2]:'Serie',
      pct:s.duration>0?Math.min(99,Math.floor(100*s.timeOffset/s.duration)):null});
    if (items.length===4) break;
  }
  return items;
}
exports.create = function(ctx) {
  const file = ctx.dataDir+'/session';
  let token='', pair=null, cache=null, until=0, confirm=0;
  try { token=fs.readFileSync(file,'utf8'); } catch(e) { if(e.code!=='ENOENT') throw e; }
  async function request(url,body) {
    const opts={idleMs:6000,maxBytes:16*1024*1024,redirects:0};
    if(body) Object.assign(opts,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const r=await ctx.fetch.read(url,opts);
    return JSON.parse(r.body.toString('utf8')).result;
  }
  async function feed(id,opt) {
    try {
      if(!token) {
        if(!pair || Date.now()>pair.end) return {link:true,msg:'Pulsa OK para vincular Stremio'};
        const p=pair, data=await request(linkApi+'read?type=Read&code='+encodeURIComponent(p.code));
        if(!data || typeof data.authKey!=='string' || !data.authKey || pair!==p)
          return {msg:'Entra en '+p.url,code:p.code};
        fs.writeFileSync(file,data.authKey,{mode:0o600});
        token=data.authKey;
        pair=null;
      }
      if(!cache || Date.now()>until) {
        const authKey=token;
        const rows=await request('https://api.strem.io/api/datastoreGet',{authKey,collection:'libraryItem',ids:[],all:true});
        if(authKey!==token) return {link:true,msg:'Vincular Stremio'};
        if(!Array.isArray(rows)) throw Error();
        cache=recent(rows);
        until=Date.now()+55000;
      }
      return {items:cache.slice(0,opt && String(opt.count)==='3'?3:4),connected:true,confirm:Date.now()<confirm};
    } catch(e) {
      if(!token && pair) return {msg:'Entra en '+pair.url,code:pair.code};
      return {connected:!!token,confirm:Date.now()<confirm,link:!token,msg:'No se pudo sincronizar. Revisa la conexión o vuelve a vincular.'};
    }
  }
  async function action(id,opt,name) {
    if(name==='link' && !token) {
      const p=await request(linkApi+'create?type=Create');
      if(!p || !p.code) return {ok:false};
      const url=/^https:\/\/(www\.)?strem(io\.com|\.io)\//i.test(p.link)?p.link:'https://www.stremio.com/link';
      pair={code:String(p.code),url,end:Date.now()+300000};
    } else if(name==='open' && token) {
      return {ok:(await ctx.luna('luna://com.webos.applicationManager/launch',{id:'io.strem.tv'})).returnValue!==false};
    } else if(name==='logout' && token) confirm=Date.now()+30000;
    else if(name==='confirm' && token && Date.now()<confirm) {
      fs.unlinkSync(file);
      token=''; cache=null; confirm=0;
    } else return {ok:false};
    return {ok:true};
  }
  return {cards:{feed,action}};
};
