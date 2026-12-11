'use strict';
function draw(data){var root=document.getElementById('items');root.textContent='';(data.items||[]).slice(0,2).forEach(function(item){var a=document.createElement('article'),t=document.createElement('strong'),s=document.createElement('small'),b=document.createElement('div'),f=document.createElement('i');t.textContent=item.title;s.textContent=item.sub;b.className='track';f.style.width=Math.max(0,Math.min(100,Number(item.pct)||0))+'%';b.appendChild(f);a.appendChild(t);a.appendChild(s);a.appendChild(b);root.appendChild(a);});}
window.addEventListener('message',function(e){if(e.source!==parent)return;var m=e.data&&e.data.cytvCard;if(m&&typeof m==='object'&&m.data)draw(m.data);});
parent.postMessage({cytvCard:'ready'},'*');
