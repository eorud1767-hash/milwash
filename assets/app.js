/* 명인산업 (miwash.kr) — assets/app.js */
(function () {
  'use strict';

  var PHONE = '01045601767';
  var EMAIL = 'wonho1767@naver.com';

  /* ---------- 헤더 / 모바일 메뉴 ---------- */
  var header = document.getElementById('siteHeader');
  var nav = document.getElementById('mainNav');
  var toggle = document.getElementById('navToggle');

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '메뉴 열기');
    document.body.style.overflow = '';
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      document.body.style.overflow = open && window.innerWidth <= 960 ? 'hidden' : '';
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) closeNav();
    });
  }

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 현재 섹션 메뉴 강조 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav ul a[href^="#"]'));
  var sectionEls = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  function markActive() {
    if (!sectionEls.length) return;
    var line = (header ? header.getBoundingClientRect().height : 70) + 120;
    var current = null;
    sectionEls.forEach(function (el) {
      if (el.getBoundingClientRect().top <= line) current = el;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', !!current && a.getAttribute('href') === '#' + current.id);
    });
  }
  window.addEventListener('scroll', markActive, { passive: true });
  window.addEventListener('resize', markActive);
  markActive();

  /* ---------- 문자·카톡용 문의 문구 복사 (하단 문의 카드) ---------- */
  var copyBtn = document.getElementById('btnCopyTemplate');
  var statusEl = document.getElementById('formStatus');

  function say(msg, isError) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', !!isError);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = [
        '[명인산업 견적·샘플 문의]',
        '업체명: ',
        '연락처: ',
        '업종: ',
        '객실 수 / 세대 수: ',
        '월 예상 물량: ',
        '수거 희망 주기: ',
        '지역·품목 메모: '
      ].join('\n');

      function done() { say('문의 문구를 복사했습니다. 문자·카카오톡에 붙여넣어 보내 주세요.'); }
      function fail() { say('복사가 되지 않았습니다. 전화 010-4560-1767로 문의해 주세요.', true); }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }

      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        document.body.removeChild(ta);
        ok ? done() : fail();
      }
    });
  }

  /* ---------- 홈페이지 직통 샘플 신청 폼 (#sample-form → Google Apps Script 웹 앱) ---------- */
  var SF_ENDPOINT = 'https://script.google.com/macros/s/AKfycby2lMpKJ2SCuNUugd7IpykaA4kdXh7E2bRcYzsiVUwettbOkbI2SsnRIby6v_H8mgGN/exec';
  var SF_BACKUP = 'https://forms.gle/DzvrJEHidmmCpkxz7';
  var sampleForm = document.getElementById('sample-form');
  var sfStatus = document.getElementById('sf-status');
  var sfSuccess = document.getElementById('sf-success');
  var sfBtn = document.getElementById('sf-submit');
  var sfAgain = document.getElementById('sf-again');
  var sfCompany = document.getElementById('sf-company');
  var sfPhone = document.getElementById('sf-phone');

  function sfSay(html, isError) {
    if (!sfStatus) return;
    sfStatus.innerHTML = html || '';
    sfStatus.classList.toggle('is-error', !!isError);
  }

  function sfBusy(on) {
    if (!sfBtn) return;
    sfBtn.disabled = !!on;
    sfBtn.setAttribute('aria-busy', on ? 'true' : 'false');
    var label = sfBtn.querySelector('.sf-submit-label');
    if (label) label.textContent = on ? '보내는 중…' : '무료 샘플 신청 보내기';
  }

  function sfFail() {
    sfBusy(false);
    sfSay(
      '<strong>전송이 되지 않았습니다.</strong>' +
      '잠시 후 다시 시도하시거나 <a href="tel:01045601767">010-4560-1767</a>으로 전화 주세요.<br>' +
      '급하시면 <a href="' + SF_BACKUP + '" target="_blank" rel="noopener">백업 신청서(구글폼)</a>로도 접수하실 수 있습니다.',
      true
    );
  }

  if (sampleForm) {
    sampleForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sfBtn && sfBtn.disabled) return;

      var company = (sfCompany && sfCompany.value || '').trim();
      var phone = (sfPhone && sfPhone.value || '').trim();
      var industry = (document.getElementById('sf-industry') || {}).value || '';
      var rooms = ((document.getElementById('sf-rooms') || {}).value || '').trim();
      var volume = ((document.getElementById('sf-volume') || {}).value || '').trim();
      var cycle = (document.getElementById('sf-cycle') || {}).value || '';
      var consent = document.getElementById('sf-consent');
      var memo = ((document.getElementById('sf-memo') || {}).value || '').trim();
      var honey = (document.getElementById('sf-honey') || {}).value || '';
      honey += (document.getElementById('sf-honeypot') || {}).value || '';

      if (!company) {
        sfSay('업체명 / 사업장명을 입력해 주세요.', true);
        if (sfCompany) sfCompany.focus();
        return;
      }
      if (!phone) {
        sfSay('연락처를 입력해 주세요.', true);
        if (sfPhone) sfPhone.focus();
        return;
      }
      if (!/^[0-9+\-\s()]{7,}$/.test(phone)) {
        sfSay('연락처 형식을 확인해 주세요. (예: 010-0000-0000)', true);
        if (sfPhone) sfPhone.focus();
        return;
      }
      if (!consent || !consent.checked) {
        sfSay('개인정보 수집·이용에 동의해 주세요.', true);
        if (consent) consent.focus();
        return;
      }
      if (honey) return; // 스팸 방지용 숨김 항목이 채워진 경우 조용히 무시

      // Apps Script는 company·industry·phone·memo만 메일로 보내므로,
      // 새로 받는 항목은 한 줄씩 묶어 memo에 함께 담습니다.
      var memoLines = [];
      if (rooms) memoLines.push('객실/세대 수: ' + rooms);
      if (volume) memoLines.push('월 예상 물량: ' + volume);
      if (cycle) memoLines.push('수거 희망 주기: ' + cycle);
      if (memo) memoLines.push('메모: ' + memo);
      memoLines.push('개인정보 동의: 동의');

      var payload = {
        company: company,
        industry: industry || '미선택',
        phone: phone,
        rooms: rooms,
        volume: volume,
        cycle: cycle,
        consent: '동의',
        memo: memoLines.join(' / '),
        honey: ''
      };

      sfSay('');
      sfBusy(true);

      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = ctrl ? window.setTimeout(function () { ctrl.abort(); }, 25000) : null;

      fetch(SF_ENDPOINT, {
        method: 'POST',
        // CORS preflight를 피하려고 text/plain으로 보냅니다(Apps Script가 본문 JSON을 그대로 받습니다).
        headers: { 'Content-Type': 'text/plain;charset=utf-8', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (res) {
          return res.text().then(function (text) {
            var data = null;
            try { data = JSON.parse(text); } catch (err) { data = null; }
            return { ok: res.ok, status: res.status, data: data };
          });
        })
        .then(function (r) {
          // Apps Script 웹 앱은 {"ok":true,"receivedAt":"..."} 를 돌려줍니다.
          if (!r.ok || !r.data || r.data.ok !== true) throw new Error('not_delivered');
          if (timer) window.clearTimeout(timer);
          sfBusy(false);
          sfSay('');
          sampleForm.hidden = true;
          if (sfSuccess) {
            sfSuccess.hidden = false;
            sfSuccess.focus({ preventScroll: true });
          }
        })
        .catch(function () {
          if (timer) window.clearTimeout(timer);
          sfFail();
        });
    });

    if (sfAgain) {
      sfAgain.addEventListener('click', function () {
        if (sfSuccess) sfSuccess.hidden = true;
        sampleForm.hidden = false;
        sampleForm.reset();
        sfSay('');
        sfBusy(false);
        if (sfCompany) sfCompany.focus({ preventScroll: true });
      });
    }

    sampleForm.addEventListener('input', function () {
      if (sfStatus && sfStatus.textContent) sfSay('');
    });
  }

  /* ---------- #sample-form 링크: 부드럽게 스크롤 + 업체명 입력란 포커스 ---------- */
  if (sampleForm) {
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    Array.prototype.forEach.call(document.querySelectorAll('a[href="#sample-form"]'), function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (sfSuccess && !sfSuccess.hidden) {
          // 이미 접수 완료 화면이면 새 신청서로 돌아갑니다.
          sfSuccess.hidden = true;
          sampleForm.hidden = false;
          sampleForm.reset();
        }
        sampleForm.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        window.setTimeout(function () {
          if (sfCompany) sfCompany.focus({ preventScroll: true });
        }, reduceMotion ? 0 : 420);
      });
    });
  }

  /* ---------- 공장 사진 라이트박스 ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImage');
  var lbCap = document.getElementById('lbCaption');
  var lbClose = document.getElementById('lbClose');
  var lastFocus = null;

  function openLb(btn) {
    if (!lb || !lbImg) return;
    lastFocus = btn;
    lbImg.src = btn.getAttribute('data-src');
    lbImg.alt = (btn.querySelector('img') || {}).alt || '';
    if (lbCap) lbCap.textContent = btn.getAttribute('data-caption') || '';
    lb.hidden = false;
    document.body.classList.add('lb-open');
    if (lbClose) lbClose.focus();
  }

  function closeLb() {
    if (!lb) return;
    lb.hidden = true;
    lbImg.src = '';
    document.body.classList.remove('lb-open');
    if (lastFocus) lastFocus.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.g-btn'), function (btn) {
    btn.addEventListener('click', function () { openLb(btn); });
  });

  if (lb) {
    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLb();
    });
    if (lbClose) lbClose.addEventListener('click', closeLb);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lb.hidden) closeLb();
    });
  }

  /* ---------- 연도 ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
