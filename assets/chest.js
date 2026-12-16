(() => {
 const Q=s=>document.querySelector(s), tabs=[...document.querySelectorAll('.maphead .choice button')],branches=[...document.querySelectorAll('.tree')], expand=Q('#expand');
 let group=0;
 function sync(){const list=[...branches[group].querySelectorAll('details')];expand.textContent=list.every(t=>t.open)?'收起分支':'全部展开'}
 tabs.forEach((b,i)=>b.onclick=()=>{group=i;tabs.forEach((a,j)=>{a.setAttribute('aria-pressed',String(i===j));branches[j].hidden=i!==j});sync()});
 expand.onclick=()=>{let open=expand.textContent==='全部展开';branches[group].querySelectorAll('details').forEach((d,j)=>d.open=!j||open);sync()};
 document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',sync));sync();
 let wait=1,collected=0;
 function render(){
 const done=collected===5;
 Q('.timer').textContent=done?'已领完':'0'+wait+':00';
 Q('#counts').textContent='已领 '+collected+' / 5　·　累计在线 '+(done?25:collected*5+5-wait)+' 分钟';
 document.querySelectorAll('.slots span').forEach((s,i)=>{s.className=i<collected?'paid':i===collected?'now':'';s.style.setProperty('--pc',(5-wait)*20+'%')});
 Q('#tick').disabled=!wait||done;Q('#tick').textContent=wait?'推进 '+wait+' 分钟':'计时结束';Q('#claim').disabled=!!wait||done;Q('#claim').hidden=done;
 Q('#sim-status').textContent=done?'今天的 5 次机会已经用完，游戏中的入口会隐藏，次日刷新。':!wait?'已满 5 分钟，出现红点提示。领取后才开始下一轮计时。':collected?'已领取一份随机奖励，下一轮计时开始。':'还差一分钟。试试推进时间，再点击领取。';
 }
 Q('#tick').onclick=()=>{wait=0;render()};Q('#claim').onclick=()=>{collected++;wait=collected===5?0:5;render()};Q('#reset').onclick=()=>{wait=1;collected=0;render()};render();
})();