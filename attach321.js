/* 腓立比書講義 · 每章附件（播客音檔、簡報、影片）
   新增一章的附件：檔案直接放在網站根目錄（手機上傳不能建資料夾），第 2 章起檔名加章號前綴，例如 ch02-podcast.m4a、ch02-lesson-01.jpg；再在下面 ATT 加一筆。第 1 章的檔名沒有前綴。
   與主程式共用 $、esc、S、toast、R、go。音檔與簡報不經 Service Worker 快取（sw.js 略過 /attach/）。 */
var ATT_V = 'att1230g';
var ATT = {
  "1": [
    { "k": "video", "t": "第 1 章詩歌：我活著就是基督", "te": "Chapter 1 song: For me to live is Christ", "yt": "EoW7GHR7zUA" },
    { "k": "audio", "lab": "詩歌音檔", "labe": "Song", "t": "詩歌：我活著就是基督", "te": "Song: For me to live is Christ", "f": "ch01-song.mp3", "dur": "3 分 16 秒", "de": "3 min 16 s" },
    { "k": "mp4", "t": "詩歌影片：我活著就是基督", "te": "Song video: For me to live is Christ", "f": "ch01-song.mp4", "poster": "ch01-song.jpg", "dur": "3 分 19 秒", "de": "3 min 19 s" },
    { "k": "video", "t": "講義第一講：講述影片", "te": "Lesson 1: teaching video", "yt": "Z2zK2A-w63M" },
    { "k": "mp4", "t": "講義第一講：講述影片", "te": "Lesson 1: teaching video", "f": "ch01-lecture.mp4", "poster": "ch01-lecture.jpg", "dur": "8 分 54 秒", "de": "8 min 54 s" },
    { "k": "video", "t": "講義第一講：播客影片", "te": "Lesson 1: podcast video", "yt": "C4whlVRIeHA" },
    { "k": "mp4", "t": "圖解影片：活著就是基督", "te": "Illustrated video: For me to live is Christ", "f": "ch01-infographic.mp4", "poster": "ch01-infographic.jpg", "dur": "18 分 23 秒", "de": "18 min 23 s" },
    { "k": "audio", "t": "播客：鎖鏈下的喜樂與陪伴", "te": "Podcast: Joy and companionship in chains", "f": "podcast.m4a", "dur": "18 分 21 秒", "de": "18 min 21 s" },
    { "k": "slides", "t": "簡報：活著就是基督", "te": "Slides: For me to live is Christ", "img": "lesson-", "n": 30, "pdf": "lesson.pdf", "pptx": "lesson.pptx" },
    { "k": "slides", "t": "簡報：活出基督的生命轉化（三個化）", "te": "Slides: Living out Christ — the three transformations", "img": "hua-", "n": 10, "pdf": "hua.pdf", "pptx": "hua.pptx" }
  ]
};
var ATT_EN = (document.documentElement.lang || '').indexOf('en') === 0;
var ATT_L = ATT_EN ? {
  tab: 'Media', none: 'Media for this chapter is being prepared.', note: 'These files are in Chinese.',
  video: 'Video', mp4: 'Video (plays without YouTube)', dlv: 'Download video', audio: 'Podcast', slides: 'Slides', play: 'Play', yt: 'Open in YouTube',
  dl: 'Download', pdf: 'Download PDF', ppt: 'Download PowerPoint', prev: '‹ Prev', next: 'Next ›', full: 'Full screen', close: 'Close',
  ytNote: 'If the video will not play here, tap “Open in YouTube”.'
} : {
  tab: '附件', none: '這一章的附件還在準備中。', note: '',
  video: '影片', mp4: '影片（不用 YouTube 也能看）', dlv: '下載影片', audio: '播客音檔', slides: '簡報', play: '播放', yt: '到 YouTube 觀看',
  dl: '下載音檔', pdf: '下載 PDF', ppt: '下載 PowerPoint', prev: '‹ 上一張', next: '下一張 ›', full: '全螢幕', close: '關閉',
  ytNote: '影片在這裡播不出來時，請按「到 YouTube 觀看」。'
};
var ATT_IX = {};
function attTab(){ return ATT_L.tab; }
function attImg(a, i){ return a.img + (i < 10 ? '0' : '') + i + '.jpg'; }
function attIcon(k){ return (k === 'video' || k === 'mp4') ? '▶' : (k === 'audio' ? '🎧' : '🖼'); }
function cAtt(n){
  var list = ATT[n] || [];
  var h = '<div id="att" data-n="' + n + '">';
  if (!list.length) return h + '<div class="card"><p class="muted" style="margin:0">' + ATT_L.none + '</p></div></div>';
  if (ATT_L.note) h += '<p class="muted sm" style="margin:0 0 10px">' + ATT_L.note + '</p>';
  for (var j = 0; j < list.length; j++){
    var a = list[j], id = n + '-' + j;
    h += '<div class="card att-c"><p class="eyebrow">' + (a.lab ? '🎵' : attIcon(a.k)) + '　' + (a.lab ? (ATT_EN ? (a.labe || a.lab) : a.lab) : ATT_L[a.k]) + '</p><p class="att-t"><b>' + esc(ATT_EN && a.te ? a.te : a.t) + '</b></p>';
    if (a.k === 'video'){
      h += '<div class="att-v" id="attv-' + id + '" onclick="attPlay(\'' + id + '\',\'' + a.yt + '\')" role="button" aria-label="' + ATT_L.play + '">'
        + '<img src="https://i.ytimg.com/vi/' + a.yt + '/hqdefault.jpg" alt="" loading="lazy" onerror="this.style.display=\'none\'"><span class="att-pb">▶</span></div>'
        + '<div class="row" style="margin-top:8px"><a class="btn" href="https://youtu.be/' + a.yt + '" target="_blank" rel="noopener">' + ATT_L.yt + '</a></div>';
    } else if (a.k === 'mp4'){
      h += '<video class="att-m" controls playsinline preload="none" poster="' + (a.poster || '') + '" src="' + a.f + '"></video>'
        + (a.dur ? '<p class="muted sm" style="margin:6px 0 0">' + esc(ATT_EN && a.de ? a.de : a.dur) + '</p>' : '')
        + '<div class="row" style="margin-top:8px"><a class="btn" href="' + a.f + '" download>' + ATT_L.dlv + '</a></div>';
    } else if (a.k === 'audio'){
      h += '<audio class="att-a" controls preload="none" src="' + a.f + '"></audio>'
        + (a.dur ? '<p class="muted sm" style="margin:6px 0 0">' + esc(ATT_EN && a.de ? a.de : a.dur) + '</p>' : '')
        + '<div class="row" style="margin-top:8px"><a class="btn" href="' + a.f + '" download>' + ATT_L.dl + '</a></div>';
    } else if (a.k === 'slides'){
      var i0 = ATT_IX[id] || 1;
      h += '<div class="att-s" onclick="attFull(\'' + id + '\')"><img id="atti-' + id + '" src="' + attImg(a, i0) + '" alt="' + esc(a.t) + '" loading="lazy"></div>'
        + '<div class="row att-nav"><button class="btn" onclick="attGo(\'' + id + '\',-1)">' + ATT_L.prev + '</button>'
        + '<span class="muted sm" id="attc-' + id + '">' + i0 + ' / ' + a.n + '</span>'
        + '<button class="btn" onclick="attGo(\'' + id + '\',1)">' + ATT_L.next + '</button></div>'
        + '<div class="row" style="margin-top:8px"><button class="btn" onclick="attFull(\'' + id + '\')">' + ATT_L.full + '</button>'
        + (a.pdf ? '<a class="btn" href="' + a.pdf + '" target="_blank" rel="noopener">' + ATT_L.pdf + '</a>' : '')
        + (a.pptx ? '<a class="btn" href="' + a.pptx + '" download>' + ATT_L.ppt + '</a>' : '') + '</div>';
    }
    h += '</div>';
  }
  if (list.some(function(a){ return a.k === 'video'; })) h += '<p class="muted sm">' + ATT_L.ytNote + '</p>';
  return h + '</div>';
}
function attItem(id){ var p = id.split('-'); return (ATT[p[0]] || [])[+p[1]]; }
function attPlay(id, yt){
  var box = document.getElementById('attv-' + id); if (!box) return;
  box.onclick = null;
  box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&playsinline=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
}
function attGo(id, d){
  var a = attItem(id); if (!a) return;
  var i = (ATT_IX[id] || 1) + d; if (i < 1) i = a.n; if (i > a.n) i = 1; ATT_IX[id] = i;
  var im = document.getElementById('atti-' + id), c = document.getElementById('attc-' + id);
  if (im) im.src = attImg(a, i); if (c) c.textContent = i + ' / ' + a.n;
  var fi = document.getElementById('att-fi'); if (fi){ fi.src = attImg(a, i); attBar(); }
  /* 先抓下一張，翻頁不等 */
  var nx = new Image(); nx.src = attImg(a, i < a.n ? i + 1 : 1);
}
function attFull(id){
  var a = attItem(id); if (!a) return; attClose();
  var i = ATT_IX[id] || 1, d = document.createElement('div');
  d.id = 'att-full'; d.setAttribute('data-id', id);
  d.innerHTML = '<img id="att-fi" src="' + attImg(a, i) + '" alt="">'
    + '<div class="att-fbar"><button onclick="attGo(\'' + id + '\',-1)">‹</button>'
    + '<button onclick="attGo(\'' + id + '\',1)">›</button><button onclick="attClose()">' + ATT_L.close + '</button></div>';
  var x0 = null;
  d.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, { passive: true });
  d.addEventListener('touchend', function(e){ if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) attGo(id, dx < 0 ? 1 : -1); });
  d.addEventListener('click', function(e){ if (e.target.tagName !== 'BUTTON') attBar(true); });
  document.body.appendChild(d); attBar();
  try { if (typeof scApply === 'function' && S.set && S.set.sc) scApply(); } catch(e){}
}
/* 全螢幕：不顯示頁數；按鈕三秒後淡出，點一下畫面再出現 */
var ATT_BT = null;
function attBar(toggle){
  var b = document.querySelector('#att-full .att-fbar'); if (!b) return;
  if (toggle && !b.classList.contains('off')){ b.classList.add('off'); clearTimeout(ATT_BT); return; }
  b.classList.remove('off'); clearTimeout(ATT_BT);
  ATT_BT = setTimeout(function(){ var x = document.querySelector('#att-full .att-fbar'); if (x) x.classList.add('off'); }, 3000);
}
function attClose(){ var d = document.getElementById('att-full'); if (d) d.parentNode.removeChild(d); }
document.addEventListener('keydown', function(e){
  var d = document.getElementById('att-full'); if (!d) return;
  var id = d.getAttribute('data-id');
  if (e.key === 'ArrowRight') attGo(id, 1); else if (e.key === 'ArrowLeft') attGo(id, -1); else if (e.key === 'Escape') attClose();
});
(function(){
  var css = '.att-c .att-t{margin:0 0 10px;font-size:1.05em}'
    + '.att-v{position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000;cursor:pointer}'
    + '.att-v img,.att-v iframe{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover}'
    + '.att-pb{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font-size:28px;line-height:64px;text-align:center;padding-left:4px;box-sizing:border-box}'
    + '.att-a{width:100%}.att-m{width:100%;aspect-ratio:16/9;border-radius:12px;background:#000;display:block}'
    + '.att-s{width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#111;cursor:zoom-in}'
    + '.att-s img{width:100%;height:100%;object-fit:contain;display:block}'
    + '.att-nav{justify-content:space-between;align-items:center;margin-top:8px}'
    + '#att-full{position:fixed;inset:0;z-index:9999;background:#000;display:flex;flex-direction:column;justify-content:center}'
    + '#att-full img{width:100%;max-height:calc(100% - 64px);object-fit:contain}'
    + '.att-fbar{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;align-items:center;gap:14px;padding:12px 12px calc(12px + env(safe-area-inset-bottom));color:#fff}'
    + '.att-fbar{transition:opacity .4s}.att-fbar.off{opacity:0;pointer-events:none}'
    + '#att-full img{max-height:100%}'
    + '.att-fbar button{background:rgba(255,255,255,.16);color:#fff;border:0;border-radius:10px;padding:10px 16px;font-size:17px}';
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
})();
