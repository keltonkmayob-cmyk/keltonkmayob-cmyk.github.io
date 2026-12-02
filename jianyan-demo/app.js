const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const state = {
  route: 'home',
  listening: false,
  captioning: false,
  style: '治愈插画',
  ratio: '1:1',
  selectedReply: 0,
  motionReduced: false,
};

const replySets = {
  真诚: [
    ['推荐 · 真诚', '“听起来你真的需要放松一下。要不要一起找个安静的公园走走？”'],
    ['自然回应', '“辛苦了。这个周末先不赶时间，我们慢慢逛一逛吧。”'],
    ['继续了解', '“你更想看看风景，还是找个安静的地方坐坐？”'],
  ],
  轻松: [
    ['推荐 · 轻松', '“那周末给工作按个暂停键吧，我负责找个清净又好看的地方。”'],
    ['带点幽默', '“收到，启动‘不加班、不赶路、只散心’计划。”'],
    ['自然邀约', '“正好我也想出去透气，一起去逛逛？”'],
  ],
  关心: [
    ['推荐 · 关心', '“最近是不是忙了很久？先别撑着，周末我们好好休息一下。”'],
    ['温柔确认', '“听上去你有些累。如果你想聊聊，我也愿意听。”'],
    ['实际支持', '“地点我来找，你只要挑个舒服的时间就好。”'],
  ],
};

const longReplySets = [
  [
    ['温柔陪伴', '“听起来你最近真的很累。你不需要一下子把所有事都做好，我在这儿，想说什么都可以。”'],
    ['具体关心', '“是最近哪件事让你最难受？如果你愿意，我们可以先从那一件慢慢聊。”'],
    ['轻松鼓励', '“先别急着给自己打分。今晚先好好吃顿饭，剩下的我们明天再一起想。”'],
  ],
  [
    ['先接住情绪', '“我能感觉到你这段时间挺不好受的。做不到满分，也不代表你做得不够好。”'],
    ['给出陪伴', '“要不要出来走走？不想聊也没关系，我可以安静陪你待一会儿。”'],
    ['小步行动', '“我们先只想今天：吃点喜欢的、早点休息，其他事情一件件来。”'],
  ],
];

let longReplyIndex = 0;
let toastTimer;
let listeningTimer;

