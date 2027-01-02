/* 인테리어나무 — measure.js
   방·욕실 1분 셀프 실측표: 치수 입력 → 바닥 평수·벽 면적·도배 롤 수·장판 길이·타일 장수 계산,
   체크리스트·메모 브라우저 저장, 인쇄/PDF, 실측 결과 복사. 서버 없음. */
(function () {
  'use strict';

  var PYEONG = 3.305785;
  var INPUT_KEY = 'interior-namu-measure-inputs-v1';
  var CHECK_KEY = 'interior-namu-measure-check-v1';
  var MAIL = 'a01041425098@gmail.com';
  var PHONE = '1522-1506';

  function $(id) { return document.getElementById(id); }

  /* ---------------- mobile nav ---------------- */
  var header = $('siteHeader');
  var nav = $('primaryNav');
  var navToggle = $('navToggle');

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    var sr = navToggle.querySelector('.sr-only');
    if (sr) sr.textContent = open ? '메뉴 닫기' : '메뉴 열기';
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setNav(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (header && !header.contains(e.target)) setNav(false);
    });
  }

  /* ---------------- helpers ---------------- */
  function toNum(el) {
    if (!el) return NaN;
    var v = parseFloat(String(el.value).replace(',', '.').replace(/\s/g, ''));
    return isFinite(v) ? v : NaN;
  }
  function pos(v) { return isFinite(v) && v > 0 ? v : 0; }
  function count(v) { return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
  function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }

  var WALLPAPER = {
    silk: { label: '실크 벽지', spec: '폭 106cm × 길이 15.6m · 1롤 약 16.5㎡', area: 16.5 },
    wide: { label: '광폭 합지', spec: '폭 93cm × 길이 17.75m · 1롤 약 16.5㎡', area: 16.5 },
    narrow: { label: '소폭 합지', spec: '폭 53cm × 길이 12.5m · 1롤 약 6.6㎡', area: 6.6 }
  };
  var TILES = {
    '300x300': { label: '300×300mm', area: 0.09 },
    '300x600': { label: '300×600mm', area: 0.18 },
    '600x600': { label: '600×600mm', area: 0.36 },
    '400x800': { label: '400×800mm', area: 0.32 },
    '600x1200': { label: '600×1200mm', area: 0.72 }
  };

  var INPUT_IDS = ['mW', 'mL', 'mH', 'dW', 'dH', 'dN', 'wW', 'wH', 'wN', 'wpType', 'wpLoss', 'wpCeil', 'flWidth', 'tH', 'tWall', 'tFloor'];
  var DEFAULTS = {};
  INPUT_IDS.forEach(function (id) {
    var el = $(id);
    if (el) DEFAULTS[id] = (el.type === 'checkbox') ? el.checked : el.value;
  });

  /* ---------------- compute ---------------- */
  function compute() {
    var w = toNum($('mW'));
    var l = toNum($('mL'));
    var h = toNum($('mH'));
    var valid = isFinite(w) && isFinite(l) && isFinite(h) && w > 0 && l > 0 && h > 0 && w <= 100 && l <= 100 && h <= 20;

    var dw = pos(toNum($('dW'))), dh = pos(toNum($('dH'))), dn = count(toNum($('dN')));
    var ww = pos(toNum($('wW'))), wh = pos(toNum($('wH'))), wn = count(toNum($('wN')));
    var doorArea = dw * dh * dn;
    var winArea = ww * wh * wn;
    var openArea = doorArea + winArea;

    var wpKey = $('wpType') ? $('wpType').value : 'silk';
    var wp = WALLPAPER[wpKey] || WALLPAPER.silk;
    var loss = parseFloat($('wpLoss') ? $('wpLoss').value : '0.1');
    if (!isFinite(loss)) loss = 0.1;
    var withCeil = !!($('wpCeil') && $('wpCeil').checked);

    var flWidth = parseFloat($('flWidth') ? $('flWidth').value : '1.8');
    if (!isFinite(flWidth) || flWidth <= 0) flWidth = 1.8;

    var tH = toNum($('tH'));
    if (!isFinite(tH) || tH < 0) tH = 0;
    var tWallKey = $('tWall') ? $('tWall').value : '300x600';
    var tFloorKey = $('tFloor') ? $('tFloor').value : '300x300';
    var tWall = TILES[tWallKey] || TILES['300x600'];
    var tFloor = TILES[tFloorKey] || TILES['300x300'];

    var out = {
      valid: valid,
      w: w, l: l, h: h,
      dw: dw, dh: dh, dn: dn,
      ww: ww, wh: wh, wn: wn,
      doorArea: doorArea, winArea: winArea, openArea: openArea,
      wp: wp, wpKey: wpKey, loss: loss, withCeil: withCeil,
      flWidth: flWidth, tH: tH, tWallKey: tWallKey, tFloorKey: tFloorKey,
      tWall: tWall, tFloor: tFloor
    };
    if (!valid) return out;

    out.area = w * l;
    out.pyeong = out.area / PYEONG;
    out.perim = 2 * (w + l);
    out.wallGross = out.perim * h;
    out.wallNet = Math.max(0, out.wallGross - openArea);
    out.baseboard = Math.max(0, out.perim - dw * dn);

    /* 도배 */
    out.wpArea = out.wallNet + (withCeil ? out.area : 0);
    out.wpNeed = out.wpArea * (1 + loss);
    out.wpRolls = out.wpArea > 0 ? Math.ceil(out.wpNeed / wp.area) : 0;

    /* 장판: 줄 수 배치 + 재단 여유 10cm + 로스 10% */
    var rowsA = Math.ceil((w + 0.1) / flWidth) * (l + 0.1);
    var rowsB = Math.ceil((l + 0.1) / flWidth) * (w + 0.1);
    out.floorLen = Math.min(rowsA, rowsB) * 1.1;
    out.floorRows = Math.min(Math.ceil((w + 0.1) / flWidth), Math.ceil((l + 0.1) / flWidth));
    out.seam = Math.min(w, l) > flWidth;

    /* 욕실 타일: 시공 높이 기준, 문·창문은 시공 높이 안에 있는 만큼만 공제 */
    out.tileH = Math.min(tH, h);
    var doorTile = dw * Math.min(dh, out.tileH) * dn;
    var winTile = ww * Math.min(wh, out.tileH) * wn;
    out.wallTileArea = Math.max(0, out.perim * out.tileH - doorTile - winTile);
    out.wallTileCount = out.wallTileArea > 0 ? Math.ceil(out.wallTileArea * 1.1 / tWall.area) : 0;
    out.floorTileArea = out.area;
    out.floorTileCount = out.floorTileArea > 0 ? Math.ceil(out.floorTileArea * 1.1 / tFloor.area) : 0;

    return out;
  }

  /* ---------------- render ---------------- */
  function setText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }

  var DASH = '—';

  function render() {
    var r = compute();
    var inv = $('msInvalid');

    if (!r.valid) {
      setText('rArea', DASH);
      setText('rAreaPyeong', '—');
      setText('rWall', DASH);
      setText('rPerim', DASH);
      setText('rCeil', DASH);
      setText('rBase', DASH);
      setText('rWpArea', DASH);
      setText('rWpRolls', DASH);
      setText('rWpRollsSub', '');
      setText('rFloorLen', DASH);
      setText('rFloorSub', '');
      setText('rTileWallArea', DASH);
      setText('rTileWallCount', DASH);
      setText('rTileFloorArea', DASH);
      setText('rTileFloorCount', DASH);
      setText('rTileNote', '');
      var warn = $('rFloorWarn');
      if (warn) warn.hidden = true;
      if (inv) inv.hidden = false;
      return;
    }
    if (inv) inv.hidden = true;

    setText('rArea', f1(r.area));
    setText('rAreaPyeong', '약 ' + f1(r.pyeong) + '평');
    setText('rWall', f1(r.wallNet));
    setText('rPerim', f1(r.perim) + ' m');
    setText('rCeil', f1(r.area) + ' ㎡');
    setText('rBase', f1(r.baseboard) + ' m');

    setText('rWpArea', f1(r.wpArea) + ' ㎡ (약 ' + f1(r.wpArea / PYEONG) + '평)');
    setText('rWpRolls', '약 ' + r.wpRolls + '롤');
    setText('rWpRollsSub', r.wp.label + ' · ' + r.wp.spec + ' 기준 · 여유율 ' + Math.round(r.loss * 100) + '% · ' + (r.withCeil ? '천장 포함' : '천장 제외'));

    setText('rFloorLen', '약 ' + f1(r.floorLen) + ' m');
    setText('rFloorSub', '(폭 ' + r.flWidth + 'm 기준 · 줄 수 배치·재단 여유 10cm·로스 10% 포함)');
    var warn = $('rFloorWarn');
    if (warn) {
      if (r.seam) {
        warn.hidden = false;
        warn.textContent = '방의 짧은 쪽(' + f1(Math.min(r.w, r.l)) + 'm)이 롤 폭(' + r.flWidth + 'm)보다 넓어 장판 이음이 생깁니다. 더 넓은 폭(2.0m·2.4m)을 골라 보세요.';
      } else {
        warn.hidden = true;
      }
    }

    setText('rTileWallArea', f1(r.wallTileArea) + ' ㎡');
    setText('rTileWallCount', r.wallTileCount + '장');
    setText('rTileFloorArea', f1(r.floorTileArea) + ' ㎡');
    setText('rTileFloorCount', r.floorTileCount + '장');
    setText('rTileNote', '타일 시공 높이 ' + f1(r.tileH) + 'm (천장 높이 기준) · 벽 ' + r.tWall.label + ' · 바닥 ' + r.tFloor.label + ' · 여유 10% 기준(줄눈·재단·파손 별도). 창문은 타일 높이 안에 있다고 가정했습니다.');

    return r;
  }

  /* ---------------- 실측값 저장 / 복원 ---------------- */
  function saveInputs() {
    var st = {};
    INPUT_IDS.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      st[id] = (el.type === 'checkbox') ? el.checked : el.value;
    });
    try { localStorage.setItem(INPUT_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function restoreInputs() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem(INPUT_KEY) || 'null'); } catch (e) { st = null; }
    if (!st || typeof st !== 'object') return;
    INPUT_IDS.forEach(function (id) {
      var el = $(id);
      if (!el || !Object.prototype.hasOwnProperty.call(st, id)) return;
      if (el.type === 'checkbox') el.checked = !!st[id];
      else el.value = st[id];
    });
  }

  function resetInputs() {
    INPUT_IDS.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      if (el.type === 'checkbox') el.checked = !!DEFAULTS[id];
      else el.value = DEFAULTS[id];
    });
    try { localStorage.removeItem(INPUT_KEY); } catch (e) {}
    render();
    setStatus('예시 값으로 되돌렸습니다. 직접 잰 숫자로 바꿔 보세요.', false);
  }

  function setStatus(text, isError) {
    var el = $('msStatus');
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('is-error', !!isError);
  }

  /* ---------------- 결과 문구 만들기 ---------------- */
  function buildSummary() {
    var r = compute();
    if (!r.valid) return '';
    var lines = [];
    lines.push('[인테리어나무] 방·욕실 셀프 실측 메모');
    lines.push('■ 공간: 가로 ' + f2(r.w) + 'm × 세로 ' + f2(r.l) + 'm × 천장 ' + f2(r.h) + 'm');
    lines.push('■ 문·창문: 문 ' + f2(r.dw) + 'm × ' + f2(r.dh) + 'm ' + r.dn + '개 / 창문 ' + f2(r.ww) + 'm × ' + f2(r.wh) + 'm ' + r.wn + '개');
    lines.push('■ 바닥 면적: ' + f1(r.area) + '㎡ (약 ' + f1(r.pyeong) + '평)');
    lines.push('■ 벽 면적(문·창 제외): ' + f1(r.wallNet) + '㎡ / 천장 면적: ' + f1(r.area) + '㎡');
    lines.push('■ 방 둘레: ' + f1(r.perim) + 'm / 걸레받이·몰딩 참고 길이: ' + f1(r.baseboard) + 'm');
    lines.push('■ 도배: ' + f1(r.wpArea) + '㎡ → ' + r.wp.label + ' 약 ' + r.wpRolls + '롤 (' + r.wp.spec + ' · 여유율 ' + Math.round(r.loss * 100) + '% · ' + (r.withCeil ? '천장 포함' : '천장 제외') + ')');
    lines.push('■ 장판: 폭 ' + r.flWidth + 'm 기준 약 ' + f1(r.floorLen) + 'm (줄 수 배치·재단 여유 10cm·로스 10% 포함)');
    lines.push('■ 욕실 타일(시공 높이 ' + f1(r.tileH) + 'm): 벽 ' + r.tWall.label + ' 약 ' + r.wallTileCount + '장(' + f1(r.wallTileArea) + '㎡) / 바닥 ' + r.tFloor.label + ' 약 ' + r.floorTileCount + '장(' + f1(r.floorTileArea) + '㎡) · 여유 10%');
    var done = 0;
    checks.forEach(function (c) { if (c.checked) done++; });
    if (checks.length) lines.push('■ 체크리스트: ' + done + ' / ' + checks.length + ' 항목 확인');
    var memo = $('msMemo');
    if (memo && memo.value.trim()) {
      lines.push('■ 메모: ' + memo.value.trim().replace(/\r?\n/g, ' / '));
    }
    lines.push('');
    lines.push('※ 셀프 실측 참고값입니다. 정확한 시공 견적·현장 실측은 인테리어나무 상담(' + PHONE + ' / ' + MAIL + ')으로 문의해 주세요.');
    return lines.join('\n');
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  /* ---------------- 이벤트 연결: 입력 ---------------- */
  var form = $('msForm');
  if (form) {
    form.addEventListener('input', function () { render(); saveInputs(); });
    form.addEventListener('change', function () { render(); saveInputs(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  }
  var resetBtn = $('msReset');
  if (resetBtn) resetBtn.addEventListener('click', resetInputs);

  var copyBtn = $('msCopy');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = buildSummary();
      if (!text) {
        setStatus('가로·세로·천장 높이를 먼저 입력해 주세요.', true);
        return;
      }
      var done = function (ok) {
        setStatus(ok
          ? '실측 결과를 복사했습니다. 메일·문자·카카오톡에 붙여 보내 주세요.'
          : '복사가 되지 않았습니다. 화면의 값을 직접 선택해 복사해 주세요.', !ok);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
      } else {
        done(legacyCopy(text));
      }
    });
  }
  ['msPrint', 'msCheckPrint'].forEach(function (id) {
    var b = $(id);
    if (b) b.addEventListener('click', function () { window.print(); });
  });

  /* ---------------- 체크리스트 ---------------- */
  var checks = Array.prototype.slice.call(document.querySelectorAll('input[type="checkbox"][data-check]'));
  var memoEl = $('msMemo');
  var doneEl = $('msDone');
  var totalEl = $('msTotal');
  var barEl = $('msProgressBar');
  var progEl = $('msProgress');
  var checkNote = $('msCheckNote');
  var CHECK_NOTE_DEFAULT = '체크한 내용과 메모는 이 브라우저에만 저장되며 서버로 보내지 않습니다.';

  function saveChecks() {
    var st = { memo: memoEl ? memoEl.value : '' };
    checks.forEach(function (c) {
      if (c.checked) st[c.getAttribute('data-check')] = 1;
    });
    try { localStorage.setItem(CHECK_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function restoreChecks() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem(CHECK_KEY) || 'null'); } catch (e) { st = null; }
    if (!st || typeof st !== 'object') return;
    checks.forEach(function (c) {
      if (st[c.getAttribute('data-check')]) c.checked = true;
    });
    if (memoEl && typeof st.memo === 'string') memoEl.value = st.memo;
  }

  function updateProgress() {
    var done = 0;
    checks.forEach(function (c) { if (c.checked) done++; });
    var total = checks.length;
    if (doneEl) doneEl.textContent = String(done);
    if (totalEl) totalEl.textContent = String(total);
    if (barEl) barEl.style.width = (total ? (done / total) * 100 : 0) + '%';
    if (progEl) {
      progEl.setAttribute('aria-valuemax', String(total));
      progEl.setAttribute('aria-valuenow', String(done));
    }
  }

  if (checks.length) {
    checks.forEach(function (c) {
      c.addEventListener('change', function () { updateProgress(); saveChecks(); });
    });
  }
  if (memoEl) {
    memoEl.addEventListener('input', saveChecks);
  }
  var clearBtn = $('msClear');
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      var any = checks.some(function (c) { return c.checked; }) || (memoEl && memoEl.value.trim());
      if (!any) {
        if (checkNote) checkNote.textContent = '지울 체크나 메모가 없습니다.';
        return;
      }
      if (!window.confirm('체크한 항목과 메모를 모두 지울까요?')) return;
      checks.forEach(function (c) { c.checked = false; });
      if (memoEl) memoEl.value = '';
      try { localStorage.removeItem(CHECK_KEY); } catch (e) {}
      updateProgress();
      if (checkNote) checkNote.textContent = '체크와 메모를 초기화했습니다.';
    });
  }

  /* ---------------- 시작 ---------------- */
  restoreInputs();
  restoreChecks();
  updateProgress();
  render();
  if (memoEl) memoEl.addEventListener('focus', function () {
    if (checkNote) checkNote.textContent = CHECK_NOTE_DEFAULT;
  });

  window.interiorNamuMeasure = {
    compute: compute,
    buildSummary: buildSummary,
    render: render
  };
})();
