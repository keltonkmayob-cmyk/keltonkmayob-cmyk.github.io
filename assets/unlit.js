(() => {
 const el=document.querySelector('#beat'), bs=document.querySelectorAll('.choice button');
 const beats=[el.innerHTML,'<h2>这一次，她回头了</h2><p>二楼开放后，可以从上方向下看天井，重新辨认走过的房间。回到原来的走廊，女子沿同一路线走来，却停下脚步，缓缓看向我。</p><p>工坊和书房的材料将两种不同称谓联系起来。新开放的房间留出阅读时间，减少重复失败。</p><p class="outcome">第二次必要死亡接入父亲的回忆。再醒来时，林远察觉到焦味。</p>','<h2>火光里，最后一次见面</h2><p>玩家熟悉了回廊，这一次只需寻找最后的关键道具，赶往祭坛。烟火随着任务推进出现，后院井下仍是可略过的支路。</p><p>第三次见面放在祭坛。角色在火中作出选择，亲自穿过这段记忆，离开后回望宅院。</p><p class="outcome">第三轮缩短路线，不再要求玩家经历一次死亡。</p>'];
 bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));document.querySelectorAll('[data-r]').forEach(t=>t.classList.toggle('active',t.dataset.r.includes(String(i+1))));el.innerHTML=beats[i]});
})();