function showToast(message, icon = '✓') {
  const toast = $('#toast');
  toast.querySelector('span').textContent = icon;
  toast.querySelector('p').textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function setRoute(route) {
  state.route = route;
  $$('.screen').forEach((screen) => screen.classList.toggle('active', screen.dataset.screen === route));
  $$('[data-route]').forEach((button) => {
    const active = button.dataset.route === route;
    button.classList.toggle('active', active);
    if (button.closest('.nav-list') || button.closest('.bottom-nav')) {
      active ? button.setAttribute('aria-current', 'page') : button.removeAttribute('aria-current');
    }
  });
  window.scrollTo({ top: 0, behavior: state.motionReduced ? 'auto' : 'smooth' });
  if (route === 'voice-image') setTimeout(drawArt, 60);
}

$$('[data-route]').forEach((button) => button.addEventListener('click', () => setRoute(button.dataset.route)));

function renderHomeReplies(tone) {
  const items = replySets[tone];
  $('#homeReplyList').innerHTML = items.map((item, index) => `
    <button class="reply-option ${index === 0 ? 'recommended' : ''}" type="button">
      <span class="choice-index">${String.fromCharCode(65 + index)}</span>
      <span class="reply-text"><small>${item[0]}</small><strong>${item[1]}</strong></span>
      <span class="use-label">使用</span>
    </button>`).join('');
  bindHomeReplies();
}

function bindHomeReplies() {
  $$('.reply-option', $('#homeReplyList')).forEach((button) => button.addEventListener('click', () => {
    navigator.clipboard?.writeText(button.querySelector('strong').textContent.replace(/[“”]/g, ''));
    showToast('回复已复制，可以直接使用');
  }));
}
bindHomeReplies();

$$('.tone').forEach((button) => button.addEventListener('click', () => {
  $$('.tone').forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  renderHomeReplies(button.dataset.tone);
}));
$('#refreshReplies').addEventListener('click', () => {
  const buttons = $$('.tone');
  const index = buttons.findIndex((button) => button.classList.contains('active'));
  buttons[(index + 1) % buttons.length].click();
});

function toggleListen(force) {
  state.listening = typeof force === 'boolean' ? force : !state.listening;
  $('#homeWave').classList.toggle('paused', !state.listening);
  $('#listenButton').classList.toggle('listening', state.listening);
  $('#listenHint').textContent = state.listening ? '正在播放示例字幕' : '点击播放示例字幕';
  clearTimeout(listeningTimer);
  if (state.listening) {
    const sentences = [
      '“最近工作有点累，周末想找个安静的地方走走。”',
      '“最好有树、有水，人不要太多，慢慢逛就好。”',
      '“如果你有空的话，我们可以一起去看看。”',
    ];
    let index = 0;
    const update = () => {
      if (!state.listening) return;
      $('#homeSentence').textContent = sentences[index % sentences.length];
      index += 1;
      listeningTimer = setTimeout(update, 2700);
    };
    update();
  }
}
$('#listenButton').addEventListener('click', () => toggleListen());
$('#endListenButton').addEventListener('click', () => { toggleListen(false); showToast('示例字幕已结束'); });
$('#bookmarkButton').addEventListener('click', () => showToast('已演示收藏操作'));

$$('.mode-toggle button').forEach((button) => button.addEventListener('click', () => {
  $$('.mode-toggle button').forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  showToast(`已切换为${button.textContent}模式`);
}));
$$('.switch').forEach((button) => button.addEventListener('click', () => button.classList.toggle('active')));

const captionTranscript = $('#transcript');
const sampleCaptionLines = Array.from(captionTranscript.children, (line) => line.cloneNode(true));
let captionsCleared = false;

function applyCaptionSize() {
  const size = $('#captionSize').value;
  $('#fontSizeOutput').value = size;
  $$('.transcript-line p', captionTranscript).forEach((line) => line.style.fontSize = `${size}px`);
}

$('#captionSize').addEventListener('input', applyCaptionSize);
$('#clearCaption').addEventListener('click', () => {
  captionTranscript.innerHTML = '<div class="transcript-line muted"><span class="speaker-avatar one">…</span><div><small>字幕已清空</small><p>点击「开始字幕」重新查看示例对话。</p></div></div>';
  captionsCleared = true;
  state.captioning = false;
  $('#captionStatus').textContent = '等待开始';
  $('#captionMic').querySelector('span').textContent = '开始字幕';
  applyCaptionSize();
  showToast('字幕已清空');
});
$('#markCaption').addEventListener('click', () => showToast('已标记当前内容'));
$('#saveCaption').addEventListener('click', () => showToast('已演示保存操作，未写入记录'));
$('#captionMic').addEventListener('click', (event) => {
  state.captioning = !state.captioning;
  if (state.captioning && captionsCleared) {
    captionTranscript.replaceChildren(...sampleCaptionLines.map((line) => line.cloneNode(true)));
    captionsCleared = false;
    applyCaptionSize();
  }
  $('#captionStatus').textContent = state.captioning ? '正在播放示例字幕' : '已暂停';
  event.currentTarget.querySelector('span').textContent = state.captioning ? '暂停字幕' : '继续字幕';
  showToast(state.captioning ? '示例字幕已开启' : '示例字幕已暂停');
});
$('#toggleSignDemo').addEventListener('click', (event) => {
  const stage = $('#signAvatarStage');
  const paused = stage.classList.toggle('paused');
  event.currentTarget.textContent = paused ? '继续演示' : '暂停演示';
  stage.querySelector('.sign-live').innerHTML = paused ? '<i></i> 手语已暂停' : '<i></i> 正在同步手语';
  showToast(paused ? '手语数字人已暂停' : '手语数字人继续演示');
});

function bindChipGroups() {
  $$('.chip-row').forEach((row) => row.addEventListener('click', (event) => {
    const chip = event.target.closest('.choice-chip');
    if (!chip) return;
    $$('.choice-chip', row).forEach((item) => item.classList.remove('active'));
    chip.classList.add('active');
  }));
}
bindChipGroups();

function renderLongReplies() {
  const items = longReplySets[longReplyIndex % longReplySets.length];
  $('#largeReplies').innerHTML = items.map((item, index) => `
    <button class="large-reply ${index === 0 ? 'selected' : ''}" type="button">
      <span class="choice-index">${String.fromCharCode(65 + index)}</span>
      <div><small>${item[0]}</small><p>${item[1]}</p></div><span class="checkmark">✓</span>
    </button>`).join('');
  bindLargeReplies();
}
function bindLargeReplies() {
  $$('.large-reply').forEach((button, index) => button.addEventListener('click', () => {
    $$('.large-reply').forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
    state.selectedReply = index;
  }));
}
bindLargeReplies();
$('#refreshReplyPage').addEventListener('click', () => { longReplyIndex += 1; renderLongReplies(); });
$('#generateReplies').addEventListener('click', () => { longReplyIndex += 1; renderLongReplies(); showToast('已生成 3 条更自然的回复', '✦'); });
$('#pasteDemo').addEventListener('click', () => { $('#replyContext').value = '最近工作压力有点大，回到家也不太想说话。'; showToast('已粘贴示例'); });
$('#copyReply').addEventListener('click', () => {
  const selected = $('.large-reply.selected p');
  navigator.clipboard?.writeText(selected.textContent.replace(/[“”]/g, ''));
  showToast('这句回复已复制');
});
$('#editReply').addEventListener('click', () => { $('#replyContext').focus(); showToast('可以修改情境后重新生成'); });

$('#voiceRecordButton').addEventListener('click', () => {
  $('#imagePrompt').value = '雨后的城市天台，一位穿黄色雨衣的女孩看着远处彩虹，清新电影感';
  showToast('已填入示例描述，可以直接修改', 'i');
});

$$('.style-card').forEach((button) => button.addEventListener('click', () => {
  $$('.style-card').forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  state.style = button.dataset.style;
  drawArt();
}));
$$('.ratio-picker button').forEach((button) => button.addEventListener('click', () => {
  $$('.ratio-picker button').forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  state.ratio = button.dataset.ratio;
  const frame = $('#artFrame');
  frame.classList.remove('square', 'landscape', 'portrait');
  frame.classList.add(state.ratio === '1:1' ? 'square' : state.ratio === '4:3' ? 'landscape' : 'portrait');
  drawArt();
}));

function hashText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}
function seeded(seed) {
  let value = seed || 1;
  return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; };
}
function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
}

