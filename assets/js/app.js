/* 인테리어나무 — app.js
   모바일 메뉴, 질문 바로가기, 문의 폼(메일·문자·복사) — 서버 없음 */
(function () {
  'use strict';

  var MAIL = 'a01041425098@gmail.com';
  var SMS = '01041425098';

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

  /* ---------------- question chips → open details ---------------- */
  function openTargetDetails(hash) {
    if (!hash || hash.charAt(0) !== '#' || hash.length < 2) return;
    var target;
    try { target = document.querySelector(hash); } catch (e) { return; }
    if (target && target.tagName === 'DETAILS') target.open = true;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#q"]') : null;
    if (a) openTargetDetails(a.getAttribute('href'));
  });
  window.addEventListener('hashchange', function () { openTargetDetails(location.hash); });
  openTargetDetails(location.hash);

  /* ---------------- inquiry form ---------------- */
  var form = document.getElementById('inquiryForm');
  var fName = document.getElementById('fName');
  var fPhone = document.getElementById('fPhone');
  var fType = document.getElementById('fType');
  var fArea = document.getElementById('fArea');
  var fMsg = document.getElementById('fMsg');
  var fPreview = document.getElementById('fPreview');
  var formStatus = document.getElementById('formStatus');
  var btnSms = document.getElementById('btnSms');
  var btnCopy = document.getElementById('btnCopy');

  if (!form) return;

  function val(el) { return el ? String(el.value || '').trim() : ''; }

  function buildMessage() {
    var lines = ['[인테리어나무 문의]'];
    var name = val(fName);
    var phone = val(fPhone);
    var type = val(fType);
    var area = val(fArea);
    var msg = val(fMsg);
    if (name) lines.push('성함: ' + name);
    if (phone) lines.push('연락처: ' + phone);
    if (type) lines.push('문의 구분: ' + type);
    if (area) lines.push('지역: ' + area);
    if (msg) {
      lines.push('');
      lines.push('문의 내용:');
      lines.push(msg);
    }
    return lines.join('\n');
  }

  function buildSubject() {
    var type = val(fType) || '상담 문의';
    var name = val(fName);
    return '[인테리어나무] ' + type + (name ? ' - ' + name : '');
  }

  function buildMailto() {
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(buildSubject()) + '&body=' + encodeURIComponent(buildMessage());
  }

  function buildSms() {
    return 'sms:' + SMS + '?body=' + encodeURIComponent(buildMessage());
  }

  function setStatus(text, isError) {
    if (!formStatus) return;
    formStatus.textContent = text;
    formStatus.classList.toggle('is-error', !!isError);
  }

  function updatePreview() {
    if (!fPreview) return;
    var hasAny = val(fName) || val(fPhone) || val(fArea) || val(fMsg);
    fPreview.value = hasAny ? buildMessage() : '';
  }

  function markInvalid(el, bad) {
    if (!el) return;
    if (bad) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
  }

  function validateForMail() {
    var firstBad = null;
    var nameBad = !val(fName);
    var phoneDigits = val(fPhone).replace(/[^0-9]/g, '');
    var phoneBad = phoneDigits.length < 8;
    var msgBad = !val(fMsg);
    markInvalid(fName, nameBad);
    markInvalid(fPhone, phoneBad);
    markInvalid(fMsg, msgBad);
    if (nameBad) firstBad = firstBad || fName;
    if (phoneBad) firstBad = firstBad || fPhone;
    if (msgBad) firstBad = firstBad || fMsg;
    if (firstBad) {
      setStatus('성함, 연락처, 문의 내용을 모두 입력해 주세요.', true);
      firstBad.focus();
      return false;
    }
    return true;
  }

  function validateForSms() {
    var msgBad = !val(fMsg);
    markInvalid(fMsg, msgBad);
    if (msgBad) {
      setStatus('문의 내용을 입력해 주세요.', true);
      fMsg.focus();
      return false;
    }
    return true;
  }

  form.addEventListener('input', function (e) {
    if (e.target && e.target.id) {
      var t = e.target;
      if ((t.id === 'fName' || t.id === 'fPhone' || t.id === 'fMsg') && t.getAttribute('aria-invalid') === 'true' && val(t)) {
        t.removeAttribute('aria-invalid');
      }
    }
    updatePreview();
  });
  form.addEventListener('change', updatePreview);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    updatePreview();
    if (!validateForMail()) return;
    var href = buildMailto();
    window.__lastInquiryHref = href;
    setStatus('메일 앱을 열었습니다. 열리지 않으시면 ' + MAIL + ' 으로 보내 주시거나 [내용 복사]를 이용해 주세요.', false);
    window.location.href = href;
  });

  if (btnSms) {
    btnSms.addEventListener('click', function () {
      updatePreview();
      if (!validateForSms()) return;
      var href = buildSms();
      window.__lastInquiryHref = href;
      setStatus('문자 앱을 열었습니다. 열리지 않으시면 ' + SMS + ' (010-4142-5098) 로 문자를 남겨 주세요.', false);
      window.location.href = href;
    });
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

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      updatePreview();
      var text = buildMessage();
      if (!val(fName) && !val(fPhone) && !val(fMsg)) {
        setStatus('복사할 내용이 없습니다. 문의 내용을 먼저 입력해 주세요.', true);
        return;
      }
      var done = function (ok) {
        if (ok) setStatus('문의 내용을 복사했습니다. 메일·문자·카카오톡 어디에든 붙여 보내세요.', false);
        else setStatus('복사가 되지 않았습니다. 미리보기 내용을 직접 선택해 복사해 주세요.', true);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
      } else {
        done(legacyCopy(text));
      }
    });
  }

  /* ---------------- kit preset links ---------------- */
  var presetLinks = document.querySelectorAll('.kit-link[data-preset]');
  for (var i = 0; i < presetLinks.length; i++) {
    presetLinks[i].addEventListener('click', function () {
      var preset = this.getAttribute('data-preset');
      if (fType && preset) {
        fType.value = preset;
        updatePreview();
        setStatus('문의 구분을 「' + preset + '」로 정리해 두었습니다.', false);
      }
    });
  }

  updatePreview();

  /* expose for QA */
  window.interiorNamu = {
    buildMessage: buildMessage,
    buildMailto: buildMailto,
    buildSms: buildSms,
    updatePreview: updatePreview
  };
})();
