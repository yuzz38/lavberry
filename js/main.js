/* LAVBERRY — main.js (ES5-совместимый синтаксис для старых iOS/Android) */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  root.classList.remove('no-js');

  var WA_PHONE = '79086430941';
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; }

  /* ---------- Header on scroll ---------- */
  var header = $('.header');
  function onScroll() {
    var y = window.pageYOffset;
    header.classList.toggle('is-scrolled', y > 20);
    doc.body.classList.toggle('show-fab', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Burger ---------- */
  var burger = $('.burger');
  var nav = $('#nav');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    doc.body.classList.toggle('is-locked', open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Tabs ---------- */
  var tabs = $$('.tabs__btn');
  function activate(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      var panel = doc.getElementById(t.getAttribute('aria-controls'));
      if (panel) { panel.hidden = !on; panel.classList.toggle('is-active', on); }
    });
    if (tab.scrollIntoView && window.innerWidth < 640) {
      try { tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); } catch (e) {}
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { activate(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); n.focus(); activate(n); }
    });
  });

  /* ---------- Toast ---------- */
  var toastEl = $('[data-toast]'), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2200);
  }

  /* ---------- Cart ---------- */
  var STORE_KEY = 'lavberry-cart';
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { cart = {}; }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) {} }

  var products = {};
  $$('.mi[data-id]').forEach(function (li) {
    products[li.getAttribute('data-id')] = { name: li.getAttribute('data-name'), price: +li.getAttribute('data-price') };
  });
  Object.keys(cart).forEach(function (id) { if (!products[id]) delete cart[id]; });

  var drawer = $('#cart');
  var listEl = $('[data-cart-list]');
  var emptyEl = $('[data-cart-empty]');
  var totalEl = $('[data-cart-total]');
  var countEl = $('[data-cart-count]');
  var cartBtn = $('.cart-btn');
  var lastFocus = null;

  function totals() {
    var sum = 0, qty = 0;
    Object.keys(cart).forEach(function (id) { sum += products[id].price * cart[id]; qty += cart[id]; });
    return { sum: sum, qty: qty };
  }

  function render() {
    var t = totals();
    countEl.textContent = t.qty;
    countEl.classList.toggle('is-visible', t.qty > 0);
    totalEl.textContent = fmt(t.sum);
    emptyEl.hidden = t.qty > 0;
    listEl.innerHTML = '';
    Object.keys(cart).forEach(function (id) {
      var p = products[id];
      var li = doc.createElement('li');
      li.innerHTML =
        '<span class="ci-name"></span><span class="ci-sum">' + fmt(p.price * cart[id]) + '</span>' +
        '<span class="qty"><button type="button" aria-label="Убрать одну" data-dec="' + id + '">−</button>' +
        '<span>' + cart[id] + '</span>' +
        '<button type="button" aria-label="Добавить ещё" data-inc="' + id + '">+</button></span>';
      li.querySelector('.ci-name').textContent = p.name;
      listEl.appendChild(li);
    });
    $$('.mi[data-id]').forEach(function (li) {
      var b = $('.mi__add', li);
      if (b) b.classList.toggle('is-added', !!cart[li.getAttribute('data-id')]);
    });
    save();
  }

  function add(id) {
    if (!products[id]) return;
    cart[id] = (cart[id] || 0) + 1;
    render();
    cartBtn.classList.remove('is-bump');
    void cartBtn.offsetWidth;
    cartBtn.classList.add('is-bump');
    toast('🍓 ' + products[id].name + ' — в заказе');
  }

  $$('.mi[data-id] .mi__add').forEach(function (b) {
    b.addEventListener('click', function () { add(b.closest('.mi').getAttribute('data-id')); });
  });
  $$('[data-quick-add]').forEach(function (b) {
    b.addEventListener('click', function () { add(b.getAttribute('data-quick-add')); openCart(); });
  });

  listEl.addEventListener('click', function (e) {
    var inc = e.target.getAttribute('data-inc');
    var dec = e.target.getAttribute('data-dec');
    if (inc) { cart[inc]++; render(); }
    if (dec) { cart[dec]--; if (cart[dec] <= 0) delete cart[dec]; render(); }
  });

  function openCart() {
    lastFocus = doc.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('is-locked');
    setTimeout(function () { $('.drawer__close', drawer).focus(); }, 50);
  }
  function closeCart() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (!nav.classList.contains('is-open')) doc.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-cart-open]').forEach(function (b) { b.addEventListener('click', openCart); });
  $$('[data-cart-close]').forEach(function (b) { b.addEventListener('click', closeCart); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (drawer.classList.contains('is-open')) closeCart();
      else if (nav.classList.contains('is-open')) setMenu(false);
    }
  });

  $('[data-cart-send]').addEventListener('click', function () {
    var t = totals();
    if (!t.qty) { toast('Добавьте хотя бы одну позицию 🍓'); return; }
    var name = $('#c-name').value.trim();
    var time = $('#c-time').value.trim();
    var lines = ['Здравствуйте! Хочу сделать заказ в LAVBERRY 🍓', ''];
    Object.keys(cart).forEach(function (id) {
      lines.push('• ' + products[id].name + ' × ' + cart[id] + ' = ' + (products[id].price * cart[id]) + ' ₽');
    });
    lines.push('', 'Итого: ' + t.sum + ' ₽');
    if (name) lines.push('Имя: ' + name);
    if (time) lines.push('Заберу: ' + time);
    var url = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(lines.join('\n'));
    var w = window.open(url, '_blank');
    if (!w) window.location.href = url;
  });

  render();

  /* ---------- Reviews slider ---------- */
  var track = $('.slider__track');
  if (track) {
    var slides = $$('.review', track);
    var dotsWrap = $('.slider__dots');
    var arrows = $$('.slider__arrow');
    var dots = [];
    var autoTimer = null;

    function perView() {
      var w = slides[0].getBoundingClientRect().width;
      return Math.max(1, Math.round(track.clientWidth / w));
    }
    function pages() { return Math.max(1, slides.length - perView() + 1); }
    function current() {
      var step = slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
      return Math.round(track.scrollLeft / step);
    }
    function goTo(i) {
      var max = pages() - 1;
      if (i < 0) i = max;
      if (i > max) i = 0;
      var left = slides[i].offsetLeft - slides[0].offsetLeft;
      if ('scrollBehavior' in doc.documentElement.style) track.scrollTo({ left: left, behavior: 'smooth' });
      else track.scrollLeft = left;
    }
    function buildDots() {
      dotsWrap.innerHTML = '';
      dots = [];
      var n = pages();
      for (var i = 0; i < n; i++) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', 'Отзыв ' + (i + 1));
        (function (idx) { b.addEventListener('click', function () { goTo(idx); restart(); }); })(i);
        dotsWrap.appendChild(b);
        dots.push(b);
      }
      sync();
    }
    function sync() {
      var c = Math.min(current(), dots.length - 1);
      dots.forEach(function (d, i) { d.setAttribute('aria-selected', i === c ? 'true' : 'false'); });
    }
    var raf;
    track.addEventListener('scroll', function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    }, { passive: true });
    arrows.forEach(function (a) {
      a.addEventListener('click', function () { goTo(current() + (+a.getAttribute('data-dir'))); restart(); });
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current() - 1); }
    });

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function start() { if (!reduce) autoTimer = setInterval(function () { goTo(current() + 1); }, 5500); }
    function stop() { clearInterval(autoTimer); }
    function restart() { stop(); start(); }
    ['mouseenter', 'touchstart', 'focusin'].forEach(function (ev) { track.addEventListener(ev, stop, { passive: true }); });
    ['mouseleave', 'touchend', 'focusout'].forEach(function (ev) { track.addEventListener(ev, start, { passive: true }); });

    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildDots, 200); });
    buildDots();
    start();
  }

  /* ---------- Video ---------- */
  var phone = $('.phone');
  if (phone) {
    var video = $('video', phone);
    var play = $('.phone__play', phone);
    function playVideo() {
      var p = video.play();
      phone.classList.add('is-playing');
      if (p && p.catch) p.catch(function () { phone.classList.remove('is-playing'); });
    }
    play.addEventListener('click', playVideo);
    video.addEventListener('click', function () {
      if (video.paused) playVideo(); else { video.pause(); phone.classList.remove('is-playing'); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (e.isIntersecting) { video.preload = 'auto'; playVideo(); }
          else if (!video.paused) { video.pause(); phone.classList.remove('is-playing'); }
        });
      }, { threshold: 0.45 }).observe(video);
    }
  }

  /* ---------- Lazy map ---------- */
  var map = $('#map');
  if (map) {
    var loaded = false;
    function loadMap() {
      if (loaded) return;
      loaded = true;
      var f = doc.createElement('iframe');
      f.src = map.getAttribute('data-src');
      f.title = 'LAVBERRY на карте: Иркутск, Советская 58/1, МТЦ «Новый»';
      f.loading = 'lazy';
      f.setAttribute('allowfullscreen', '');
      map.appendChild(f);
      f.addEventListener('load', function () { var ph = $('.map__placeholder', map); if (ph) ph.remove(); });
    }
    $('[data-map-load]', map).addEventListener('click', loadMap);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, obs) {
        if (en[0].isIntersecting) { loadMap(); obs.disconnect(); }
      }, { rootMargin: '300px' }).observe(map);
    } else { loadMap(); }
  }
})();