function drawArt(variant = 0) {
  const canvas = $('#artCanvas');
  if (!canvas) return;
  const frame = $('#artFrame');
  const ratio = state.ratio;
  const width = ratio === '9:16' ? 720 : 900;
  const height = ratio === '4:3' ? 675 : ratio === '9:16' ? 1280 : 900;
  canvas.width = width; canvas.height = height;
  frame.dataset.style = state.style;
  const ctx = canvas.getContext('2d');
  const prompt = $('#imagePrompt').value.trim() || '一幅温柔的想象画面';
  const rand = seeded(hashText(`${prompt}${state.style}${variant}`));
  const palettes = {
    '治愈插画': ['#f4c59f','#ec9278','#f8dcad','#6f9f97','#416d68','#263d43'],
    '电影感': ['#162631','#284856','#df8e57','#f0c47b','#758c88','#151d23'],
    '国风水墨': ['#e8e3d8','#c9c5b9','#65736d','#263b37','#a85f4b','#f5f1e8'],
  };
  const p = palettes[state.style];
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, p[0]); sky.addColorStop(.58, p[1]); sky.addColorStop(1, p[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 12; i += 1) {
    ctx.globalAlpha = .08 + rand() * .12;
    ctx.fillStyle = i % 2 ? p[4] : '#ffffff';
    ctx.beginPath();
    ctx.arc(rand() * width, rand() * height * .58, 50 + rand() * 180, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const sunX = width * (.68 + rand() * .12), sunY = height * (.2 + rand() * .12), sunR = Math.min(width, height) * .115;
  ctx.fillStyle = p[2]; ctx.shadowColor = p[2]; ctx.shadowBlur = 45; ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;

  ctx.fillStyle = p[3];
  ctx.beginPath(); ctx.moveTo(0, height * .68);
  for (let x = 0; x <= width; x += width / 9) ctx.lineTo(x, height * (.58 + rand() * .13));
  ctx.lineTo(width, height); ctx.lineTo(0, height); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p[4];
  ctx.beginPath(); ctx.moveTo(0, height * .78);
  for (let x = 0; x <= width; x += width / 7) ctx.lineTo(x, height * (.7 + rand() * .08));
  ctx.lineTo(width, height); ctx.lineTo(0, height); ctx.closePath(); ctx.fill();

  const centerX = width * .48, baseY = height * .76, scale = Math.min(width, height) / 900;
  if (/猫|动物|橘/.test(prompt)) {
    ctx.fillStyle = state.style === '国风水墨' ? '#3f4643' : '#d8774e';
    ctx.beginPath(); ctx.ellipse(centerX, baseY, 72*scale, 108*scale, -.12, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(centerX-4*scale, baseY-108*scale, 61*scale, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(centerX-52*scale,baseY-142*scale);ctx.lineTo(centerX-41*scale,baseY-201*scale);ctx.lineTo(centerX-9*scale,baseY-158*scale);ctx.fill();
    ctx.beginPath(); ctx.moveTo(centerX+20*scale,baseY-159*scale);ctx.lineTo(centerX+50*scale,baseY-198*scale);ctx.lineTo(centerX+49*scale,baseY-137*scale);ctx.fill();
    ctx.strokeStyle = '#362a28'; ctx.lineWidth = 7*scale; ctx.lineCap='round';
    ctx.beginPath(); ctx.arc(centerX+63*scale,baseY+12*scale,90*scale,-1.25,1.5);ctx.stroke();
    ctx.fillStyle='#28302f';ctx.beginPath();ctx.arc(centerX-25*scale,baseY-112*scale,5*scale,0,Math.PI*2);ctx.arc(centerX+24*scale,baseY-112*scale,5*scale,0,Math.PI*2);ctx.fill();
  } else {
    ctx.fillStyle = p[5]; ctx.beginPath(); ctx.arc(centerX, baseY-140*scale, 32*scale, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(centerX-48*scale,baseY);ctx.quadraticCurveTo(centerX-38*scale,baseY-145*scale,centerX,baseY-167*scale);ctx.quadraticCurveTo(centerX+45*scale,baseY-130*scale,centerX+60*scale,baseY);ctx.fill();
    ctx.fillStyle = state.style === '国风水墨' ? '#8a5d4f' : '#e6b94b'; ctx.fillRect(centerX-45*scale,baseY-100*scale,90*scale,88*scale);
  }

  if (/风车|田野|山/.test(prompt)) {
    const wx = width*.79, wy=height*.57;
    ctx.strokeStyle=p[5];ctx.lineWidth=6*scale;ctx.beginPath();ctx.moveTo(wx,wy);ctx.lineTo(wx-7*scale,height*.74);ctx.stroke();
    for(let a=0;a<4;a+=1){ctx.save();ctx.translate(wx,wy);ctx.rotate(a*Math.PI/2+.25);ctx.fillStyle='rgba(255,248,230,.85)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(70*scale,-15*scale);ctx.lineTo(48*scale,18*scale);ctx.closePath();ctx.fill();ctx.restore();}
  }
  if (/雨|城市/.test(prompt)) {
    ctx.strokeStyle='rgba(232,244,245,.42)';ctx.lineWidth=2;
    for(let i=0;i<70;i+=1){const x=rand()*width,y=rand()*height*.75;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-9*scale,y+24*scale);ctx.stroke();}
  }
  if (state.style === '国风水墨') {
    ctx.fillStyle='rgba(245,241,232,.18)';ctx.fillRect(0,0,width,height);
    ctx.fillStyle=p[4];ctx.globalAlpha=.8;roundRect(ctx,width-80*scale,height*.12,32*scale,75*scale,3*scale);ctx.globalAlpha=1;
  }
  $('#previewTitle').textContent = /猫|橘/.test(prompt) ? '晚风里的橘猫' : /雨/.test(prompt) ? '雨后的微光' : '说出来的风景';
  $('.art-caption span').textContent = state.style;
  $('.art-caption p').textContent = `“${prompt.slice(0, 21)}${prompt.length > 21 ? '…' : ''}”`;
}

function generateArt() {
  const prompt = $('#imagePrompt').value.trim();
  if (!prompt) { $('#imagePrompt').focus(); showToast('先说出或输入你想画的画面', '!'); return; }
  const overlay = $('#generatingOverlay');
  overlay.classList.add('show');
  const messages = ['整理画面元素', '调整光影与色彩', '补充画面细节'];
  let index = 0;
  const messageTimer = setInterval(() => { index += 1; $('#generatingText').textContent = messages[index % messages.length]; }, 650);
  setTimeout(() => {
    clearInterval(messageTimer);
    drawArt(Date.now() % 997);
    overlay.classList.remove('show');
    showToast('你的画面生成好了', '✦');
  }, state.motionReduced ? 100 : 2100);
}
$('#generateImage').addEventListener('click', generateArt);
$('#regenerateImage').addEventListener('click', generateArt);
$('#favoriteImage').addEventListener('click', (event) => { event.currentTarget.textContent = event.currentTarget.textContent === '♥' ? '♡' : '♥'; showToast(event.currentTarget.textContent === '♥' ? '画面已收藏' : '已取消收藏'); });
$('#downloadImage').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = '见言-语音生图.png'; link.href = $('#artCanvas').toDataURL('image/png'); link.click();
  showToast('画面已下载');
});

$('#historySearch').addEventListener('input', (event) => {
  const query = event.target.value.trim().toLowerCase();
  $$('.history-item').forEach((item) => item.hidden = query && !`${item.textContent} ${item.dataset.keywords}`.toLowerCase().includes(query));
});
$$('.history-item').forEach((item) => item.addEventListener('click', () => { $$('.history-item').forEach((x) => x.classList.remove('active')); item.classList.add('active'); showToast('已打开记录预览'); }));
$('#exportHistory').addEventListener('click', () => showToast('此初稿仅展示导出入口'));
$('#viewTranscript').addEventListener('click', () => setRoute('caption'));

const profileDialog = $('#profileDialog');
['#profileButton', '#mobileProfileButton'].forEach((selector) => $(selector)?.addEventListener('click', () => profileDialog.showModal()));
function toggleLargeType() {
  document.body.classList.toggle('large-type');
  $('#dialogFontSwitch').classList.toggle('active', document.body.classList.contains('large-type'));
  showToast(document.body.classList.contains('large-type') ? '已开启舒适字号' : '已恢复标准字号');
}
['#fontButton', '#homeFontButton'].forEach((selector) => $(selector)?.addEventListener('click', toggleLargeType));
$('#dialogFontSwitch').addEventListener('click', (event) => { event.stopPropagation(); toggleLargeType(); });
$('#motionSwitch').addEventListener('click', () => { state.motionReduced = !state.motionReduced; document.body.classList.toggle('reduced-motion', state.motionReduced); });

drawArt();
