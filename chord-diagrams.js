(function () {
  'use strict';
  var sheet = document.getElementById('sheet');
  if (!sheet) return;
  var style = document.createElement('style');
  style.textContent = '.note .tag{display:none}.note:before{content:"♪";color:var(--accent);font-size:1.35em;font-weight:bold;margin-inline-end:.55em}.cadence-masonry{display:block;columns:2 260px;column-gap:16px}.cadence-masonry>.feature{display:inline-block;width:100%;break-inside:avoid;margin:0 0 16px}.cadence-masonry h3 .cadence-detail{display:block;font-size:.9em;line-height:1.7}.chord-trigger{cursor:pointer;color:var(--accent);border-bottom:1px dotted currentColor;direction:ltr;unicode-bidi:isolate;display:inline-block}.chord-trigger:focus-visible{outline:2px solid var(--accent);outline-offset:3px}.chord-dialog{border:1px solid var(--rule);border-radius:14px;padding:22px;background:var(--card);color:var(--ink);max-width:min(94vw,600px);max-height:90vh;overflow:auto;margin:auto;font-family:var(--f-body)}.chord-dialog::backdrop{background:rgba(0,0,0,.5)}.chord-dialog h2{font-size:1.15rem}.chord-dialog button{float:left;font:inherit;padding:2px 12px;border:1px solid var(--rule);border-radius:8px;background:var(--well);cursor:pointer}.chord-dialog svg{display:block;max-width:100%;height:auto;margin:12px auto}.chord-dialog pre{direction:ltr;text-align:left;line-height:1.5;background:var(--well);padding:12px;border-radius:8px;overflow:auto}.chord-dialog p{font-size:.85rem}.slash-formula{direction:ltr;unicode-bidi:isolate;text-align:center}';
  style.textContent += '.cadence-masonry{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));columns:auto}.cadence-column>.feature{display:block;margin:0 0 16px}@media(max-width:580px){.cadence-masonry{grid-template-columns:1fr}.cadence-column>.feature{margin-bottom:16px}}';
  style.textContent += '.note>p:first-child{display:inline}.chord-trigger{color:inherit;border:0;text-decoration:inherit}.chord-dialog{width:min(94vw,820px);max-width:820px;padding:30px clamp(20px,5vw,48px)}.chord-dialog h2{text-align:center;font-size:1.55rem;margin-bottom:20px}.chord-dialog svg{width:100%;margin:14px auto 24px}.chord-dialog .guitar-tab{max-width:600px;background:#f6f1e8;border:1px solid var(--rule);border-radius:12px}.chord-dialog p{font-size:.9rem}.lesson-progressions>h3{margin:2.6rem 0 1rem;padding:.6rem 0;border-block:1px solid var(--rule-2);color:var(--accent);font-family:var(--f-disp);font-size:1.12rem;direction:rtl;unicode-bidi:isolate}';
  style.textContent += '.inversion-cards{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}.inversion-cards>.feature:last-child{grid-column:1 / -1}.sequence-line{display:block;direction:ltr;unicode-bidi:isolate;text-align:left;white-space:nowrap;overflow-x:auto;max-width:100%;margin:.65rem 0;padding:.25rem 0}.sequence-line .chord-trigger{white-space:nowrap}@media(max-width:580px){.inversion-cards{grid-template-columns:1fr}.inversion-cards>.feature:last-child{grid-column:auto}}';
  style.textContent += '.inversion-compact{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start}.inversion-compact>.feature{flex:0 1 auto;max-width:100%}.inversion-compact .example{line-height:1.6}.inversion-compact .example strong{display:inline;margin:0;padding:0}.inversion-overview{width:fit-content;max-width:100%;margin-inline:auto;text-align:center;white-space:nowrap;overflow-x:auto}.root-note-order{display:block;direction:ltr;unicode-bidi:isolate;text-align:right;white-space:nowrap}';
  document.head.appendChild(style);

  sheet.querySelectorAll('.chord-trigger').forEach(function (trigger) { trigger.replaceWith(document.createTextNode(trigger.textContent)); });
  sheet.normalize();
  sheet.querySelectorAll('.note').forEach(function (note) {
    var first = note.querySelector('p strong:first-child');
    if (first && /^\s*نکته(?:‌ی|ٔ|ی)?\s*(?:برای\s*DAW)?\s*[:：]\s*$/i.test(first.textContent)) first.remove();
  });
  if (/lesson-08\.html$/i.test(location.pathname)) {
    var lead = sheet.querySelector('.doc-lead');
    if (lead && lead.textContent.indexOf('Chord Progression') === -1) lead.textContent = lead.textContent.replace('پیشرفت آکوردی', 'پیشرفت آکوردی (Chord Progression)');
    var progressions = sheet.querySelector('#s4'); if (progressions) progressions.classList.add('lesson-progressions');
    sheet.querySelectorAll('#s7 bdi').forEach(function (part) {
      if (/^F[#♯]$/.test(part.textContent) && part.nextSibling && part.nextSibling.nodeType === Node.TEXT_NODE && /^m\b/.test(part.nextSibling.nodeValue)) {
        part.textContent += 'm'; part.nextSibling.nodeValue = part.nextSibling.nodeValue.slice(1);
      }
    });
    sheet.querySelectorAll('#s7 li').forEach(function (item) {
      if (item.textContent.indexOf('پیشرفت آکوردی آن را استخراج کنید') !== -1 && !item.querySelector('.sequence-line')) {
        item.innerHTML = 'پیشرفت آکوردی آن را استخراج کنید (راهنمایی: یک پیشرفت مینور حماسی/دیسکو است): <span class="sequence-line">Bm → D → F♯m → E</span>';
      }
    });
    sheet.querySelectorAll('#s6 .qa p').forEach(function (paragraph) {
      var textNodes = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT), textNode, matches = [];
      while ((textNode = textNodes.nextNode())) if (textNode.nodeValue.indexOf('R&B') !== -1) matches.push(textNode);
      matches.forEach(function (item) {
        var pieces = item.nodeValue.split('R&B'), fragment = document.createDocumentFragment();
        pieces.forEach(function (piece, index) { if (index) { var label = document.createElement('bdi'); label.dir = 'ltr'; label.textContent = 'R&B'; fragment.appendChild(label); } fragment.appendChild(document.createTextNode(piece)); });
        item.replaceWith(fragment);
      });
    });
    var group = sheet.querySelector('#s3 .features');
    if (group) {
      group.classList.add('cadence-masonry');
      group.querySelectorAll('h3').forEach(function (heading) {
        var text = heading.textContent, split = text.indexOf(':');
        if (split < 0 || heading.querySelector('.cadence-detail')) return;
        heading.textContent = text.slice(0, split);
        var detail = document.createElement('span'); detail.className = 'cadence-detail'; detail.textContent = text.slice(split + 1).trim(); heading.appendChild(detail);
      });
      if (!group.querySelector('.cadence-column')) {
        var cards = Array.from(group.children), firstColumn = document.createElement('div'), secondColumn = document.createElement('div');
        firstColumn.className = secondColumn.className = 'cadence-column';
        cards.forEach(function (card, index) { (index % 2 ? secondColumn : firstColumn).appendChild(card); });
        group.appendChild(firstColumn); group.appendChild(secondColumn);
      }
    }
    sheet.querySelectorAll('#s3 .prose p').forEach(function (paragraph) {
      if (paragraph.textContent.indexOf('هر نمونهٔ کادانس در دو ماژور') === 0) paragraph.remove();
      else if (paragraph.textContent.indexOf('نمونه‌های پیشرفته‌تر از آکوردهای هفتم و نهم و معکوس‌ها استفاده می‌کنند.') === 0) paragraph.textContent = 'نمونه‌های پیشرفته‌تر از آکوردهای هفتم و نهم و معکوس‌ها استفاده می‌کنند.';
    });
  }
  if (/lesson-09\.html$/i.test(location.pathname)) {
    sheet.querySelectorAll('#s4 .features').forEach(function (group) {
      if (group.children.length === 3 && /حالت پایدار/.test(group.children[0].textContent) && /معکوس دوم/.test(group.children[2].textContent)) group.classList.add('inversion-cards');
      if (group.children.length === 2 && /حالت پایدار/.test(group.children[0].textContent) && /باس جابه‌جا/.test(group.children[1].textContent)) group.classList.add('inversion-compact');
    });
    var inversionOverview = sheet.querySelector('#s4 .seq');
    if (inversionOverview) { inversionOverview.classList.remove('sequence-line'); inversionOverview.classList.add('inversion-overview'); }
    sheet.querySelectorAll('#s4 .example .sequence-line').forEach(function (element) { element.classList.remove('sequence-line'); });
    var rootStructure = sheet.querySelector('#s4 .inversion-cards > .feature:first-child li:first-child');
    if (rootStructure && !rootStructure.querySelector('.root-note-order')) {
      Array.from(rootStructure.childNodes).forEach(function (child) {
        if (child.nodeType !== Node.TEXT_NODE) return;
        var match = /\s*(\(C\s*[-–]\s*E\s*[-–]\s*G\))([.،]?)/.exec(child.nodeValue);
        if (!match) return;
        var fragment = document.createDocumentFragment(), order = document.createElement('span');
        fragment.appendChild(document.createTextNode(child.nodeValue.slice(0, match.index)));
        order.className = 'root-note-order'; order.textContent = match[1] + match[2]; fragment.appendChild(order);
        fragment.appendChild(document.createTextNode(child.nodeValue.slice(match.index + match[0].length))); child.replaceWith(fragment);
      });
    }
    var voiceSteps = sheet.querySelector('#s6 ol');
    if (voiceSteps) {
      voiceSteps.innerHTML = '<li><strong>حرکت پله‌ای (Stepwise Motion):</strong> هر صدا را در صورت امکان به نت مجاور آکورد بعدی ببرید؛ برای نمونه، در حرکت از C به F، نت E به F و نت G به A می‌رود.</li><li><strong>حفظ نت مشترک (Common-Tone Retention):</strong> نتی را که در هر دو آکورد حضور دارد، در همان صدا نگه دارید؛ برای نمونه، نت C در آکوردهای C و F مشترک است.</li><li><strong>حرکت مخالف (Contrary Motion):</strong> در صورت مناسب بودن بافت، صداها را در جهت مخالف یکدیگر حرکت دهید؛ برای نمونه، هنگام حرکت پله‌ای باس به بالا، صداهای بالاتر می‌توانند پایین بروند.</li>';
      if (!sheet.querySelector('#s6 .voice-guidance')) voiceSteps.insertAdjacentHTML('beforebegin', '<p class="voice-guidance">این‌ها سه اصل کاربردی‌اند، نه سه مرحلهٔ اجباری؛ انتخاب آن‌ها به آکوردها، سبک و ملودی بستگی دارد.</p>');
    }
    sheet.querySelectorAll('#s7 .piece li').forEach(function (item) {
      var label = item.querySelector('strong:first-child');
      if (label && /^تحلیل\s*[:：]\s*$/.test(label.textContent)) label.remove();
      if (/^\s*(?:[A-G](?:m|[#♯b♭])?)(?:\s|\/|→|\()/.test(item.textContent) && item.textContent.indexOf('→') !== -1) {
        item.classList.add('sequence-line'); item.dir = 'ltr';
        Array.from(item.childNodes).forEach(function (child) { if (child.nodeType === Node.TEXT_NODE) child.nodeValue = child.nodeValue.replace(' (Second Inversion)', ' (G in bass)'); });
      }
    });
    sheet.querySelectorAll('#s9 li').forEach(function (item) {
      var sequence = item.querySelector('strong');
      if (sequence && /^(?:Am\s*→\s*F\s*→\s*C\s*→\s*G|C\s*→\s*B\s*→\s*A\s*→\s*G)$/.test(sequence.textContent.trim())) {
        sequence.classList.add('sequence-line'); sequence.dir = 'ltr';
        if (/^C\s*→\s*B\s*→\s*A\s*→\s*G$/.test(sequence.textContent.trim()) && sequence.nextSibling && sequence.nextSibling.nodeType === Node.TEXT_NODE) sequence.nextSibling.nodeValue = sequence.nextSibling.nodeValue.replace(/^\s*\./, '');
      }
    });
    sheet.querySelectorAll('#s5 .prose p').forEach(function (paragraph) {
      if (paragraph.textContent.indexOf('[نام آکورد]') !== -1) { paragraph.classList.add('slash-formula'); paragraph.innerHTML = '<strong dir="rtl">[نام آکورد]</strong> / <strong dir="rtl">[نت باس]</strong>'; }
    });
    sheet.querySelectorAll('#s6 .note').forEach(function (note) {
      if (/قاعده\s*(?:Voice Leading|ویس)/i.test(note.textContent) && note.textContent.trim().length < 40) note.querySelector('p').textContent = 'برای هدایت صدای روان، نت‌های مشترک را نگه دارید و سایر صداها را تا جای ممکن با حرکت کوتاه به آکورد بعدی ببرید.';
    });
    var walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
    var node; while ((node = walker.nextNode())) node.nodeValue = node.nodeValue.replace(/بیس/g, 'باس');
  }
  if (/lesson-0[89]\.html$/i.test(location.pathname)) {
    sheet.querySelectorAll('.midi-card p[dir="ltr"],.seq,strong').forEach(function (element) {
      var text = element.textContent.trim();
      if (element.matches('.seq') || element.closest('.example')) return;
      if (/^(?:[A-G](?:[#♯♭b]?(?:maj|min|m|dim|aug)?\d?(?:\/[A-G][#♯♭b]?)?)|[ivIV]+)(?:\s*(?:→|[-–])\s*(?:[A-G](?:[#♯♭b]?(?:maj|min|m|dim|aug)?\d?(?:\/[A-G][#♯♭b]?)?)|[ivIV]+)){2,}$/.test(text)) {
        element.classList.add('sequence-line'); element.dir = 'ltr';
      }
    });
  }

  var pcs = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  function pitch(name) { var n = pcs[name[0].toUpperCase()]; for (var i = 1; i < name.length; i++) n += name[i] === '#' || name[i] === '♯' ? 1 : -1; return (n + 24) % 12; }
  function parse(symbol) {
    var match = /^([A-G](?:#|b|♯|♭)?)(mM|maj|min|m|dim|aug|sus2|sus4)?(6|7|9|11|13)?([♭b]5)?(?:\/([A-G](?:#|b|♯|♭)?))?$/.exec(symbol);
    if (!match) return null;
    var root = pitch(match[1]), quality = match[2] || '', extension = match[3], intervals;
    if (quality === 'dim') intervals = [0,3,6];
    else if (quality === 'aug') intervals = [0,4,8];
    else if (quality === 'sus2') intervals = [0,2,7];
    else if (quality === 'sus4') intervals = [0,5,7];
    else intervals = [0,quality === 'm' || quality === 'min' || quality === 'mM' ? 3 : 4,match[4] ? 6 : 7];
    if (extension === '6') intervals.push(9);
    else if (extension) { intervals.push(quality === 'maj' || quality === 'mM' ? 11 : quality === 'dim' ? 9 : 10); if (+extension >= 9) intervals.push(2); if (+extension >= 11) intervals.push(5); if (+extension >= 13) intervals.push(9); }
    var notes = intervals.map(function (interval) { return (root + interval) % 12; });
    return {root:root,bass:match[5] ? pitch(match[5]) : root,notes:notes};
  }
  function guitar(chord) {
    var strings = [40,45,50,55,59,64], best = null, bestScore = Infinity;
    function search(index, frets, lowest, high, low, mask) {
      if (index === 6) {
        if (lowest === null || lowest % 12 !== chord.bass) return;
        var complete = chord.notes.every(function (note) { return mask & (1 << note); });
        if (!complete) return;
        var baseFret = low === 99 ? 0 : low;
        var score = frets.filter(function (f) { return f < 0; }).length * 4 + (high - baseFret) * 2 + baseFret;
        if (score < bestScore) { bestScore = score; best = frets.slice(); }
        return;
      }
      search(index + 1, frets.concat(-1), lowest, high, low, mask);
      for (var fret = 0; fret <= 12; fret++) {
        var midi = strings[index] + fret, pc = midi % 12;
        if (chord.notes.indexOf(pc) < 0 && !(lowest === null && pc === chord.bass)) continue;
        var nextLow = fret ? Math.min(low, fret) : low, nextHigh = Math.max(high, fret);
        if (nextLow !== 99 && nextHigh - nextLow > 4) continue;
        if (lowest !== null && midi < lowest) continue;
        if (lowest === null && pc !== chord.bass) continue;
        search(index + 1, frets.concat(fret), lowest === null ? midi : lowest, nextHigh, nextLow, mask | (1 << pc));
      }
    }
    search(0, [], null, 0, 99, 0);
    return best;
  }
  function piano(chord) {
    var bass = 48 + chord.bass, values = [bass], pitchSet = chord.notes.filter(function (pc) { return pc !== chord.bass; });
    pitchSet.forEach(function (pc) { var value = 48 + pc; while (value <= bass) value += 12; values.push(value); });
    values.sort(function (a,b) { return a-b; });
    var start = 48, end = 84, whites = [], blacks = [], x = 0, names = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
    for (var midi = start; midi < end; midi++) {
      var pc = midi % 12, active = values.indexOf(midi) >= 0;
      if ([1,3,6,8,10].indexOf(pc) < 0) { whites.push('<rect x="'+x+'" y="0" width="25" height="100" fill="'+(active?'#edc0b3':'#fff')+'" stroke="#555"/><text x="'+(x+12.5)+'" y="92" text-anchor="middle" font-size="9">'+(active?names[pc]:'')+'</text>'); x += 25; }
      else blacks.push('<rect x="'+(x-8)+'" y="0" width="16" height="62" fill="'+(active?'#b23a26':'#222')+'"/><text x="'+x+'" y="53" text-anchor="middle" fill="white" font-size="8">'+(active?names[pc]:'')+'</text>');
    }
    return '<svg viewBox="0 0 '+x+' 102" role="img" aria-label="دیاگرام پیانو، نت باس در سمت چپ">'+whites.join('')+blacks.join('')+'</svg>';
  }
  function tablature(fingering) {
    var names = ['e','B','G','D','A','E'], rows = names.map(function (name, index) {
      var y = 27 + index * 29, fret = fingering[5-index], label = fret < 0 ? '×' : String(fret);
      return '<text x="20" y="'+(y+5)+'" text-anchor="middle" font-size="15" fill="#544c40">'+name+'</text><line x1="45" x2="555" y1="'+y+'" y2="'+y+'" stroke="#a89e8d" stroke-width="1.5"/><rect x="275" y="'+(y-11)+'" width="48" height="22" rx="10" fill="'+(fret < 0 ? '#e9e3d8' : '#b23a26')+'"/><text x="299" y="'+(y+5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="'+(fret < 0 ? '#70685e' : '#fff')+'">'+label+'</text>';
    });
    return '<svg class="guitar-tab" viewBox="0 0 580 200" role="img" aria-label="تبلچر گیتار، از سیم زیر به سیم بم">'+rows.join('')+'</svg>';
  }
  var dialog = document.createElement('dialog'); dialog.className = 'chord-dialog'; dialog.setAttribute('aria-label','دیاگرام آکورد'); document.body.appendChild(dialog);
  dialog.addEventListener('click', function (event) { var bounds = dialog.getBoundingClientRect(); if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close(); });
  function openChord(symbol) {
    var chord = parse(symbol); if (!chord) return;
    var fingering = guitar(chord);
    dialog.innerHTML = '<button type="button" aria-label="بستن">بستن</button><h2 dir="ltr"></h2><p>پیانو؛ نت باس پایین‌ترین نت است.</p>'+piano(chord)+'<p>تبلچر گیتار؛ کوک استاندارد، × یعنی سیم نواخته نمی‌شود.</p>'+(fingering?tablature(fingering):'<p>برای این آکورد، چیدمان کامل و قابل‌اجرایی در محدودهٔ نمایش پیدا نشد.</p>');
    dialog.querySelector('button').addEventListener('click', function () { dialog.close(); });
    dialog.querySelector('h2').textContent = symbol; dialog.showModal();
  }
  if (/lesson-10\.html$/i.test(location.pathname)) {
    var persianNotes = {'دو':'C','ر':'D','می':'E','فا':'F','سل':'G','لا':'A','سی':'B'};
    var persianPattern = /(^|[^آ-ی‌])(دو|ر|می|فا|سل|لا|سی)(?:\s+(دیز|بمل))?\s+(ماژور(?:\s+هفتم)?|مینور(?:\s+هفتم)?|هفتم|هفت|نیمه‌کاسته(?:\s+هفتم)?|کاسته(?:\s+هفتم)?)(?![آ-ی‌])/g;
    var persianWalker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT), persianNodes = [], persianNode;
    while ((persianNode = persianWalker.nextNode())) persianNodes.push(persianNode);
    persianNodes.forEach(function (node) {
      var parent = node.parentElement, text = node.nodeValue;
      if (!parent || parent.closest('nav,script,style,.chord-trigger') || !parent.closest('p,li,td,h3,.example,.seq')) return;
      var matches = Array.from(text.matchAll(persianPattern));
      if (!matches.length) return;
      var fragment = document.createDocumentFragment(), cursor = 0;
      matches.forEach(function (match) {
        var start = match.index + match[1].length, label = match[0].slice(match[1].length), quality = match[4];
        var suffix = quality.indexOf('ماژور') === 0 ? (quality.indexOf('هفتم') >= 0 ? 'maj7' : '') : quality.indexOf('مینور') === 0 ? (quality.indexOf('هفتم') >= 0 ? 'm7' : 'm') : quality.indexOf('نیمه‌کاسته') === 0 ? 'm7♭5' : quality.indexOf('کاسته') === 0 ? (quality.indexOf('هفتم') >= 0 ? 'dim7' : 'dim') : '7';
        var symbol = persianNotes[match[2]] + (match[3] === 'دیز' ? '#' : match[3] === 'بمل' ? '♭' : '') + suffix;
        fragment.appendChild(document.createTextNode(text.slice(cursor,start)));
        var trigger = document.createElement('span'); trigger.className = 'chord-trigger'; trigger.dir = 'rtl'; trigger.setAttribute('role','button'); trigger.setAttribute('tabindex','0'); trigger.setAttribute('aria-label','نمایش دیاگرام آکورد ' + label); trigger.dataset.chord = symbol; trigger.textContent = label; fragment.appendChild(trigger);
        cursor = start + label.length;
      });
      fragment.appendChild(document.createTextNode(text.slice(cursor))); node.replaceWith(fragment);
    });
  }
  var symbolPattern = /\b[A-G](?:#|b|♯|♭)?(?:mM|maj|min|m|dim|aug|sus2|sus4)?(?:6|7|9|11|13)?(?:[♭b]5)?(?:\/[A-G](?:#|b|♯|♭)?)?/g;
  var textWalker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT), nodes = [], textNode;
  while ((textNode = textWalker.nextNode())) nodes.push(textNode);
  nodes.forEach(function (textNode) {
    var parent = textNode.parentElement, text = textNode.nodeValue;
    if (!parent || parent.closest('.chord-trigger,script,style,nav,.note .tag' + (/lesson-10\.html$/i.test(location.pathname) ? '' : ',.qa')) || !/[A-G]/.test(text)) return;
    if (/lesson-10\.html$/i.test(location.pathname) && parent.closest('.example') && /^\s*[A-G](?:[#♯♭b])?(?:\s*[-–]\s*[A-G](?:[#♯♭b])?){2,}\s*$/.test(text)) return;
    var context = parent.closest('p,li,td,.seq,.example,h3'); if (!context) return;
    var whole = context.textContent, progression = /[→]/.test(whole) && (/(?:آکورد|inversion|root|[A-G](?:m|maj|\/)\b)/i.test(whole) || !!context.closest('.midi-card'));
    var chordContext = /آکورد|chord/i.test(whole) && !/نت|گام|scale/i.test(whole);
    var matches = Array.from(text.matchAll(symbolPattern)).filter(function (match) {
      var symbol = match[0], after = text.slice(match.index + symbol.length), before = text.slice(0,match.index);
      if (!parse(symbol) || /^[A-Za-z0-9]/.test(after) || /[A-Za-z0-9]/.test(before.slice(-1))) return false;
      if (/lesson-10\.html$/i.test(location.pathname) && (/از\s*$/.test(before) && /^\s*در آکورد/.test(after) || whole.indexOf('از ' + symbol + ' در آکورد') !== -1)) return false;
      if (symbol === 'F' && parent.closest('#s6') && /به\s*$/.test(before) && /^\s*\(\s*F\s*[-–]\s*A\s*[-–]\s*C\s*\)/.test(after) && /آکورد\s+C/.test(whole)) return true;
      if (parent.closest('#s6') && (symbol === 'C' || symbol === 'F') && (/در حرکت از\s*$/.test(before) && /^\s*به\s*F/.test(after) || /در حرکت از\s*C\s*به\s*$/.test(before) || /آکوردهای\s*$/.test(before) && /^\s*و\s*F/.test(after) || /آکوردهای\s*C\s*و\s*$/.test(before))) return true;
      if (/حالت\s*$/.test(before) && /^\s*[:：]/.test(after)) return false;
      if (/&/.test(before.slice(-1)) || /^&/.test(after)) return false;
      if (/^\s*(?:major|minor|ماژور|مینور)/i.test(after) && /گام|scale/i.test(before.slice(-24))) return false;
      if (/^\s*[-–]\s*[A-G]\s*[-–]\s*[A-G]/.test(after) && !/→/.test(whole) && !/پیشرفت آکوردی آن را استخراج/.test(whole)) return false;
      if (/گام|scale/i.test(before.slice(-25)) && !/آکورد\s*$/.test(before)) return false;
      if (/lesson-10\.html$/i.test(location.pathname)) {
        if (/(?:maj|min|mM|dim|aug|sus|m|[679])/.test(symbol)) return true;
        if (/آکورد(?:های)?\s*$/.test(before) || /→/.test(whole) || /^\s*[A-G](?:#|b|♯|♭)?\s*$/.test(whole) && context.matches('td')) return true;
      }
      return progression || chordContext || /آکورد\s*$/.test(before) || /\//.test(symbol) || (/(?:maj|dim|aug|sus|m|[679])/.test(symbol) && /آکورد|chord|→/i.test(whole));
    });
    if (!matches.length) return;
    var fragment = document.createDocumentFragment(), cursor = 0;
    matches.forEach(function (match) { fragment.appendChild(document.createTextNode(text.slice(cursor,match.index))); var span = document.createElement('span'); span.className='chord-trigger'; span.setAttribute('role','button'); span.setAttribute('tabindex','0'); span.setAttribute('aria-label','نمایش دیاگرام آکورد '+match[0]); span.dataset.chord=match[0]; span.textContent=match[0]; fragment.appendChild(span); cursor=match.index+match[0].length; });
    fragment.appendChild(document.createTextNode(text.slice(cursor))); textNode.replaceWith(fragment);
  });
  sheet.addEventListener('click', function (event) { var target=event.target.closest('.chord-trigger'); if (!target || document.body.classList.contains('editing')) return; event.preventDefault(); event.stopPropagation(); openChord(target.dataset.chord); });
  sheet.addEventListener('keydown', function (event) { var target=event.target.closest('.chord-trigger'); if (target && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); event.stopPropagation(); openChord(target.dataset.chord); } });
  function downloadCard(card) { var link = document.createElement('a'); link.href = card.dataset.midi; link.download = ''; document.body.appendChild(link); link.click(); link.remove(); }
  sheet.addEventListener('click', function (event) { var card = event.target.closest('.midi-download-card'); if (card && !document.body.classList.contains('editing')) downloadCard(card); });
  sheet.addEventListener('keydown', function (event) { var card = event.target.closest('.midi-download-card'); if (card && event.target === card && (event.key === 'Enter' || event.key === ' ') && !document.body.classList.contains('editing')) { event.preventDefault(); downloadCard(card); } });
})();
