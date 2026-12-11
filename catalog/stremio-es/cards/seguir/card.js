'use strict';
function add(root,tag,text){
  var el=document.createElement(tag);
  el.textContent=text||'';
  root.appendChild(el);
  return el;
}
function draw(d){
  var main=document.querySelector('main'),foot=document.querySelector('footer'),buttons=[];
  main.textContent=foot.textContent='';
  if(d.connected){
    foot.textContent=d.confirm?'Confirmar desconexión':'Desvincular';
    add(foot,'b','OK · Abrir Stremio');
    buttons.push({name:'open',x:1,y:2,w:98,h:76},{name:d.confirm?'confirm':'logout',x:63,y:80,w:36,h:19});
  }
  if(d.link) buttons.push({name:'link',x:2,y:5,w:96,h:90});
  if(!d.items || !d.items.length) main.textContent=d.msg||'No hay títulos en curso';
  if(d.code) add(main,'span',d.code);
  (d.items||[]).forEach(function(item){
    var a=add(main,'article');
    add(a,'strong',item.title);
    add(a,'small',item.sub+(item.pct===null?'':'　'+item.pct+'%'));
    if(item.pct!==null) add(add(a,'div'),'i').style.width=item.pct+'%';
  });
  parent.postMessage({cytvCard:'buttons',buttons:buttons},'*');
}
window.addEventListener('message',function(e){
  var m=e.data && e.data.cytvCard;
  if(e.source===parent && m && m.data) draw(m.data);
});
parent.postMessage({cytvCard:'ready'},'*');
