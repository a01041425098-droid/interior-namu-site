/* 인테리어나무 — bath.js
   모바일 메뉴, 용품 분류 거르기, 3종 견적 문의서(메일·복사) — 서버 없음
   body[data-room="kitchen"] 이면 주방 문구로 동작합니다(기본값 욕실). */
(function () {
  'use strict';

  var MAIL = 'a01041425098@gmail.com';
  var IS_KITCHEN = !!(document.body && document.body.getAttribute('data-room') === 'kitchen');
  var ROOM_NAME = IS_KITCHEN ? '주방' : '욕실';
  var PHOTO_GUIDE = IS_KITCHEN
    ? '- 주방 전체 · 상판·수전 · 후드·수납장 사진을 이 메일에 첨부해 주세요.'
    : '- 정면·측면·수전·배수구 사진을 이 메일에 첨부해 주세요.';

  /* ---------------- mobile nav ---------------- */
  var header = document.getElementById('siteHeader');
  var nav = document.getElementById('primaryNav');
  var navToggle = document.getElementById('navToggle');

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

  /* ---------------- 욕실 용품 분류 거르기 ---------------- */
  var filterBtns = document.querySelectorAll('.b-catnav button[data-filter]');
  var blocks = document.querySelectorAll('.b-catblock');
  var countEl = document.getElementById('bCount');

  function applyFilter(cat) {
    var shown = 0;
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      var on = (cat === 'all' || b.getAttribute('data-block') === cat);
      if (on) b.removeAttribute('hidden');
      else b.setAttribute('hidden', '');
      if (on) shown += b.querySelectorAll('.b-card').length;
    }
    for (var j = 0; j < filterBtns.length; j++) {
      var isOn = filterBtns[j].getAttribute('data-filter') === cat;
      filterBtns[j].classList.toggle('is-on', isOn);
      filterBtns[j].setAttribute('aria-pressed', isOn ? 'true' : 'false');
    }
    if (countEl) countEl.textContent = String(shown);
  }

  if (filterBtns.length && blocks.length) {
    for (var k = 0; k < filterBtns.length; k++) {
      filterBtns[k].addEventListener('click', function () {
        applyFilter(this.getAttribute('data-filter'));
      });
    }
  }

  /* ---------------- 3종 견적 문의서 ---------------- */
  var form = document.getElementById('estimateForm');
  if (!form) return;

  var eName = document.getElementById('eName');
  var ePhone = document.getElementById('ePhone');
  var eArea = document.getElementById('eArea');
  var eSpace = document.getElementById('eSpace');
  var eType = document.getElementById('eType');
  var ePhoto = document.getElementById('ePhoto');
  var eMsg = document.getElementById('eMsg');
  var ePreview = document.getElementById('ePreview');
  var eStatus = document.getElementById('eStatus');
  var btnCopy = document.getElementById('eCopy');

  function val(el) { return el ? String(el.value || '').trim() : ''; }

  function buildMessage() {
    var lines = ['[인테리어나무] ' + ROOM_NAME + ' 3종 견적 요청'];
    var name = val(eName);
    var phone = val(ePhone);
    var area = val(eArea);
    var space = val(eSpace);
    var type = val(eType);
    var photo = val(ePhoto);
    var msg = val(eMsg);
    if (name) lines.push('성함: ' + name);
    if (phone) lines.push('연락처: ' + phone);
    if (area) lines.push('지역: ' + area);
    if (space) lines.push('공간: ' + space);
    if (type) lines.push('관심 타입: ' + type);
    if (photo) lines.push('사진 준비: ' + photo);
    lines.push('');
    lines.push('사진 촬영 안내');
    lines.push(PHOTO_GUIDE);
    lines.push('- 사진은 이 메일에 첨부가 어려우면 전화(1522-1506)로 연락 주시면 받는 방법을 안내드립니다.');
    if (msg) {
      lines.push('');
      lines.push('문의 내용:');
      lines.push(msg);
    }
    return lines.join('\n');
  }

  function buildSubject() {
    var name = val(eName);
    return '[인테리어나무] ' + ROOM_NAME + ' 3종 견적 요청' + (name ? ' - ' + name : '');
  }

  function buildMailto() {
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(buildSubject()) + '&body=' + encodeURIComponent(buildMessage());
  }

  function setStatus(text, isError) {
    if (!eStatus) return;
    eStatus.textContent = text;
    eStatus.classList.toggle('is-error', !!isError);
  }

  function updatePreview() {
    if (!ePreview) return;
    var hasAny = val(eName) || val(ePhone) || val(eArea) || val(eMsg);
    ePreview.value = hasAny ? buildMessage() : '';
  }

  function markInvalid(el, bad) {
    if (!el) return;
    if (bad) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
  }

  function validate() {
    var nameBad = !val(eName);
    var phoneBad = val(ePhone).replace(/[^0-9]/g, '').length < 8;
    var msgBad = !val(eMsg) && !val(ePhoto);
    markInvalid(eName, nameBad);
    markInvalid(ePhone, phoneBad);
    markInvalid(eMsg, msgBad);
    var firstBad = nameBad ? eName : (phoneBad ? ePhone : (msgBad ? eMsg : null));
    if (firstBad) {
      setStatus('성함, 연락처와 함께 문의 내용이나 사진 준비 여부를 적어 주세요.', true);
      firstBad.focus();
      return false;
    }
    return true;
  }

  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id && t.getAttribute('aria-invalid') === 'true' && val(t)) t.removeAttribute('aria-invalid');
    updatePreview();
  });
  form.addEventListener('change', updatePreview);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    updatePreview();
    if (!validate()) return;
    var href = buildMailto();
    window.__lastEstimateHref = href;
    setStatus('메일 앱을 열었습니다. 열리지 않으시면 ' + MAIL + ' 으로 보내 주시거나 [내용 복사]를 이용해 주세요.', false);
    window.location.href = href;
  });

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

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      updatePreview();
      if (!val(eName) && !val(ePhone) && !val(eMsg)) {
        setStatus('복사할 내용이 없습니다. 문의 내용을 먼저 입력해 주세요.', true);
        return;
      }
      var done = function (ok) {
        if (ok) setStatus('문의 내용을 복사했습니다. 메일·문자·카카오톡 어디에든 붙여 보내세요.', false);
        else setStatus('복사가 되지 않았습니다. 미리보기 내용을 직접 선택해 복사해 주세요.', true);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(buildMessage()).then(function () { done(true); }, function () { done(legacyCopy(buildMessage())); });
      } else {
        done(legacyCopy(buildMessage()));
      }
    });
  }

  updatePreview();

  window.interiorNamuBath = {
    buildMessage: buildMessage,
    buildMailto: buildMailto,
    updatePreview: updatePreview,
    applyFilter: applyFilter
  };
})();
