/*
 * holiday-themes.js — theme ngày lễ dùng chung cho các trang TTLVN Portal.
 * Đặt ở /media/data/ttl/ttl_api/reports/holiday-themes.js (URL: /holiday-themes.js)
 *
 * Cách dùng (trước thẻ </body>):
 *   <script>window.HT_CONFIG = { header:'header', selectorIn:'header .toolbar', storageKey:'...', mode:'all',
 *                                holidaysUrl:'/ttlvn-resources/api/public/holidays' };</script>
 *   <script src="/holiday-themes.js"></script>
 *
 * mode 'official' : chỉ 7 theme nghỉ lễ chính thức (trang Resources; trang gọi htData()/htPick()).
 * mode 'all'      : + Giáng sinh, 8/3, Trung Thu, 20/11; Tự động bật theo khoảng ngày (Ticket Monitor, ...).
 * Không phụ thuộc thư viện ngoài; không chặn click (pointer-events:none).
 */
(function(){
  var C = window.HT_CONFIG || {};
  var MODE = C.mode || 'all';
  var KEY = C.storageKey || 'ttlvn-holiday-theme';
  var header = document.querySelector(C.header || 'header');
  if (!header || window.__htLoaded) return; window.__htLoaded = true;

  // ===================== dữ liệu ngày =====================
  var STEM = ['Canh','Tân','Nhâm','Quý','Giáp','Ất','Bính','Đinh','Mậu','Kỷ'];
  var BRANCH = ['Thân','Dậu','Tuất','Hợi','Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi'];
  var TRUNGTHU = { 2026:'2026-09-25', 2027:'2027-09-15', 2028:'2028-10-03', 2029:'2029-09-22', 2030:'2030-09-12' };  // 15/8 âm lịch
  function D(s){ var p = String(s).split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
  function addDays(d,n){ var r = new Date(d.getTime()); r.setDate(r.getDate()+n); return r; }
  function today(){ var d = new Date(); d.setHours(0,0,0,0); return d; }

  // ===================== SVG motif =====================
  function drumSVG(stroke, op){
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200"><g fill="none" stroke="'+stroke+'" stroke-opacity="'+op+'" stroke-width="1.6">';
    [97,90,72,54,36,22].forEach(function(r){ s += '<circle r="'+r+'"/>'; });
    var pts = []; for (var i=0;i<24;i++){ var r = i%2 ? 8 : 21, a = i*Math.PI/12 - Math.PI/2; pts.push((Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1)); }
    s += '</g><polygon points="'+pts.join(' ')+'" fill="'+stroke+'" fill-opacity="'+op+'"/><g stroke="'+stroke+'" stroke-opacity="'+op+'" stroke-width="1.2">';
    for (i=0;i<36;i++){ var a2 = i*Math.PI/18; s += '<line x1="'+(Math.cos(a2)*24).toFixed(1)+'" y1="'+(Math.sin(a2)*24).toFixed(1)+'" x2="'+(Math.cos(a2)*34).toFixed(1)+'" y2="'+(Math.sin(a2)*34).toFixed(1)+'"/>'; }
    s += '</g><g fill="'+stroke+'" fill-opacity="'+op+'">';
    for (i=0;i<8;i++){ s += '<g transform="rotate('+(i*45)+') translate(0,-63) rotate(90)"><path d="M-11,0 L-3,-3 L6,-1 L14,-2 L6,1 L-3,3 Z M-3,-3 L1,-9 L3,-3 Z"/></g>'; }
    for (i=0;i<48;i++){ s += '<g transform="rotate('+(i*7.5)+') translate(0,-93.5)"><path d="M-2.4,2.6 L0,-2.6 L2.4,2.6 Z"/></g>'; }
    return s + '</g></svg>';
  }
  function svgUrl(svg){ return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")'; }
  function blossom(x,y,r,c){ var s = '<g transform="translate('+x+','+y+')">';
    for (var i=0;i<5;i++){ var a=i*1.2566-1.57; s += '<circle cx="'+(Math.cos(a)*r*.62).toFixed(1)+'" cy="'+(Math.sin(a)*r*.62).toFixed(1)+'" r="'+(r*.55).toFixed(1)+'" fill="'+c+'"/>'; }
    return s + '<circle r="'+(r*.28).toFixed(1)+'" fill="#b45309"/></g>'; }
  function branchSVG(color, flip, size){
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="'+size+'" height="'+size+'"'+(flip?' style="transform:scaleX(-1)"':'')+'>'
      + '<g fill="none" stroke="#6b3e1f" stroke-linecap="round"><path d="M0,220 C40,170 70,150 120,128 S178,84 200,40" stroke-width="6"/>'
      + '<path d="M78,150 C86,120 100,104 118,92" stroke-width="3.5"/><path d="M140,112 C160,110 182,118 200,132" stroke-width="3"/><path d="M40,180 C30,150 34,128 46,110" stroke-width="3"/></g>';
    [[118,92,9],[200,132,8],[46,110,8],[200,40,9],[160,80,10],[95,135,9],[60,160,8],[185,60,7],[135,105,7],[28,140,7]].forEach(function(b){ s += blossom(b[0],b[1],b[2],color); });
    return s + '</svg>';
  }
  function lotusSVG(size, c1, c2){
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -26 60 34" width="'+size+'" height="'+Math.round(size*34/60)+'">'
      + '<g fill="'+c2+'" stroke="'+c1+'" stroke-width="1"><path d="M0,6 C-26,2 -28,-10 -24,-14 C-14,-12 -6,-4 0,6Z"/><path d="M0,6 C26,2 28,-10 24,-14 C14,-12 6,-4 0,6Z"/>'
      + '<path d="M0,6 C-16,0 -16,-16 -10,-22 C-4,-16 -2,-6 0,6Z"/><path d="M0,6 C16,0 16,-16 10,-22 C4,-16 2,-6 0,6Z"/><path d="M0,6 C-7,-4 -6,-18 0,-25 C6,-18 7,-4 0,6Z"/></g>'
      + '<path d="M-14,7 L14,7" stroke="#16a34a" stroke-width="2"/></svg>';
  }
  function candleSVG(){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 34" width="16" height="27"><path d="M10,1 C14,6 13,10 10,12 C7,10 6,6 10,1Z" fill="#fbbf24"/><path d="M10,5 C11.5,8 11,10 10,11 C9,10 8.5,8 10,5Z" fill="#fff7ed"/><rect x="6" y="13" width="8" height="20" rx="1.5" fill="#f5f5f4"/></svg>'; }
  function ribbonSVG(){ var d = 'M0,8'; for (var x=0;x<=1600;x+=50) d += ' Q'+(x+25)+','+(x%100?2:14)+' '+(x+50)+',8';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 16" preserveAspectRatio="none"><path d="'+d+'" stroke="#da251d" stroke-width="7" fill="none" stroke-linecap="round"/><path d="'+d+'" stroke="#ffcd00" stroke-width="1.2" fill="none" opacity=".8"/></svg>'; }
  function treeSVG(size){   // cây thông Noel + châu + sao
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="'+size+'" height="'+Math.round(size*1.25)+'">'
      + '<rect x="52" y="128" width="16" height="18" fill="#6b3e1f"/>'
      + '<polygon points="60,18 98,70 22,70" fill="#166534"/><polygon points="60,40 108,100 12,100" fill="#15803d"/><polygon points="60,66 116,132 4,132" fill="#166534"/>'
      + '<path d="M30,62 Q60,74 90,60 M22,94 Q60,108 100,92 M14,124 Q60,140 108,122" stroke="#fde68a" stroke-width="1.6" fill="none" stroke-dasharray="3 3"/>';
    [[40,58,'#ef4444'],[78,64,'#3b82f6'],[34,90,'#fbbf24'],[62,86,'#ef4444'],[88,96,'#a855f7'],[24,122,'#3b82f6'],[52,118,'#fbbf24'],[82,126,'#ef4444'],[100,120,'#fbbf24']].forEach(function(b){ s += '<circle cx="'+b[0]+'" cy="'+b[1]+'" r="4.2" fill="'+b[2]+'"/>'; });
    var st = []; for (var i=0;i<10;i++){ var rr = i%2?5:12, a = i*Math.PI/5-Math.PI/2; st.push((60+Math.cos(a)*rr).toFixed(1)+','+(16+Math.sin(a)*rr).toFixed(1)); }
    return s + '<polygon class="ht-twinkle" points="'+st.join(' ')+'" fill="#fde047"/></svg>';
  }
  function moonSVG(size){   // trăng tròn + thỏ ngọc
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="'+size+'" height="'+size+'">'
      + '<defs><radialGradient id="htMoonG" cx="45%" cy="40%"><stop offset="0" stop-color="#fffbe6"/><stop offset=".7" stop-color="#fde68a"/><stop offset="1" stop-color="#f6c453"/></radialGradient></defs>'
      + '<circle cx="50" cy="50" r="46" fill="url(#htMoonG)"/><circle cx="30" cy="36" r="6" fill="#f0c766" opacity=".5"/><circle cx="66" cy="62" r="8" fill="#f0c766" opacity=".45"/>'
      + '<g fill="#e9b949" opacity=".8"><ellipse cx="56" cy="70" rx="11" ry="7"/><circle cx="66" cy="62" r="5"/><ellipse cx="63" cy="52" rx="2" ry="7" transform="rotate(-12 63 52)"/><ellipse cx="68" cy="52" rx="2" ry="7" transform="rotate(10 68 52)"/><circle cx="46" cy="71" r="3"/></g></svg>';
  }
  function roseSVG(size){
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -30 60 80" width="'+size+'" height="'+Math.round(size*4/3)+'">'
      + '<path d="M0,22 C-2,34 2,42 0,50" stroke="#15803d" stroke-width="2.4" fill="none"/><path d="M0,34 C-10,28 -14,32 -16,36 C-10,38 -4,38 0,34Z" fill="#16a34a"/>'
      + '<circle r="20" fill="#e11d48"/><path d="M-14,-4 C-12,-16 10,-18 14,-6 C8,-12 -6,-12 -14,-4Z" fill="#be123c"/><path d="M-8,4 C-10,-8 8,-10 10,0 C4,-6 -4,-4 -8,4Z" fill="#9f1239"/>'
      + '<path d="M-3,6 C-4,0 4,-2 5,3 C2,1 -1,2 -3,6Z" fill="#881337"/><path d="M-18,6 C-12,18 12,18 18,6 C10,14 -10,14 -18,6Z" fill="#fb7185"/></svg>';
  }

  function ropeSVG(h){   // dây thừng lượn nhẹ (biên độ ~2.5px), vân xoắn
    var d = 'M8,0', seg = 40, n = Math.ceil(h/seg);
    for (var i=0;i<n;i++){ var y = i*seg; d += ' Q' + (i%2 ? 10.5 : 5.5) + ',' + (y + seg/2) + ' 8,' + (y + seg); }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 ' + h + '" preserveAspectRatio="none">'
      + '<path d="' + d + '" stroke="#a16207" stroke-width="4.2" fill="none" stroke-linecap="round"/>'
      + '<path d="' + d + '" stroke="#e7b96a" stroke-width="1.8" fill="none" stroke-dasharray="4 5" stroke-linecap="round"/></svg>';
  }
  function santaSVG(w){   // ông già Noel chibi, lưng đeo túi quà, 2 tay bám dây (dây là div CSS ở giữa, x=50)
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 124" width="'+w+'" height="'+Math.round(w*1.24)+'">'
      // túi quà sau lưng (thò quà ra)
      + '<rect x="78" y="40" width="10" height="10" rx="1.5" fill="#22c55e" transform="rotate(14 83 45)"/><rect x="82" y="40" width="2.2" height="10" fill="#fde047" transform="rotate(14 83 45)"/>'
      + '<rect x="64" y="40" width="9" height="11" rx="1.5" fill="#3b82f6" transform="rotate(-12 68 45)"/>'
      + '<ellipse cx="75" cy="70" rx="19" ry="23" fill="#a16207"/><ellipse cx="71" cy="64" rx="9" ry="7" fill="#ca8a04" opacity=".55"/>'
      + '<path d="M65,48 Q75,41 85,48 Q79,52 75,50 Q71,52 65,48Z" fill="#854d0e"/>'
      // chân + giày (một chân quặp dây)
      + '<path d="M42,98 Q40,108 44,113" stroke="#e11d48" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="45" cy="117" rx="7.5" ry="5" fill="#1f2937"/>'
      + '<path d="M58,98 Q67,105 58,110" stroke="#e11d48" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="54" cy="111" rx="7" ry="5" fill="#1f2937" transform="rotate(-25 54 111)"/>'
      // thân tròn
      + '<ellipse cx="50" cy="84" rx="23" ry="20" fill="#e11d48"/><ellipse cx="50" cy="101" rx="21" ry="5" fill="#f8fafc"/>'
      + '<rect x="27.5" y="86" width="45" height="6" fill="#1f2937"/><rect x="45" y="85" width="10" height="8" rx="2" fill="#fbbf24"/><rect x="48" y="87" width="4" height="4" fill="#1f2937"/>'
      + '<path d="M33,70 L71,95" stroke="#854d0e" stroke-width="3.5" stroke-linecap="round"/>'
      // đầu + râu bông
      + '<circle cx="50" cy="54" r="16" fill="#ffd8b8"/>'
      + '<g fill="#f8fafc"><circle cx="37" cy="62" r="7"/><circle cx="43" cy="69" r="8"/><circle cx="50" cy="72" r="8.5"/><circle cx="57" cy="69" r="8"/><circle cx="63" cy="62" r="7"/></g>'
      + '<path d="M41,61 Q45.5,57 50,61 Q54.5,57 59,61 Q55,64 50,62.5 Q45,64 41,61Z" fill="#f1f5f9" stroke="#e2e8f0" stroke-width=".6"/>'
      + '<circle cx="50" cy="57.5" r="3" fill="#fb7185"/><circle cx="39" cy="56" r="3.2" fill="#fda4af" opacity=".85"/><circle cx="61" cy="56" r="3.2" fill="#fda4af" opacity=".85"/>'
      + '<path d="M41,51.5 Q43.5,48.5 46,51.5 M54,51.5 Q56.5,48.5 59,51.5" stroke="#3f2a1d" stroke-width="1.9" fill="none" stroke-linecap="round"/>'
      + '<g class="mouth-o"><ellipse cx="50" cy="66" rx="3.4" ry="4" fill="#7f1d1d"/><circle cx="38" cy="58" r="4.2" fill="#fb7185" opacity=".7"/><circle cx="62" cy="58" r="4.2" fill="#fb7185" opacity=".7"/></g>'
      // mũ
      + '<path d="M34,43 C34,26 54,19 64,25 C70,29 74,35 76,41 L70,40 C66,34 61,32 58,33 Z" fill="#e11d48"/>'
      + '<rect x="32" y="39" width="36" height="8" rx="4" fill="#f8fafc"/><circle cx="77" cy="42" r="5" fill="#f8fafc"/>'
      // tay bám dây (vẽ sau cùng để nổi trên mũ); class để CSS cho thay tay khi leo
      + '<g class="arm-l"><path d="M32,72 Q27,40 46,19" stroke="#e11d48" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M32,72 Q27,40 46,19" stroke="#be123c" stroke-width="1.2" fill="none" opacity=".5"/><circle cx="47.5" cy="18" r="5.6" fill="#f8fafc"/></g>'
      + '<g class="arm-r"><path d="M68,72 Q74,46 54,29" stroke="#e11d48" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M68,72 Q74,46 54,29" stroke="#be123c" stroke-width="1.2" fill="none" opacity=".5"/><circle cx="52.5" cy="28" r="5.6" fill="#f8fafc"/></g>'
      + '<g class="arm-spread"><path d="M31,72 Q16,66 8,54" stroke="#e11d48" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M69,72 Q84,66 92,54" stroke="#e11d48" stroke-width="6.5" fill="none" stroke-linecap="round"/>'
      + '<g fill="#f8fafc"><circle cx="7" cy="52" r="5.6"/><circle cx="3" cy="47" r="2.2"/><circle cx="7" cy="45.5" r="2.2"/><circle cx="11" cy="47" r="2.2"/>'
      + '<circle cx="93" cy="52" r="5.6"/><circle cx="89" cy="47" r="2.2"/><circle cx="93" cy="45.5" r="2.2"/><circle cx="97" cy="47" r="2.2"/></g></g>'
      + '</svg>';
  }
  // ===================== định nghĩa theme =====================
  var T = {
    noel:      { label:'🎄 Giáng sinh', extra:true, particle:'snow', n:70 },
    newyear:   { label:'🎆 Tết Dương lịch', particle:'confetti', n:40, match:/Dương lịch/i },
    tet:       { label:'🧧 Tết Nguyên Đán', particle:'tet', n:34, match:/Nguyên Đán/i },
    phunu:     { label:'🌹 Quốc tế Phụ nữ 8/3', extra:true, particle:'rose', n:30 },
    giato:     { label:'🥁 Giỗ Tổ Hùng Vương', particle:'bird', n:5, match:/Hùng Vương|Giỗ Tổ/i },
    thongnhat: { label:'⭐ 30/4 – 1/5', particle:'star', n:26, match:/30\/4|Chiến thắng|Lao động|Thống nhất/i },
    trian:     { label:'🕯️ Thương binh, Liệt sỹ 27/7', particle:'none', n:0, match:/Thương binh|liệt s|tri ân/i },
    quockhanh: { label:'★ Quốc khánh 2/9', particle:'star', n:28, match:/Quốc khánh/i },
    trungthu:  { label:'🏮 Tết Trung Thu', extra:true, particle:'lantern', n:22 },
    nhagiao:   { label:'📖 Nhà giáo Việt Nam 20/11', extra:true, particle:'phuong', n:28 },
    vanhoa:    { label:'✿ Ngày Văn hóa Việt Nam', particle:'petal', n:26, match:/Văn hóa/i }
  };
  var ORDER = ['newyear','tet','phunu','giato','thongnhat','trian','quockhanh','trungthu','nhagiao','vanhoa','noel'];
  function available(k){ return MODE === 'all' || !T[k].extra; }
  function themeOf(name){ for (var k in T) if (T[k].match && T[k].match.test(String(name||''))) return k; return 'off'; }

  // ===================== chọn theme tự động =====================
  var DATA = null, PICKS = [];
  function officialGroups(){          // [{theme, name, year, start, end}] gộp ngày cùng tên
    var g = {}; if (!DATA || !DATA.years) return [];
    Object.keys(DATA.years).forEach(function(y){ (DATA.years[y].holidays || DATA.years[y] || []).forEach(function(h){
      var k = themeOf(h.name); if (k === 'off') return; var id = k + y, d = D(h.date);
      if (!g[id]) g[id] = { theme:k, name:h.name, year:+y, start:d, end:d };
      if (d < g[id].start) g[id].start = d; if (d > g[id].end) g[id].end = d; }); });
    return Object.keys(g).map(function(k){ return g[k]; });
  }
  function windows(){                 // khoảng ngày tự bật theme (mode 'all')
    var w = [], t = today(), y = t.getFullYear();
    officialGroups().forEach(function(o){
      var before = o.theme === 'tet' ? 21 : (o.theme === 'newyear' ? 5 : 3);
      w.push({ theme:o.theme, year:o.year, from:addDays(o.start,-before), to:addDays(o.end, o.theme === 'newyear' ? 4 : 0) });
    });
    [y-1, y, y+1].forEach(function(yy){
      w.push({ theme:'noel', year:yy, from:new Date(yy,11,10), to:new Date(yy,11,26) });
      w.push({ theme:'newyear', year:yy+1, from:new Date(yy,11,27), to:new Date(yy+1,0,5) });   // phòng khi chưa có dữ liệu năm mới
      w.push({ theme:'phunu', year:yy, from:new Date(yy,2,3), to:new Date(yy,2,8) });
      w.push({ theme:'nhagiao', year:yy, from:new Date(yy,10,14), to:new Date(yy,10,20) });
      if (TRUNGTHU[yy]){ var tt = D(TRUNGTHU[yy]); w.push({ theme:'trungthu', year:yy, from:addDays(tt,-7), to:tt }); }
    });
    return w;
  }
  function autoPick(){
    if (MODE === 'official'){
      if (PICKS.length) return PICKS[PICKS.length-1];
      var best = null, t = today();
      officialGroups().forEach(function(o){ var diff = (o.end - t)/864e5; if (diff < 0) return;
        var s = (o.start - t)/864e5; if (!best || s < best.s) best = { theme:o.theme, year:o.year, s:s }; });
      return best;
    }
    var t2 = today(), act = windows().filter(function(x){ return t2 >= x.from && t2 <= x.to; });
    act.sort(function(a,b){ return a.to - b.to; });
    return act[0] || null;
  }

  // ===================== DOM =====================
  var css = document.createElement('style'); css.textContent = [
    '#htCanvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:55}',
    '#htDeco{position:fixed;inset:0;pointer-events:none;z-index:54}',
    '#htDeco .corner{position:absolute}',
    '#htSel{font-size:12px}',
    '.ht-greet{display:none;font-size:12px;font-weight:600;margin-top:2px;letter-spacing:.02em;font-variant-numeric:tabular-nums}',
    'body[class*="ht-"] .ht-greet{display:block}',
    '.ht-host{position:relative;transition:background .4s}',
    '.ht-icon{display:none;margin-right:8px;vertical-align:-4px} body[class*="ht-"] .ht-icon{display:inline-block} .ht-icon svg,.ht-icon canvas{vertical-align:middle}',
    '.ht-x{position:absolute;pointer-events:none}',
    'body.ht-noel .ht-host{background:linear-gradient(90deg,rgba(185,28,28,.22),transparent 45%,rgba(21,128,61,.22))} body.ht-noel .ht-greet{color:#f87171}',
    'body.ht-newyear .ht-host{background:linear-gradient(90deg,rgba(234,179,8,.20),transparent 50%,rgba(168,85,247,.18))} body.ht-newyear .ht-greet{color:#d4a20b}',
    'body.ht-tet .ht-host{background:linear-gradient(90deg,rgba(220,38,38,.26),transparent 55%,rgba(234,179,8,.22))} body.ht-tet .ht-greet{color:#e0a000}',
    'body.ht-phunu .ht-host{background:linear-gradient(90deg,rgba(244,114,182,.26),transparent 55%,rgba(251,207,232,.22))} body.ht-phunu .ht-greet{color:#ec4899;font-style:italic}',
    'body.ht-giato .ht-greet{color:#c08a35}',
    'body.ht-thongnhat .ht-host,body.ht-quockhanh .ht-host{background:linear-gradient(90deg,rgba(218,37,29,.30),transparent 55%,rgba(255,205,0,.16))} body.ht-thongnhat .ht-greet,body.ht-quockhanh .ht-greet{color:#e8b400}',
    'body.ht-trian .ht-host{background:linear-gradient(90deg,rgba(110,18,28,.35),rgba(110,18,28,.10) 60%,transparent)} body.ht-trian .ht-greet{color:#c9757d;font-weight:500}',
    'body.ht-trungthu .ht-host{background:linear-gradient(90deg,rgba(30,27,75,.35),transparent 55%,rgba(245,158,11,.22))} body.ht-trungthu .ht-greet{color:#f59e0b}',
    'body.ht-nhagiao .ht-host{background-image:repeating-linear-gradient(0deg,transparent 0 17px,rgba(59,130,246,.14) 17px 18px),linear-gradient(90deg,rgba(239,68,68,.16),transparent 60%)} body.ht-nhagiao .ht-greet{color:#ef4444;font-family:"Segoe Script","Brush Script MT","Comic Sans MS",cursive;font-size:14px;font-weight:600}',
    'body.ht-vanhoa .ht-greet{color:#d9468f}',
    '.ht-lanterns{position:absolute;top:-6px;left:50%;transform:translateX(-50%);display:flex;gap:22px}',
    '.ht-lantern{width:18px;height:24px;background:radial-gradient(circle at 50% 40%,#fca5a5,#dc2626 55%,#991b1b);border-radius:45%;position:relative;animation:htSwing 3s ease-in-out infinite,htGlow 2.2s ease-in-out infinite;transform-origin:50% -6px;margin-top:8px}',
    '.ht-lantern::before{content:"";position:absolute;top:-8px;left:50%;width:1px;height:8px;background:#fcd34d}',
    '.ht-lantern::after{content:"";position:absolute;bottom:-8px;left:50%;margin-left:-3px;width:6px;height:8px;background:repeating-linear-gradient(90deg,#fcd34d 0 1px,transparent 1px 2px)}',
    '.ht-lantern:nth-child(2){animation-delay:-1.2s,-.7s;margin-top:2px} .ht-lantern:nth-child(3){animation-delay:-2s,-1.5s}',
    '@keyframes htSwing{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}',
    '@keyframes htGlow{0%,100%{box-shadow:0 0 8px rgba(248,113,113,.45)}50%{box-shadow:0 0 20px 4px rgba(252,165,40,.75)}}',
    '.ht-ribbon{left:0;right:0;bottom:-8px;height:16px;overflow:hidden} .ht-ribbon svg{width:200%;height:16px;animation:htRib 6s linear infinite}',
    '@keyframes htRib{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
    '.ht-shine{inset:0;background:radial-gradient(ellipse at 20% 50%,rgba(255,215,0,.22),transparent 60%);animation:htShine 4s ease-in-out infinite}',
    '@keyframes htShine{0%,100%{opacity:.3}50%{opacity:1}}',
    '.ht-lights{left:0;right:0;top:0;height:10px;display:flex;justify-content:space-around}',
    '.ht-lights i{width:7px;height:9px;border-radius:50%;animation:htBlink 1.6s ease-in-out infinite} .ht-lights i:nth-child(4n+1){background:#ef4444} .ht-lights i:nth-child(4n+2){background:#facc15;animation-delay:-.4s} .ht-lights i:nth-child(4n+3){background:#22c55e;animation-delay:-.8s} .ht-lights i:nth-child(4n){background:#3b82f6;animation-delay:-1.2s}',
    '@keyframes htBlink{0%,100%{opacity:.35}50%{opacity:1;box-shadow:0 0 8px currentColor}}',
    '.ht-twinkle{animation:htTw 1.8s ease-in-out infinite} @keyframes htTw{0%,100%{opacity:.7}50%{opacity:1}}',
    '.ht-moon{filter:drop-shadow(0 0 24px rgba(253,224,71,.55))}',
    '.ht-santa{position:absolute;top:0;height:100%}',
    '.ht-santa .rope{position:absolute;left:50%;top:0;width:16px;margin-left:-8px;height:0;overflow:hidden}',
    '.ht-santa .rope svg{display:block;width:16px;height:var(--rope);animation:htRopeWave 4.5s ease-in-out infinite;transform-origin:50% 0}',
    '@keyframes htRopeWave{0%,100%{transform:skewX(.5deg)}50%{transform:skewX(-.5deg)}}',
    '.ht-santa .climber{position:absolute;left:0;top:0;transform:translateY(-220px)}',
    '.ht-santa .sway{animation:htSway 3s ease-in-out infinite;transform-origin:50% 0;filter:drop-shadow(0 4px 6px rgba(0,0,0,.3))}',
    '.ht-santa .climber{pointer-events:auto;cursor:pointer}',
    '.ht-santa .arm-spread,.ht-santa .mouth-o{display:none}',
    '.ht-santa.blow .arm-l,.ht-santa.blow .arm-r{display:none} .ht-santa.blow .arm-spread,.ht-santa.blow .mouth-o{display:inline}',
    '.ht-santa.blow .rope,.ht-santa.blow .rope svg,.ht-santa.blow .climber,.ht-santa.blow .sway{animation-play-state:paused !important}',
    '.ht-santa.blow .santa-pop{animation:htPop .35s ease-out}',
    '@keyframes htPop{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}',
    '.ht-santa .arm-l{animation:htArmL 1.2s ease-in-out infinite} .ht-santa .arm-r{animation:htArmR 1.2s ease-in-out infinite}',
    '@keyframes htRopeDown{0%{height:0}92%{height:calc(var(--rope) + 8px)}100%{height:var(--rope)}}',
    '@keyframes htRopeUp{from{height:var(--rope)}to{height:0}}',
    '@keyframes htSantaDown{0%{transform:translateY(-220px)}6%{transform:translateY(-12px)}100%{transform:translateY(calc(var(--rope) - var(--sh)))}}',
    '@keyframes htSantaUp{0%{transform:translateY(calc(var(--rope) - var(--sh)))}85%{transform:translateY(-12px)}100%{transform:translateY(-220px)}}',
    '@keyframes htArmL{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}',
    '@keyframes htArmR{0%,100%{transform:translateY(4px)}50%{transform:translateY(-2px)}}',
    '@keyframes htSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}',
    '@media (prefers-reduced-motion: reduce){ .ht-lantern,.ht-ribbon svg,.ht-shine,.ht-lights i,.ht-twinkle,.ht-santa .rope,.ht-santa .climber,.ht-santa .sway,.ht-santa .arm-l,.ht-santa .arm-r{animation:none} .ht-santa .rope{height:var(--rope)} .ht-santa .climber{transform:translateY(calc(var(--rope) - var(--sh)))} }'
  ].join('\n'); document.head.appendChild(css);

  // tìm chỗ đặt dropdown TRƯỚC khi chèn phần tử nào vào header (tránh selector bắt nhầm phần tử mới)
  var selBefore = C.selectorBefore ? document.querySelector(C.selectorBefore) : null;
  var selIn = selBefore ? selBefore.parentNode : (C.selectorIn ? document.querySelector(C.selectorIn) : null) || header;
  header.classList.add('ht-host');
  var h1 = header.querySelector(C.title || 'h1');
  var icon = document.createElement('span'); icon.className = 'ht-icon'; if (h1) h1.insertBefore(icon, h1.firstChild);
  var greet = document.createElement('div'); greet.className = 'ht-greet'; if (h1) h1.parentNode.insertBefore(greet, h1.nextSibling);
  var hx = document.createElement('div'); header.appendChild(hx);
  var deco = document.createElement('div'); deco.id = 'htDeco'; document.body.appendChild(deco);
  var sel = document.createElement('select'); sel.id = 'htSel'; sel.title = 'Theme ngày lễ';
  sel.innerHTML = '<option value="auto">🎉 Theme: Tự động</option><option value="off">Theme: Tắt</option>'
    + ORDER.filter(available).map(function(k){ return '<option value="'+k+'">'+T[k].label+'</option>'; }).join('');
  selIn.insertBefore(sel, selBefore);
  var CORNER = C.cornerSize || 170;

  // ===================== canvas =====================
  var cv = document.createElement('canvas'); cv.id = 'htCanvas'; document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, parts = [], bursts = [], tanks = [], raf = null, cur = 'off', nextVolley = 0, flagCv = null, cdTimer = null;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize(){ var r = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W*r; cv.height = H*r; ctx.setTransform(r,0,0,r,0,0); }
  window.addEventListener('resize', resize); resize();
  function rnd(a,b){ return a + Math.random()*(b-a); }
  var CONF = ['#f87171','#fbbf24','#34d399','#60a5fa','#c084fc','#f472b6'];
  function make(top){
    var k = T[cur].particle, p = { x:rnd(0,W), y: top ? rnd(-H,0) : -24, r:rnd(0,6.28), vr:rnd(-.03,.03), sw:rnd(0,6.28), a:.88, k:k };
    if (k === 'snow'){ p.s=rnd(1.2,3.4); p.vy=rnd(.35,1.1); p.vx=rnd(-.25,.25); p.a=rnd(.45,.95); }
    else if (k === 'confetti'){ p.s=rnd(3,6); p.vy=rnd(.6,1.5); p.vx=rnd(-.4,.4); p.c=CONF[(Math.random()*6)|0]; p.vr=rnd(-.12,.12); }
    else if (k === 'tet'){ p.s=rnd(4,7); p.vy=rnd(.4,1); p.vx=rnd(-.3,.3); if (Math.random() < .18){ p.k='lixi'; p.s=rnd(9,12); p.vy=rnd(.5,.9); p.vr=rnd(-.015,.015); } else p.c = Math.random()<.6 ? '#facc15' : '#f9a8d4'; }
    else if (k === 'star'){ p.s=rnd(3.5,6.5); p.vy=rnd(.3,.8); p.vx=rnd(-.2,.2); p.c='#ffcd00'; p.tw=rnd(0,6.28); }
    else if (k === 'petal'){ p.s=rnd(5,9); p.vy=rnd(.35,.9); p.vx=rnd(-.35,.35); p.c = Math.random()<.7 ? '#f9a8d4' : '#fdf2f8'; }
    else if (k === 'rose'){ p.k='petal'; p.s=rnd(5,10); p.vy=rnd(.35,.9); p.vx=rnd(-.35,.35); p.c = ['#fb7185','#f43f5e','#fda4af','#fbcfe8'][(Math.random()*4)|0]; }
    else if (k === 'phuong'){ p.s=rnd(5,8); p.vy=rnd(.4,1); p.vx=rnd(-.35,.35); p.c = Math.random()<.75 ? '#ef4444' : '#f97316'; if (Math.random() < .12){ p.k='plane'; p.s=rnd(14,20); p.y=rnd(H*.1,H*.6); p.x = top ? rnd(0,W) : -40; p.vx=rnd(.8,1.5); p.vy=-rnd(.05,.25); p.a=.8; p.r=-.15; p.vr=0; } }
    else if (k === 'lantern'){ p.s=rnd(8,13); p.y = top ? rnd(0,H) : H+30; p.vy=-rnd(.25,.55); p.vx=rnd(-.15,.15); p.c = Math.random()<.5 ? '#ef4444' : '#f59e0b'; p.vr=rnd(-.008,.008); if (Math.random() < .45){ p.k='spark'; p.s=rnd(1,2.2); p.c='#fde68a'; p.a=rnd(.3,.8); } }
    else if (k === 'bird'){ p.s=rnd(14,22); p.x = top ? rnd(0,W) : -40; p.y=rnd(H*.06,H*.45); p.vx=rnd(.5,1.1); p.vy=0; p.a=rnd(.25,.45); p.c='#a16207'; p.vr=0; p.r=0; }
    return p;
  }
  function starPath(c, s, inner){ c.beginPath(); for (var i=0;i<10;i++){ var rr=i%2?s*(inner||.42):s; c.lineTo(Math.cos(i*Math.PI/5-Math.PI/2)*rr, Math.sin(i*Math.PI/5-Math.PI/2)*rr); } c.closePath(); }
  function draw(p){
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.globalAlpha = p.a;
    if (p.k === 'snow'){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(0,0,p.s,0,6.29); ctx.fill(); }
    else if (p.k === 'confetti'){ ctx.fillStyle=p.c; ctx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); }
    else if (p.k === 'tet' || p.k === 'phuong'){ ctx.fillStyle=p.c; for (var i=0;i<5;i++){ ctx.beginPath(); ctx.ellipse(0,-p.s*.55,p.s*.38,p.s*.55,0,0,6.29); ctx.fill(); ctx.rotate(1.2566); }
      ctx.fillStyle = p.k === 'tet' ? '#b45309' : '#fde047'; ctx.beginPath(); ctx.arc(0,0,p.s*.22,0,6.29); ctx.fill(); }
    else if (p.k === 'lixi'){ var w=p.s, h=p.s*1.4; ctx.fillStyle='#d61f26'; ctx.fillRect(-w/2,-h/2,w,h); ctx.fillStyle='#fbbf24'; ctx.fillRect(-w/2,-h/2+h*.28,w,h*.08); ctx.beginPath(); ctx.arc(0,h*.08,w*.2,0,6.29); ctx.fill(); }
    else if (p.k === 'star'){ ctx.shadowColor='#ffd84d'; ctx.shadowBlur=6+5*Math.sin(p.tw); ctx.fillStyle=p.c; starPath(ctx,p.s); ctx.fill(); }
    else if (p.k === 'petal'){ ctx.fillStyle=p.c; ctx.beginPath(); ctx.moveTo(0,-p.s); ctx.quadraticCurveTo(p.s*.6,0,0,p.s*.55); ctx.quadraticCurveTo(-p.s*.6,0,0,-p.s); ctx.fill(); }
    else if (p.k === 'plane'){ var s=p.s; ctx.fillStyle='#f8fafc'; ctx.strokeStyle='#94a3b8'; ctx.lineWidth=.8; ctx.beginPath(); ctx.moveTo(s,0); ctx.lineTo(-s*.8,-s*.45); ctx.lineTo(-s*.45,0); ctx.lineTo(-s*.8,s*.45); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s,0); ctx.lineTo(-s*.45,0); ctx.stroke(); }
    else if (p.k === 'lantern'){  // đèn ông sao
      ctx.shadowColor='#fbbf24'; ctx.shadowBlur=14; ctx.fillStyle=p.c; starPath(ctx,p.s,.5); ctx.fill(); ctx.shadowBlur=0;
      ctx.strokeStyle='#fde68a'; ctx.lineWidth=1; starPath(ctx,p.s*.55,.5); ctx.stroke();
      ctx.strokeStyle='#92400e'; ctx.beginPath(); ctx.moveTo(0,-p.s); ctx.lineTo(0,-p.s-12); ctx.stroke(); }
    else if (p.k === 'spark'){ ctx.globalAlpha=p.a*(.6+.4*Math.sin(p.sw*3)); ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(0,0,p.s,0,6.29); ctx.fill(); }
    else if (p.k === 'bird'){ var b=p.s, f=Math.sin(p.sw*4)*b*.35; ctx.strokeStyle=p.c; ctx.fillStyle=p.c; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.ellipse(0,0,b*.55,b*.14,0,0,6.29); ctx.fill();
      ctx.beginPath(); ctx.moveTo(b*.5,-b*.05); ctx.lineTo(b*1.35,b*.02); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b*.38,-b*.1); ctx.lineTo(b*.2,-b*.42); ctx.lineTo(b*.05,-b*.12); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-b*.5,0); ctx.lineTo(-b*1.1,-b*.25); ctx.moveTo(-b*.5,0); ctx.lineTo(-b*1.1,b*.12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-b*.15,0); ctx.quadraticCurveTo(b*.05,-b*.4-f,b*.25,-b*.55-f); ctx.quadraticCurveTo(b*.1,-b*.1,b*.15,0); ctx.fill(); }
    ctx.restore();
  }
  function burst(colors, cx, cy){ var c=colors[(Math.random()*colors.length)|0], pts=[], n=54;
    for (var i=0;i<n;i++){ var a=i/n*6.283, v=rnd(1.4,3.1); pts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v}); } bursts.push({pts:pts,c:c,life:1}); }
  function volley(colors){ var n = 3 + ((Math.random()*2)|0);
    for (var i=0;i<n;i++) (function(i){ setTimeout(function(){ if (cur==='newyear'||cur==='quockhanh') burst(colors, rnd(W*.12,W*.88), rnd(H*.08,H*.38)); }, i*380); })(i); }
  function drawFlag(t){
    if (!flagCv) return; var fx = flagCv.getContext('2d'), w = 42, h = 28, step = 2; fx.clearRect(0,0,50,36);
    for (var x=0;x<w;x+=step){ var off = Math.sin(x/7 - t/260) * 2.2 * (x/w); fx.fillStyle='#da251d'; fx.fillRect(x+2, 4+off, step+.4, h); }
    fx.save(); fx.translate(2+w/2, 4+h/2 + Math.sin((w/2)/7 - t/260)*1.1); fx.fillStyle='#ffcd00'; starPath(fx, 8.6); fx.fill(); fx.restore();
  }
  function drawTank(k){
    var x = k.x, y = H - 18, s = k.s;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = .92;
    ctx.fillStyle = '#3f4a26'; ctx.beginPath(); ctx.moveTo(-34,-4); ctx.lineTo(34,-4); ctx.lineTo(28,8); ctx.lineTo(-28,8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#25291a'; for (var i=-3;i<=3;i++){ ctx.save(); ctx.translate(i*8.4, 2); ctx.rotate(k.w); ctx.beginPath(); ctx.arc(0,0,3.6,0,6.29); ctx.fill(); ctx.fillStyle='#6b7445'; ctx.fillRect(-.6,-3.2,1.2,6.4); ctx.restore(); }
    ctx.fillStyle = '#56643a'; ctx.fillRect(-30,-12,58,8);
    ctx.beginPath(); ctx.ellipse(-2,-15,15,7,0,Math.PI,0); ctx.fill(); ctx.fillRect(-17,-15,30,4);
    ctx.fillStyle = '#4b5732'; ctx.fillRect(12,-18,30,3);
    ctx.fillStyle = '#2f3520'; ctx.fillRect(-8,-30,1.2,14);
    var wv = Math.sin(k.w*2.5)*1.2;
    ctx.fillStyle = '#da251d'; ctx.fillRect(-6.8,-30+wv*.2,14,4.5); ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-6.8,-25.5+wv*.2,14,4.5);
    ctx.fillStyle = '#ffcd00'; ctx.translate(0.2,-25.5+wv*.2); starPath(ctx, 3.4, .41); ctx.fill();
    ctx.restore();
  }
  // ---- Noel: bấm ông già -> xòe tay thổi ra 1 đống Jira ticket ----
  var tix = [], TIX_COL = { Bug:'#e5493a', Story:'#36b37e', Task:'#2684ff', Sub:'#4bade8' };
  function pageKeys(){
    var k = {}, out = [];
    Array.prototype.forEach.call(document.querySelectorAll('a[href*="/browse/"]'), function(a){ var m = a.href.match(/\/browse\/([A-Z][A-Z0-9]+-\d+)/); if (m) k[m[1]] = 1; });
    if (!Object.keys(k).length){ var m2 = (document.body.innerText || '').match(/\b[A-Z][A-Z0-9]{1,9}-\d{2,6}\b/g) || []; m2.slice(0, 400).forEach(function(x){ k[x] = 1; }); }
    out = Object.keys(k); return out.length ? out : ['TTL-101','TTL-202','CORE-303','REQ-404','KIS-505'];
  }
  // Chuỗi: dây rơi xuống (9s). Khi dây được 1/3 quãng đường, ông xuất hiện và leo xuống theo (8s) trong lúc dây
  // vẫn tiếp tục dài ra -> dừng đung đưa 6s -> leo lên NHANH (3.5s) -> thu dây (1s) -> nghỉ 4s -> lặp lại
  function santaCycle(box){
    if (!box) return;
    var rope = box.querySelector('.rope'), cl = box.querySelector('.climber'), ROPE_MS = 9000;
    if (reduce){ rope.style.height = 'var(--rope)'; cl.style.transform = 'translateY(calc(var(--rope) - var(--sh)))'; return; }
    function once(el, name, cb){ el.addEventListener('animationend', function h(e){ if (e.target !== el || e.animationName !== name) return; el.removeEventListener('animationend', h); if (box.isConnected) cb(); }); }
    function later(ms, cb){ setTimeout(function(){ if (box.isConnected) cb(); }, ms); }
    (function run(){
      if (!box.isConnected) return;
      cl.style.animation = 'none'; cl.style.transform = 'translateY(-220px)';
      rope.style.animation = 'htRopeDown ' + ROPE_MS/1000 + 's linear forwards';
      once(rope, 'htRopeDown', function(){ rope.style.animation = 'none'; rope.style.height = 'var(--rope)'; });
      later(ROPE_MS/3, function(){                                   // dây mới được 1/3 -> ông xuất hiện
        cl.style.animation = 'htSantaDown 8s ease-in-out forwards';
        once(cl, 'htSantaDown', function(){
          cl.style.animation = 'none'; cl.style.transform = 'translateY(calc(var(--rope) - var(--sh)))';
          later(6000, function(){                                    // đung đưa ở cuối dây
            cl.style.animation = 'htSantaUp 3.5s ease-in forwards';  // leo lên nhanh gấp ~2.5 lần
            once(cl, 'htSantaUp', function(){
              cl.style.animation = 'none'; cl.style.transform = 'translateY(-220px)';
              rope.style.animation = 'htRopeUp 1s ease-in forwards';
              once(rope, 'htRopeUp', function(){ rope.style.animation = 'none'; rope.style.height = '0'; later(4000, run); });
            });
          });
        });
      });
    })();
  }
  function santaBlow(e){
    var box = e.currentTarget.closest('.ht-santa'); if (!box || box.classList.contains('blow')) return;
    box.classList.add('blow');
    var svg = box.querySelector('svg'), r = svg.getBoundingClientRect();
    var mx = r.left + r.width*.5, my = r.top + r.height*(66/124), keys = pageKeys(), types = Object.keys(TIX_COL);
    var n = 22 + ((Math.random()*8)|0);
    for (var i=0;i<n;i++){
      var a = rnd(100, 260) * Math.PI/180, v = rnd(2.5, 7.5);   // phun sang trái / xuống, có độ "phù" lên
      tix.push({ x:mx, y:my, vx:Math.cos(a)*v, vy:Math.sin(a)*v - rnd(1.5, 3.5), r:rnd(-.6,.6), vr:rnd(-.08,.08),
                 key: keys[(Math.random()*keys.length)|0], type: types[(Math.random()*types.length)|0], life: 1, born: performance.now() + i*25 });
    }
    if (tix.length > 160) tix.splice(0, tix.length - 160);
    if (!raf && !reduce) raf = requestAnimationFrame(frame);
    setTimeout(function(){ box.classList.remove('blow'); }, 1500);
  }
  function roundRect(c, x, y, w, h, rr){ c.beginPath(); c.moveTo(x+rr,y); c.arcTo(x+w,y,x+w,y+h,rr); c.arcTo(x+w,y+h,x,y+h,rr); c.arcTo(x,y+h,x,y,rr); c.arcTo(x,y,x+w,y,rr); c.closePath(); }
  function drawTix(){
    var now = performance.now();
    for (var i=tix.length-1;i>=0;i--){
      var q = tix[i]; if (now < q.born) continue;
      q.vy += .11; q.vx *= .992; q.vy *= .992; q.x += q.vx; q.y += q.vy; q.r += q.vr; q.life -= .0045;
      if (q.life <= 0 || q.y > H + 40){ tix.splice(i,1); continue; }
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.globalAlpha = Math.min(1, q.life*2.2);
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
      ctx.font = 'bold 10px Segoe UI, Arial, sans-serif'; var tw = Math.max(54, ctx.measureText(q.key).width + 26), th = 22;
      ctx.fillStyle = '#ffffff'; roundRect(ctx, -tw/2, -th/2, tw, th, 4); ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = '#0052cc'; ctx.fillRect(-tw/2, -th/2, 4, th);                                    // sọc xanh bên trái
      ctx.fillStyle = TIX_COL[q.type]; roundRect(ctx, -tw/2 + 8, -5, 10, 10, 2); ctx.fill();          // icon loại ticket
      ctx.fillStyle = '#fff'; ctx.fillRect(-tw/2 + 11, -2, 4, 4);
      ctx.fillStyle = '#172b4d'; ctx.textBaseline = 'middle'; ctx.fillText(q.key, -tw/2 + 22, 0.5);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function frame(t){
    raf = null; if (cur === 'off' || document.hidden) return;
    ctx.clearRect(0,0,W,H);
    for (var i=0;i<parts.length;i++){ var p = parts[i];
      p.sw += .02; p.r += p.vr; if (p.tw !== undefined) p.tw += .05;
      if (p.k === 'bird' || p.k === 'plane'){ p.x += p.vx; p.y += (p.vy||0) + Math.sin(p.sw)*.25; }
      else { p.x += p.vx + Math.sin(p.sw)*.3; p.y += p.vy; }
      if (p.y > H+30 || p.y < -60 || p.x < -60 || p.x > W+60){ parts[i] = make(false); continue; }
      draw(p);
    }
    if (cur === 'newyear' || cur === 'quockhanh'){
      if (t > nextVolley){ nextVolley = t + (cur === 'newyear' ? 6500 : 9000); volley(cur === 'newyear' ? CONF : ['#ffcd00','#ef4444','#fde68a']); }
      for (var b=bursts.length-1;b>=0;b--){ var B=bursts[b]; B.life -= .011; if (B.life<=0){ bursts.splice(b,1); continue; }
        ctx.globalAlpha=Math.max(B.life,0); ctx.fillStyle=B.c;
        B.pts.forEach(function(q){ q.x+=q.vx; q.y+=q.vy; q.vy+=.025; q.vx*=.985; ctx.beginPath(); ctx.arc(q.x,q.y,1.8,0,6.29); ctx.fill(); }); }
    }
    if (tix.length) drawTix();
    if (cur === 'quockhanh') drawFlag(t);
    if (cur === 'thongnhat') tanks.forEach(function(k){ k.x += k.v; k.w += k.v/5; if (k.x > W+120) k.x = -140 - Math.random()*W*.4; drawTank(k); });
    ctx.globalAlpha = 1; raf = requestAnimationFrame(frame);
  }

  // ===================== trang trí theo theme =====================
  function pad(n){ return (n<10?'0':'') + n; }
  function countdownText(){
    var now = new Date(), target = new Date(now.getFullYear()+1, 0, 1);
    if (now.getMonth() === 0 && now.getDate() <= 5) return 'Happy New Year ' + now.getFullYear() + '! 🎉';
    var ms = target - now, d = Math.floor(ms/864e5), h = Math.floor(ms/36e5)%24, m = Math.floor(ms/6e4)%60, s = Math.floor(ms/1e3)%60;
    return 'Countdown ' + target.getFullYear() + ': còn ' + d + ' ngày ' + pad(h)+':'+pad(m)+':'+pad(s) + ' — Happy New Year!';
  }
  function bgMotif(color, op, grad){
    header.style.backgroundImage = svgUrl(drumSVG(color, op)) + ',' + grad;
    header.style.backgroundRepeat = 'no-repeat,no-repeat'; header.style.backgroundSize = 'auto 220%,100% 100%'; header.style.backgroundPosition = 'right 28% center,0 0';
  }
  function decorate(theme, year){
    deco.innerHTML = ''; hx.innerHTML = ''; icon.innerHTML = ''; flagCv = null;
    ['backgroundImage','backgroundRepeat','backgroundSize','backgroundPosition'].forEach(function(k){ header.style[k] = ''; });
    if (cdTimer){ clearInterval(cdTimer); cdTimer = null; }
    var g = '', cs = CORNER;
    if (theme === 'noel'){
      icon.textContent = '🎄'; g = 'Merry Christmas & Happy New Year!';
      hx.innerHTML = '<div class="ht-x ht-lights">' + new Array(28).join('<i></i>') + '</div>';
      deco.innerHTML = '<div class="corner" style="left:6px;bottom:0;opacity:.92">' + treeSVG(Math.round(cs*.62)) + '</div>'
        + (function(){ var sw = Math.round(cs*.44), sh = Math.round(sw*1.24), rope = Math.round(Math.min(Math.max(H*.39, 180), 327));
            return '<div class="ht-santa" style="right:3.5%;width:' + sw + 'px;--rope:' + rope + 'px;--sh:' + Math.round(sh*.62) + 'px"><div class="rope">' + ropeSVG(rope) + '</div>'
              + '<div class="climber" title="Bấm vào ông già Noel thử xem 🎁"><div class="sway"><div class="santa-pop">' + santaSVG(sw) + '</div></div></div></div>'; })();
      var cl = deco.querySelector('.ht-santa .climber'); if (cl) cl.addEventListener('click', santaBlow);
      santaCycle(deco.querySelector('.ht-santa'));
    }
    else if (theme === 'newyear'){ icon.textContent = '🎆'; g = countdownText(); cdTimer = setInterval(function(){ greet.textContent = countdownText(); }, 1000); }
    else if (theme === 'tet'){
      icon.textContent = '🧧'; g = 'Chúc Mừng Năm Mới — Xuân ' + STEM[year%10] + ' ' + BRANCH[year%12] + ' ' + year;
      hx.innerHTML = '<div class="ht-x ht-lanterns"><i class="ht-lantern"></i><i class="ht-lantern"></i><i class="ht-lantern"></i></div>';
      deco.innerHTML = '<div class="corner" style="left:-6px;bottom:-6px;opacity:.9">' + branchSVG('#facc15', false, cs) + '</div>'
                     + '<div class="corner" style="right:-6px;bottom:-6px;opacity:.9">' + branchSVG('#f9a8d4', true, cs) + '</div>';
    }
    else if (theme === 'phunu'){
      icon.innerHTML = roseSVG(18); g = 'Happy International Women\'s Day — 8/3';
      deco.innerHTML = '<div class="corner" style="right:14px;bottom:8px;opacity:.85">' + roseSVG(Math.round(cs*.32)) + roseSVG(Math.round(cs*.24)) + '</div>';
    }
    else if (theme === 'giato'){
      icon.innerHTML = drumSVG('#b07a2a', 1).replace('<svg ', '<svg width="26" height="26" ');
      g = 'Giỗ Tổ Hùng Vương — Uống nước nhớ nguồn';
      bgMotif('#b07a2a', .28, 'linear-gradient(90deg,rgba(180,120,40,.26),transparent 55%,rgba(120,80,30,.18))');
      hx.innerHTML = '<div class="ht-x ht-shine"></div>';
    }
    else if (theme === 'thongnhat'){ icon.textContent = '⭐'; g = 'Chào mừng Ngày Thống nhất 30/4 & Quốc tế Lao động 1/5'; hx.innerHTML = '<div class="ht-x ht-shine"></div><div class="ht-x ht-ribbon">' + ribbonSVG() + '</div>'; }
    else if (theme === 'trian'){ icon.innerHTML = candleSVG(); g = 'Tri ân các Anh hùng Liệt sỹ và Thương binh (27/7)'; hx.innerHTML = '<div class="ht-x" style="right:30%;top:50%;transform:translateY(-50%);opacity:.9">' + lotusSVG(54,'#e7e5e4','#fafaf9') + '</div>'; }
    else if (theme === 'quockhanh'){
      flagCv = document.createElement('canvas'); flagCv.width = 50; flagCv.height = 36; flagCv.style.width = '34px'; flagCv.style.height = '24px'; icon.appendChild(flagCv);
      g = 'Chào mừng Quốc khánh 2/9'; drawFlag(0); hx.innerHTML = '<div class="ht-x ht-shine"></div>';
    }
    else if (theme === 'trungthu'){
      icon.textContent = '🏮'; g = 'Vui Tết Trung Thu — Đoàn viên và hạnh phúc';
      deco.innerHTML = '<div class="corner ht-moon" style="right:28px;top:' + Math.round(header.getBoundingClientRect().bottom + 16) + 'px;opacity:.95">' + moonSVG(Math.round(cs*.55)) + '</div>';
    }
    else if (theme === 'nhagiao'){ icon.textContent = '📖'; g = 'Tri ân những người lái đò — 20/11'; }
    else if (theme === 'vanhoa'){
      icon.innerHTML = lotusSVG(28,'#be185d','#f9a8d4'); g = 'Chào mừng Ngày Văn hóa Việt Nam 24/11';
      bgMotif('#be185d', .16, 'linear-gradient(90deg,rgba(236,72,153,.16),transparent 55%,rgba(16,185,129,.14))');
      deco.innerHTML = '<div class="corner" style="right:18px;bottom:10px;opacity:.75">' + lotusSVG(Math.round(cs*.7),'#be185d','#fbcfe8') + '</div>';
    }
    greet.textContent = g;
  }
  function start(theme){
    cur = theme; parts = []; bursts = []; tix = []; nextVolley = 0; ctx.clearRect(0,0,W,H);
    tanks = theme === 'thongnhat' ? [0,1,2].map(function(i){ return { x:-120 - i*260, v:.55, s: W < 700 ? .8 : 1.05, w:0 }; }) : [];
    if (raf){ cancelAnimationFrame(raf); raf = null; }
    if (theme === 'off' || reduce) return;
    var n = T[theme].n; if (W < 700) n = Math.ceil(n*.5);
    for (var i=0;i<n;i++) parts.push(make(true));
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function(){ if (!document.hidden && cur !== 'off' && !raf && !reduce) raf = requestAnimationFrame(frame); });

  // ===================== nhạc nền (mặc định TẮT; bật bằng nút 🔊) =====================
  // Ưu tiên file do anh/chị tự đưa lên: <musicBase>/<theme>.mp3 (vd /music/noel.mp3).
  // Không có file -> phát giai điệu tổng hợp bằng Web Audio:
  //   noel    = Jingle Bells (J. Pierpont, 1857 — public domain)
  //   newyear = Auld Lang Syne (dân ca Scotland — public domain)
  //   tet     = giai điệu ngũ cung tự sáng tác cho portal
  var MKEY = KEY + '-music', MUSIC_BASE = C.musicBase || '/music/';
  var SONGS = {
    // [nốt, phách] — nốt dạng "E5", "R" = nghỉ; tempo bpm
    noel: { bpm: 168, wave: 'triangle', notes: [
      ['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],
      ['F5',1],['F5',1],['F5',1.5],['F5',.5],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],['E5',1],['D5',1],['D5',1],['E5',1],['D5',2],['G5',2],
      ['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],
      ['F5',1],['F5',1],['F5',1.5],['F5',.5],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],['G5',1],['G5',1],['F5',1],['D5',1],['C5',4],['R',2] ] },
    newyear: { bpm: 96, wave: 'sine', notes: [
      ['C5',1],['F5',1.5],['F5',.5],['F5',1],['A5',1],['G5',1.5],['F5',.5],['G5',1],['A5',.5],['G5',.5],['F5',1.5],['F5',.5],['A5',1],['C6',1],['D6',3],
      ['D6',1],['C6',1.5],['A5',.5],['A5',1],['F5',1],['G5',1.5],['F5',.5],['G5',1],['A5',.5],['G5',.5],['F5',1.5],['D5',.5],['D5',1],['C5',1],['F5',3],['R',2] ] },
    tet: { bpm: 132, wave: 'triangle', notes: [   // ngũ cung C–D–E–G–A, tự sáng tác
      ['G4',1],['A4',1],['C5',1],['D5',1],['E5',2],['D5',1],['C5',1],['D5',1],['E5',1],['G5',2],['E5',2],
      ['A5',1],['G5',1],['E5',1],['D5',1],['C5',2],['D5',1],['E5',1],['D5',1],['C5',1],['A4',2],['G4',2],
      ['C5',1],['C5',.5],['D5',.5],['E5',1],['G5',1],['A5',1.5],['G5',.5],['E5',1],['D5',1],['E5',1],['G5',1],['A5',1],['C6',1],['A5',2],['G5',2],
      ['E5',1],['G5',1],['A5',1],['G5',1],['E5',1],['D5',1],['C5',1],['D5',1],['E5',1.5],['D5',.5],['C5',1],['A4',1],['C5',4],['R',2] ] }
  };
  function freq(n){ var m = n.match(/^([A-G])(#?)(\d)$/); if (!m) return 0; var s = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (s + (+m[3] - 4)*12 - 9)/12); }
  var actx = null, master = null, synthTimer = null, audioEl = null, musicOn = false, musicTheme = null;
  try { musicOn = localStorage.getItem(MKEY) === 'on'; } catch(e) {}
  var mBtn = document.createElement('button'); mBtn.type = 'button'; mBtn.id = 'htMusic';
  mBtn.style.cssText = 'font-size:12px;padding:5px 9px;margin-left:6px;border-radius:6px;cursor:pointer;background:transparent;border:1px solid currentColor;color:inherit;opacity:.85;display:none';
  sel.parentNode.insertBefore(mBtn, sel.nextSibling);
  function paintBtn(){ mBtn.textContent = musicOn ? '🔊 Nhạc' : '🔇 Nhạc'; mBtn.title = musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'; }
  function stopMusic(){
    if (synthTimer){ clearTimeout(synthTimer); synthTimer = null; }
    if (master){ try { master.gain.setTargetAtTime(0, actx.currentTime, .15); } catch(e) {} master = null; }
    if (audioEl){ audioEl.pause(); audioEl = null; }
  }
  function playSynth(theme){
    var song = SONGS[theme]; if (!song) return;
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
    master = actx.createGain(); master.gain.value = .09; master.connect(actx.destination);
    var beat = 60 / song.bpm, g = master;
    (function loop(){
      if (master !== g) return;
      var t = actx.currentTime + .05;
      song.notes.forEach(function(nd){
        var f = freq(nd[0]), dur = nd[1] * beat;
        if (f){
          var o = actx.createOscillator(), e = actx.createGain(), o2 = actx.createOscillator(), e2 = actx.createGain();
          o.type = song.wave; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2;      // thêm bội âm cho tiếng chuông
          e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + .015); e.gain.exponentialRampToValueAtTime(.001, t + Math.max(dur, .25) * .95);
          e2.gain.setValueAtTime(.18, t); e2.gain.exponentialRampToValueAtTime(.001, t + .35);
          o.connect(e); e.connect(g); o2.connect(e2); e2.connect(g); o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + .4);
        }
        t += dur;
      });
      synthTimer = setTimeout(loop, (t - actx.currentTime - .1) * 1000);
    })();
  }
  function playTheme(theme){
    stopMusic(); musicTheme = theme;
    if (!musicOn || !SONGS[theme]) return;
    var url = MUSIC_BASE + theme + '.mp3';
    fetch(url, { method:'HEAD', cache:'no-store' }).then(function(r){
      var ct = (r.headers.get('content-type') || '').toLowerCase();
      if (musicTheme !== theme || !musicOn) return;
      if (r.ok && ct.indexOf('audio') === 0){ audioEl = new Audio(url); audioEl.loop = true; audioEl.volume = .35; audioEl.play().catch(function(){}); }
      else playSynth(theme);
    }).catch(function(){ if (musicTheme === theme && musicOn) playSynth(theme); });
  }
  function musicFor(theme){
    mBtn.style.display = SONGS[theme] ? '' : 'none'; paintBtn();
    if (!SONGS[theme]){ stopMusic(); musicTheme = null; return; }
    if (musicOn && musicTheme !== theme) playTheme(theme);
  }
  mBtn.addEventListener('click', function(){
    musicOn = !musicOn; try { localStorage.setItem(MKEY, musicOn ? 'on' : 'off'); } catch(e) {}
    paintBtn(); if (musicOn) playTheme(cur); else { stopMusic(); musicTheme = null; }
  });
  // trình duyệt chỉ cho phát âm thanh sau 1 lần tương tác -> nếu đã bật từ trước thì phát ở lần click đầu tiên
  document.addEventListener('pointerdown', function once(){ document.removeEventListener('pointerdown', once, true); if (musicOn && SONGS[cur] && !audioEl && !master){ musicTheme = null; playTheme(cur); } }, true);
  document.addEventListener('visibilitychange', function(){ if (actx){ if (document.hidden) actx.suspend(); else actx.resume(); } if (audioEl){ if (document.hidden) audioEl.pause(); else audioEl.play().catch(function(){}); } });

  function apply(){
    var choice = sel.value, theme, year = new Date().getFullYear(), src = autoPick();
    theme = choice === 'auto' ? (src ? src.theme : 'off') : choice;
    if (src && src.theme === theme) year = src.year;
    document.body.className = document.body.className.replace(/\bht-\S+/g, '').trim();
    if (theme !== 'off') document.body.classList.add('ht-' + theme);
    decorate(theme, year); start(theme); musicFor(theme);
  }
  var saved = 'auto'; try { saved = localStorage.getItem(KEY) || 'auto'; } catch(e) {}
  sel.value = ((T[saved] && available(saved)) || saved === 'off') ? saved : 'auto';
  sel.addEventListener('change', function(){ try { localStorage.setItem(KEY, sel.value); } catch(e) {} apply(); });

  // ===================== API cho trang =====================
  window.htData = function(all){ DATA = all; apply(); };                       // {years:{2027:{holidays:[{date,name}]}}}
  window.htPick = function(name, year, on){                                     // trang Resources: chọn / bỏ chọn kỳ lễ
    var th = themeOf(name); PICKS = PICKS.filter(function(p){ return !(p.name === name && p.year === +year); });
    if (on !== false && th !== 'off') PICKS.push({ name:name, year:+year, theme:th });
    apply();
  };
  window.htThemeOf = themeOf; window.htAutoPick = autoPick;
  if (C.holidaysUrl){
    fetch(C.holidaysUrl, { cache:'no-store' }).then(function(r){ return r.ok ? r.json() : null; })
      .then(function(d){ if (d && d.years) window.htData(d); }).catch(function(){});
  }
  apply();
})();
