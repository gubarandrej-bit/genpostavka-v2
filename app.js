/* ГЕНПОСТАВКА · Вариант 2 «Industrial Swiss» — SPA */
(() => {
'use strict';
const D = window.DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PH = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23F1F5F9'/%3E%3Cpath d='M150 110h100v80H150z' fill='none' stroke='%23CBD5E1' stroke-width='6'/%3E%3Cpath d='M150 110l100 80M250 110l-100 80' stroke='%23CBD5E1' stroke-width='3'/%3E%3C/svg%3E";
const img = p => p.i || PH;
const pad = (n, l = 2) => String(n).padStart(l, '0');

/* ---------- Data ---------- */
const CATS = D.cats;
const catBy = Object.fromEntries(CATS.map(c => [c.slug, c]));
const PRODUCTS = D.products.map(p => ({...p, key: p.c + '/' + p.id, lname: p.n.toLowerCase().replace(/ё/g, 'е')}));
const prodBy = Object.fromEntries(PRODUCTS.map(p => [p.key, p]));
const UNIQUE = new Set(PRODUCTS.map(p => p.n)).size;
CATS.forEach(c => { c.count = PRODUCTS.filter(p => p.c === c.slug).length; c.sub.forEach(s => s.count = PRODUCTS.filter(p => p.c === c.slug && p.s === s.slug).length); });
const subName = (c, s) => (catBy[c]?.sub.find(x => x.slug === s) || {}).name || '';
const sku = p => 'GP-' + pad(p.id, 5);
const CITIES = {
  krsk: {name: 'Красноярск', addr: 'г. Красноярск, ул. Петра Подзолкова, 6, оф. 3', tel: '+7 (391) 241-99-35', telRaw: '+73912419935', wa: '+7 (902) 991-99-35', waRaw: '79029919935', mail: 'info_l@mail.ru'},
  tomsk: {name: 'Томск', addr: 'г. Томск, ул. Мельничная, 38б', tel: '+7 (3822) 60-91-77', telRaw: '+73822609177', wa: '+7 (923) 423-22-00', waRaw: '79234232200', mail: 'genpostavka@inbox.ru'},
  kem: {name: 'Кемерово', addr: 'г. Кемерово, ул. Терешковой, 64, оф. 22', tel: '+7 (923) 530-64-34', telRaw: '+79235306434', wa: '+7 (983) 219-64-26', waRaw: '79832196426', mail: 'genpostavka@internet.ru'}
};
const BRANDS = ['ТЕХНОНИКОЛЬ', 'ROCKWOOL', 'Vetonit', 'LOGICROOF', 'Изоспан', 'Termoclip', 'Thermit', 'AquaMast'];
const POPULAR = ['Техноэласт Барьер БО', 'РУФ БАТТС В ОПТИМА', 'Изоспан RF', 'NICOBAND зеленый 10м х 10см', 'Биполь ЭПП', 'ФАСАД БАТТС ОПТИМА', 'Изоспан ML proff', 'Мастика приклеивающая №27', 'ТЕХНОФАС ЭФФЕКТ', 'Бикрост ТПП', 'ФЛОР БАТТС', 'ТЕХНОАКУСТИК']
  .map(n => PRODUCTS.find(p => p.n.toLowerCase().startsWith(n.toLowerCase()))).filter(Boolean).filter((p, i, a) => a.findIndex(x => x.n === p.n) === i);
const ORDER = ['thermalproofing', 'waterproofing', 'roof', 'hydro-wind-protection-vaporproofing', 'fire-protection-technical-insulation', 'soundproofing', 'foam-glue-sealant', 'roof-ventilation-funnels-aerators'];

/* ---------- Storage ---------- */
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
let city = store.get('gp2_city', 'krsk');
let cart = store.get('gp2_cart', {});
let view = store.get('gp2_view', 'grid');
let theme = document.documentElement.dataset.theme || 'light';

/* ---------- Format ---------- */
const fmt = n => n.toLocaleString('ru-RU', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2});
const priceHTML = p => p.p != null ? `<div class="price">${fmt(p.p)}<small>₽</small></div>` : `<div class="price req">По запросу</div>`;
const plural = (n, a, b, c) => { n = Math.abs(n) % 100; const m = n % 10; if (n > 10 && n < 20) return c; if (m > 1 && m < 5) return b; if (m === 1) return a; return c; };
const tov = n => `${n} ${plural(n, 'товар', 'товара', 'товаров')}`;

/* ---------- Theme ---------- */
function applyTheme() {
  document.documentElement.dataset.theme = theme;
  $('#themeBtn').innerHTML = ic(theme === 'dark' ? 'sun' : 'moon');
  $('#themeBtn').setAttribute('aria-label', theme === 'dark' ? 'Светлая тема' : 'Тёмная тема');
  $('meta[name=theme-color]').content = theme === 'dark' ? '#0B1120' : '#0F172A';
}
$('#themeBtn').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; store.set('gp2_theme', theme); applyTheme(); });

/* ---------- City ---------- */
function applyCity() {
  const c = CITIES[city];
  $$('[data-city]').forEach(el => {
    const k = el.dataset.city;
    if (k === 'tel-link') el.href = 'tel:' + c.telRaw;
    else if (k === 'wa-link') el.href = 'https://wa.me/' + c.waRaw;
    else if (k === 'mail-link') el.href = 'mailto:' + c.mail;
    else el.textContent = c[k];
  });
}
const closePopovers = () => $$('.popover').forEach(p => p.remove());
$('#cityBtn').addEventListener('click', e => {
  e.stopPropagation(); closePopovers();
  const r = e.currentTarget.getBoundingClientRect();
  const pop = document.createElement('div');
  pop.className = 'popover'; pop.setAttribute('role', 'menu');
  pop.style.top = (r.bottom + scrollY + 6) + 'px'; pop.style.left = Math.max(10, r.right - 260) + 'px';
  pop.innerHTML = Object.entries(CITIES).map(([k, c]) => `<button role="menuitem" data-c="${k}" class="${k === city ? 'on' : ''}">${ic('pin')}<span>${c.name}<small>${c.tel}</small></span></button>`).join('');
  pop.addEventListener('click', ev => { const b = ev.target.closest('[data-c]'); if (!b) return; city = b.dataset.c; store.set('gp2_city', city); applyCity(); pop.remove(); toast(`Город: ${CITIES[city].name}`); });
  document.body.appendChild(pop); pop.querySelector('button').focus();
});
document.addEventListener('click', e => { if (!e.target.closest('.popover')) closePopovers(); });

/* ---------- Toast ---------- */
function toast(msg, link = '') {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span>${msg}</span>${link}`; $('#toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 220); }, 3200);
}

/* ---------- Cart / заявка ---------- */
function saveCart() {
  store.set('gp2_cart', cart);
  const n = Object.keys(cart).length, b = $('#cartBadge');
  b.textContent = n; b.classList.toggle('on', n > 0);
  $('#cartBtn').setAttribute('aria-label', `Заявка: ${n} ${plural(n, 'позиция', 'позиции', 'позиций')}`);
  $$('[data-add]').forEach(el => {
    const on = !!cart[el.dataset.add]; el.classList.toggle('in', on);
    if (el.classList.contains('add-btn')) { el.innerHTML = ic(on ? 'check' : 'plus'); el.setAttribute('aria-label', on ? 'В заявке — открыть' : 'Добавить в заявку'); }
  });
  if ($('#cartDrawer').classList.contains('on')) renderCart();
}
function addToCart(k, q = 1) {
  cart[k] = (cart[k] || 0) + q; saveCart();
  const cb = $('#cartBtn'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump');
  toast('Добавлено в заявку', `<a href="#" data-open-cart>Открыть</a>`);
}
function renderCart(sent) {
  const items = Object.entries(cart).map(([k, q]) => ({p: prodBy[k], q})).filter(x => x.p);
  const total = items.reduce((s, x) => s + (x.p.p || 0) * x.q, 0);
  const reqN = items.filter(x => x.p.p == null).length;
  let body;
  if (sent) body = `<div class="d-body"><div class="form-ok" style="padding-top:56px"><div class="okc">${ic('check')}</div><h3>Заявка отправлена</h3><p>Менеджер свяжется с вами в течение 15 минут в рабочее время, уточнит наличие и выставит счёт.</p><br><button class="btn btn-ink" data-close-all>Продолжить</button></div></div>`;
  else if (!items.length) body = `<div class="d-body"><div class="empty" style="margin-top:32px"><div class="mono">[ 0 ]</div><h3>Заявка пуста</h3><p>Добавьте материалы из каталога — рассчитаем стоимость с учётом скидки и доставки.</p><a href="#/catalog" class="btn btn-accent" data-close-all>Перейти в каталог</a></div></div>`;
  else body = `<div class="d-body">${items.map(({p, q}) => `
    <div class="c-item"><img src="${img(p)}" alt="">
      <div><h4><a href="#/product/${p.key}" data-close-all>${esc(p.n)}</a></h4><div class="cp">${sku(p)} · ${p.p != null ? fmt(p.p) + ' ₽/ед.' : 'по запросу'}</div></div>
      <div class="rt"><div class="qty sm"><button data-q="${p.key}" data-d="-1" aria-label="Уменьшить">${ic('minus')}</button><input value="${q}" data-qi="${p.key}" inputmode="numeric" aria-label="Количество"><button data-q="${p.key}" data-d="1" aria-label="Увеличить">${ic('plus')}</button></div><button class="rm" data-rm="${p.key}">удалить</button></div>
    </div>`).join('')}
    <button class="rm" style="margin:14px 0;font-family:var(--font-mono);font-size:12px;text-decoration:underline;color:var(--color-muted-foreground)" data-clear>Очистить заявку</button></div>
    <div class="d-foot">
      <div class="total"><span class="label">Предварительно</span><b>${fmt(total)} ₽</b></div>
      <div class="total-note">${reqN ? `+ ${reqN} ${plural(reqN, 'позиция', 'позиции', 'позиций')} по запросу. ` : ''}Итог — после расчёта менеджером с учётом скидки.</div>
      <form data-form="cart" novalidate><div class="row2">${field('name', 'Имя', 'text', true)}${field('phone', 'Телефон', 'tel', true)}</div>${field('comment', 'Комментарий / адрес доставки', 'textarea')}${consent()}
      <button class="btn btn-accent btn-block" type="submit">${ic('send')} Отправить заявку</button></form>
    </div>`;
  $('#cartDrawer').innerHTML = `<div class="d-head"><h3>Заявка ${items.length && !sent ? `<span class="mono">${pad(items.length)}</span>` : ''}</h3><button class="icon-btn" data-close-all aria-label="Закрыть">${ic('x')}</button></div>${body}`;
}
$('#cartDrawer').addEventListener('click', e => {
  const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
  if (q) { const k = q.dataset.q; cart[k] = Math.max(1, (cart[k] || 1) + +q.dataset.d); saveCart(); }
  if (rm) { delete cart[rm.dataset.rm]; saveCart(); }
  if (e.target.closest('[data-clear]')) { cart = {}; saveCart(); }
});
$('#cartDrawer').addEventListener('change', e => { const k = e.target.dataset.qi; if (k) { cart[k] = Math.max(1, parseInt(e.target.value) || 1); saveCart(); } });
let lastFocus;
function openDrawer(id) { lastFocus = document.activeElement; closeAll(true); if (id === 'cartDrawer') renderCart(); $('#' + id).classList.add('on'); $('#overlay').classList.add('on'); document.body.style.overflow = 'hidden'; setTimeout(() => $('#' + id + ' button')?.focus(), 50); }
function closeAll(keepFocus) {
  const was = $$('.drawer.on,.modal.on,.search-ov.on,.lightbox.on').length;
  $$('.drawer.on,.modal.on,.search-ov.on,.lightbox.on').forEach(d => d.classList.remove('on'));
  $('#overlay').classList.remove('on'); document.body.style.overflow = '';
  if (was && !keepFocus && lastFocus && document.contains(lastFocus)) lastFocus.focus();
}
$('#cartBtn').addEventListener('click', () => openDrawer('cartDrawer'));
$('#overlay').addEventListener('click', () => closeAll());

/* ---------- Forms: visible labels + inline errors (ux: Input Labels / Error near field) ---------- */
let fid = 0;
function field(name, label, type = 'text', req) {
  const id = 'f' + (++fid);
  const err = type === 'tel' ? 'Введите номер полностью: +7 (XXX) XXX-XX-XX' : 'Заполните поле';
  const lab = `<label for="${id}">${label}${req ? ' <i aria-hidden="true">*</i>' : ''}</label>`;
  if (type === 'textarea') return `<div class="field">${lab}<textarea id="${id}" name="${name}"></textarea></div>`;
  return `<div class="field">${lab}<input id="${id}" name="${name}" type="${type}" ${req ? 'data-req required aria-describedby="' + id + 'e"' : ''} ${type === 'tel' ? 'inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__"' : ''} ${name === 'name' ? 'autocomplete="name"' : ''} ${type === 'email' ? 'autocomplete="email"' : ''}><div class="err-msg" id="${id}e" role="alert">${err}</div></div>`;
}
const consent = () => `<label class="consent"><input type="checkbox" name="agree" checked><span>Даю согласие на обработку персональных данных и принимаю условия договора оферты</span></label>`;
document.addEventListener('input', e => {
  if (e.target.type === 'tel') {
    let d = e.target.value.replace(/\D/g, ''); if (d.startsWith('8')) d = '7' + d.slice(1); if (d && !d.startsWith('7')) d = '7' + d; d = d.slice(0, 11);
    let r = d ? '+7' : ''; if (d.length > 1) r += ' (' + d.slice(1, 4); if (d.length >= 4) r += ') ' + d.slice(4, 7); if (d.length >= 7) r += '-' + d.slice(7, 9); if (d.length >= 9) r += '-' + d.slice(9, 11);
    e.target.value = r;
  }
  e.target.closest('.field')?.classList.remove('err');
  e.target.removeAttribute('aria-invalid');
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault();
  let first = null;
  $$('[data-req]', f).forEach(i => {
    const bad = i.type === 'tel' ? i.value.replace(/\D/g, '').length < 11 : i.value.trim().length < 2;
    i.closest('.field').classList.toggle('err', bad); i.toggleAttribute('aria-invalid', bad);
    if (bad && !first) first = i;
  });
  const ag = $('[name=agree]', f);
  if (first) { first.focus(); return; }
  if (ag && !ag.checked) { toast('Подтвердите согласие на обработку данных'); ag.focus(); return; }
  const btn = $('button[type=submit]', f); btn.disabled = true; btn.textContent = 'Отправляем…';
  setTimeout(() => {
    if (f.dataset.form === 'cart') { cart = {}; saveCart(); renderCart(true); return; }
    f.outerHTML = `<div class="form-ok" role="status"><div class="okc">${ic('check')}</div><h3>Заявка принята</h3><p>Менеджер свяжется с вами в ближайшее время.</p></div>`;
  }, 650);
});

/* ---------- Modal ---------- */
function openModal(html) { lastFocus = document.activeElement; closeAll(true); $('#modalBox').innerHTML = `<button class="icon-btn m-close" data-close-all aria-label="Закрыть">${ic('x')}</button>` + html; $('#modal').classList.add('on'); document.body.style.overflow = 'hidden'; setTimeout(() => $('#modalBox input')?.focus(), 120); }
function orderModal(key) {
  const p = prodBy[key];
  openModal(`<span class="label">${p ? '[ Заказ ]' : '[ Коммерческое предложение ]'}</span><h3 style="margin-top:8px">${p ? 'Заказать товар' : 'Получить КП'}</h3><p class="m-sub">${p ? 'Менеджер уточнит наличие, объём и цену с учётом скидки.' : 'Пришлите список материалов или опишите объект — подготовим предложение за 30 минут.'}</p>
  ${p ? `<div class="m-prod"><img src="${img(p)}" alt=""><div><b>${esc(p.n)}</b><span>${p.p != null ? fmt(p.p) + ' ₽' : 'по запросу'}</span></div></div>` : ''}
  <form data-form="order" novalidate>${field('name', 'Имя', 'text', true)}${field('phone', 'Телефон', 'tel', true)}${field('comment', p ? 'Количество и адрес доставки' : 'Что нужно рассчитать?', 'textarea')}${consent()}<button class="btn btn-accent btn-block" type="submit">${ic('send')} Отправить</button></form>`);
}
function resumeModal() {
  openModal(`<span class="label">[ Вакансия ]</span><h3 style="margin-top:8px">Откликнуться</h3><p class="m-sub">Расскажите о себе — перезвоним и пригласим на собеседование.</p>
  <form data-form="resume" novalidate>${field('name', 'Имя', 'text', true)}${field('phone', 'Телефон', 'tel', true)}${field('email', 'Email', 'email')}${field('comment', 'Опыт работы / ссылка на резюме', 'textarea')}${consent()}<button class="btn btn-accent btn-block" type="submit">${ic('send')} Отправить отклик</button></form>`);
}

/* ---------- Lightbox ---------- */
let lbList = [], lbIdx = 0;
const showLB = () => { const o = lbList[lbIdx]; $('#lbImg').src = o.src; $('#lbImg').alt = o.alt || ''; $('#lbCap').innerHTML = o.cap || ''; };
function openLB(list, i) { lastFocus = document.activeElement; lbList = list; lbIdx = Math.max(0, i); closeAll(true); showLB(); $('#lightbox').classList.add('on'); document.body.style.overflow = 'hidden'; setTimeout(() => $('.lb-close').focus(), 50); }
$('#lightbox').addEventListener('click', e => {
  const b = e.target.closest('[data-lb]');
  if (b?.dataset.lb === 'prev') { lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; showLB(); }
  else if (b?.dataset.lb === 'next') { lbIdx = (lbIdx + 1) % lbList.length; showLB(); }
  else if (b || e.target.id === 'lightbox') closeAll();
});

/* ---------- Search ---------- */
const norm = s => s.toLowerCase().replace(/ё/g, 'е').trim();
function searchProducts(q) {
  const w = norm(q).split(/\s+/).filter(Boolean); if (!w.length) return [];
  return PRODUCTS.filter(p => { const h = p.lname + ' ' + norm(catBy[p.c].name) + ' ' + norm(subName(p.c, p.s)) + ' ' + sku(p).toLowerCase(); return w.every(x => h.includes(x)); }).filter((p, i, a) => a.findIndex(x => x.n === p.n) === i);
}
const hl = (t, q) => { let s = esc(t); norm(q).split(/\s+/).filter(w => w.length > 1).forEach(w => { s = s.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>'); }); return s; };
const QUICK = ['Rockwool', 'Изоспан', 'Техноэласт', 'ТПО мембрана', 'Мастика', 'Воронка', 'Пена монтажная', 'ОСП'];
function openSearch(q = '') { lastFocus = document.activeElement; closeAll(true); $('#searchOv').classList.add('on'); document.body.style.overflow = 'hidden'; const i = $('#sInput'); i.value = q; renderSearch(q); setTimeout(() => i.focus(), 60); }
function renderSearch(q) {
  const box = $('#sRes');
  if (!q.trim()) { box.innerHTML = `<div class="sb-hint"><span class="label">Частые запросы</span><div class="hs-tags">${QUICK.map(t => `<button class="tag" data-sq="${t}">${t}</button>`).join('')}</div></div>`; return; }
  const r = searchProducts(q);
  if (!r.length) { box.innerHTML = `<div class="sb-hint">По запросу «${esc(q)}» ничего не найдено. <button class="link" data-order>Оставьте заявку</button> — подберём аналог.</div>`; return; }
  box.innerHTML = r.slice(0, 8).map(p => `<a href="#/product/${p.key}"><img src="${img(p)}" alt=""><span style="min-width:0"><b>${hl(p.n, q)}</b><small>${sku(p)} · ${esc(catBy[p.c].name)}</small></span><span class="pr">${p.p != null ? fmt(p.p) + ' ₽' : 'по запросу'}</span></a>`).join('')
    + (r.length > 8 ? `<a class="sb-all" href="#/catalog?q=${encodeURIComponent(q)}">Все результаты: ${tov(r.length)} →</a>` : '');
}
$('#searchBtn').addEventListener('click', () => openSearch());
$('#sInput').addEventListener('input', e => renderSearch(e.target.value));
$('#sInput').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value.trim()) { location.hash = '#/catalog?q=' + encodeURIComponent(e.target.value.trim()); closeAll(true); } });
$('#searchOv').addEventListener('click', e => {
  if (e.target.closest('[data-sclose]')) closeAll(); else if (e.target.closest('a')) closeAll(true);
  const c = e.target.closest('[data-sq]'); if (c) { $('#sInput').value = c.dataset.sq; renderSearch(c.dataset.sq); $('#sInput').focus(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAll();
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); openSearch(); }
  if ($('#lightbox').classList.contains('on')) { if (e.key === 'ArrowLeft') $('[data-lb=prev]').click(); if (e.key === 'ArrowRight') $('[data-lb=next]').click(); }
});

/* ---------- Global clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const add = t.closest('[data-add]');
  if (add) { e.preventDefault(); e.stopPropagation(); const k = add.dataset.add; if (cart[k] && add.classList.contains('add-btn')) { openDrawer('cartDrawer'); return; } addToCart(k, add.dataset.qty ? (parseInt($(add.dataset.qty).value) || 1) : 1); return; }
  if (t.closest('[data-open-cart]')) { e.preventDefault(); openDrawer('cartDrawer'); return; }
  const ord = t.closest('[data-order]'); if (ord) { e.preventDefault(); orderModal(ord.dataset.order); return; }
  if (t.closest('[data-resume]')) { e.preventDefault(); resumeModal(); return; }
  if (t.closest('[data-close-all]') || t.closest('#modal [data-close]')) closeAll(!!t.closest('a'));
  const cp = t.closest('[data-copy]'); if (cp) navigator.clipboard?.writeText(cp.dataset.copy).then(() => toast('Скопировано: ' + cp.dataset.copy)).catch(() => toast(cp.dataset.copy));
  const lb = t.closest('[data-lbi]'); if (lb) { const list = $$('[data-lbi]', lb.closest('[data-lbg]')).map(x => ({src: x.dataset.src, cap: x.dataset.cap, alt: x.dataset.alt})); openLB(list, list.findIndex(x => x.src === lb.dataset.src)); }
  const sc = t.closest('[data-scroll]'); if (sc) { const c = $(sc.dataset.scroll); c.scrollBy({left: (+sc.dataset.dir) * c.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
  const hs = t.closest('[data-hs]'); if (hs) { openSearch(hs.dataset.hs); }
});

/* ---------- Components ---------- */
const sHead = (n, label, title, aside = '') => `<div class="s-head rv"><div><span class="label"><b>${n}</b> / ${label}</span><h2 class="s-title">${title}</h2></div>${aside}</div>`;
const crumbs = arr => `<nav class="crumbs" aria-label="Хлебные крошки"><a href="#/">Главная</a>${arr.map(([t, h]) => `<span class="sep" aria-hidden="true">/</span>${h ? `<a href="${h}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}`).join('')}</nav>`;
const pageHead = (title, arr, sub = '', right = '') => `<section class="page-head grid-bg"><div class="container">${crumbs(arr)}<div class="ph-row"><h1>${title}</h1>${right}</div>${sub ? `<p style="margin-top:16px">${sub}</p>` : ''}</div></section>`;
const pcard = (p, tag = true) => `
  <a class="pcard rv" href="#/product/${p.key}">
    <div class="pimg"><img src="${img(p)}" alt="${esc(p.n)}" loading="lazy" width="400" height="300"></div>
    <div class="meta"><span>${esc(tag ? (subName(p.c, p.s) || catBy[p.c].name) : catBy[p.c].name)}</span><span>${sku(p)}</span></div>
    <h3>${esc(p.n)}</h3>
    <div class="pf"><div>${p.p != null ? '<span class="price-note">Цена / ед.</span>' : ''}${priceHTML(p)}</div><button class="add-btn ${cart[p.key] ? 'in' : ''}" data-add="${p.key}" aria-label="${cart[p.key] ? 'В заявке — открыть' : 'Добавить в заявку'}">${ic(cart[p.key] ? 'check' : 'plus')}</button></div>
  </a>`;
const prow = p => `<tr>
  <td class="t-img"><img src="${img(p)}" alt="" loading="lazy"></td>
  <td class="t-name"><a href="#/product/${p.key}">${esc(p.n)}</a><small>${sku(p)}</small></td>
  <td class="t-cat">${esc(subName(p.c, p.s) || catBy[p.c].name)}</td>
  <td class="t-price">${priceHTML(p)}</td>
  <td class="t-act"><button class="btn btn-sm ${cart[p.key] ? 'btn-accent' : 'btn-line'}" data-add="${p.key}">${cart[p.key] ? ic('check') + ' В заявке' : ic('plus') + ' В заявку'}</button></td></tr>`;
const ctaBlock = () => `
<section class="section tight"><div class="container"><div class="cta rv">
  <div class="cta-l"><span class="label">[ Расчёт за 30 минут ]</span><h2>Пришлите смету — подберём материалы и лучшую цену</h2>
    <p>Работаем напрямую с заводами, поэтому цены ниже рыночных. Подберём аналоги и рассчитаем доставку на объект.</p>
    <div class="cta-contacts"><a data-city="tel-link"><small>Телефон</small><span data-city="tel"></span></a><a data-city="wa-link" target="_blank" rel="noopener"><small>WhatsApp</small><span data-city="wa"></span></a></div></div>
  <div class="cta-r"><h3>Запрос коммерческого предложения</h3><p>Ответ в течение 15 минут в рабочее время</p>
    <form data-form="cta" novalidate><div class="row2">${field('name', 'Имя', 'text', true)}${field('phone', 'Телефон', 'tel', true)}</div>${field('comment', 'Список материалов или описание объекта', 'textarea')}${consent()}<button class="btn btn-accent btn-block" type="submit">${ic('send')} Отправить запрос</button></form></div>
</div></div></section>`;

/* ---------- Pages ---------- */
function pageHome() {
  const years = new Date().getFullYear() - 2008;
  return `
<section class="hero grid-bg"><div class="container">
  <div class="hero-l">
    <span class="label rv"><b>[ 00 ]</b> ТД «Генпоставка» · мультибрендовый поставщик · с 2008</span>
    <h1 class="rv"><span>Изоляция.</span><span class="stroke">Кровля.</span><span class="acc">Гидрозащита.</span></h1>
    <p class="lead rv">Прямые контракты с ТехноНиколь, Rockwool, Vetonit, Logicroof, Termoclip и Thermit. Гибкие скидки, постоянное наличие на складе и доставка по городу и краю.</p>
    <div class="hero-cta rv"><a href="#/catalog" class="btn btn-accent">Открыть каталог ${ic('arrow')}</a><button class="btn btn-line" data-order>${ic('doc')} Получить КП</button></div>
    <div class="hero-search rv">
      <form class="hs-box" role="search" id="heroSearch"><svg class="i" aria-hidden="true"><use href="#i-search"/></svg><label for="hsq" class="skip">Поиск по каталогу</label><input id="hsq" placeholder="Найти материал: Rockwool, Изоспан, мастика…"><button type="submit">Найти</button></form>
      <div class="hs-tags"><span class="label" style="margin-right:4px">Часто ищут:</span>${QUICK.slice(0, 5).map(t => `<button class="tag" data-hs="${t}">${t}</button>`).join('')}</div>
    </div>
  </div>
  <div class="hero-r" role="img" aria-label="Паллета с минераловатными плитами и рулонами гидроизоляции">
    <span class="crop tl"></span><span class="crop tr"></span><span class="crop bl"></span><span class="crop br"></span>
    <div class="callout c1"><span><b>Гидроизоляция</b>${tov(catBy.waterproofing.count)}</span><em></em><i></i></div>
    <div class="callout c2"><span><b>Теплоизоляция</b>${tov(catBy.thermalproofing.count)}</span><em></em><i></i></div>
    <span class="scale">FIG. 01 — СКЛАД, КРАСНОЯРСК</span>
  </div>
</div></section>

<div class="stats container" style="max-width:none;padding:0">
  <div class="rv"><b data-count="${years}">${years}</b><span>лет на рынке строительных материалов</span></div>
  <div class="rv"><b><i data-count="${UNIQUE}">${UNIQUE}</i><sup>+</sup></b><span>позиций в каталоге</span></div>
  <div class="rv"><b data-count="3">3</b><span>офиса: Красноярск, Томск, Кемерово</span></div>
  <div class="rv"><b><i data-count="6">6</i><sup>+</sup></b><span>прямых контрактов с заводами</span></div>
</div>
<div class="brands" aria-label="Бренды-партнёры">${BRANDS.map(b => `<div>${b}</div>`).join('')}</div>

<section class="section"><div class="container">
  ${sHead('01', 'Каталог', 'Восемь направлений — от фундамента до кровли', `<a href="#/catalog" class="link">Весь каталог · ${tov(UNIQUE)} ${ic('arrow')}</a>`)}
  <div class="cat-index">${ORDER.map((s, i) => { const c = catBy[s]; return `
    <a class="cat-row rv" href="#/catalog/${c.slug}">
      <span class="n">${pad(i + 1)}</span><h3>${esc(c.name)}</h3>
      <span class="subs">${c.sub.slice(0, 4).map(x => `<span class="tag">${esc(x.name.replace(/\s*\(.*\)/, ''))}</span>`).join('')}</span>
      <span class="cnt"><b>${c.count}</b>SKU</span>
      <span class="thumb"><img src="${c.img}" alt="" loading="lazy"></span>
      <span class="go">${ic('arrow')}</span>
    </a>`; }).join('')}</div>
</div></section>

<section class="section" style="padding-top:0"><div class="container">
  ${sHead('02', 'Преимущества', 'Почему с нами работают застройщики и подрядчики', '<p class="s-aside">От частного дома до жилого комплекса — обеспечим материалом в срок и по честной цене.</p>')}
  <div class="features">${[['factory', 'Прямые контракты', 'Vetonit, ТехноНиколь, Rockwool, Termoclip, Thermit, Logicroof — без посредников.'], ['percent', 'Гибкие скидки', 'Индивидуальный подход и цены ниже рыночных на все строительные материалы.'], ['box', 'Наличие на складе', 'Большой выбор материалов на складе в Красноярске — быстрая отгрузка.'], ['truck', 'Доставка по краю', 'Доставим во все районы города и края, поможем рассчитать объём.']]
    .map(([i, t, d], n) => `<div class="feature rv"><span class="n">${pad(n + 1)}</span>${ic(i)}<h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</div></section>

<section class="section" style="padding-top:0"><div class="container">
  ${sHead('03', 'Хиты продаж', 'Популярные позиции', `<div class="car-nav"><button data-scroll="#popCar" data-dir="-1" aria-label="Назад">${ic('left')}</button><button data-scroll="#popCar" data-dir="1" aria-label="Вперёд">${ic('right')}</button></div>`)}
  <div class="carousel" id="popCar">${POPULAR.map(p => pcard(p)).join('')}</div>
</div></section>

<section class="section dark grid-bg"><div class="container">
  ${sHead('04', 'Объекты', 'Поставки для жилых комплексов и социальных объектов', `<a href="#/objects" class="link">Все объекты ${ic('arrow')}</a>`)}
  <div class="obj-grid" data-lbg>${D.objects.slice(0, 9).map((o, i) => `
    <button class="obj ${i === 0 ? 'feat' : ''} rv" data-lbi data-src="${o.i}" data-alt="${esc(o.n)}" data-cap="${esc(o.n)}<span>${esc(o.c)}</span>" aria-label="Открыть фото: ${esc(o.n)}">
      <img src="${o.i}" alt="" loading="lazy"><span class="num">${pad(i + 1)}</span><span class="oc"><span class="mono">${esc(o.c)}</span><b>${esc(o.n)}</b></span></button>`).join('')}</div>
</div></section>

<section class="section"><div class="container">
  ${sHead('05', 'Процесс', 'От заявки до объекта — четыре шага')}
  <div class="process">${[['Заявка', 'Список материалов через сайт, по телефону или в WhatsApp.'], ['Расчёт', 'Подбор материалов и аналогов, стоимость с учётом скидки.'], ['Договор', 'Согласуем условия, выставим счёт и подготовим документы.'], ['Доставка', 'Отгрузим со склада и доставим на объект в удобное время.']]
    .map(([t, d], i) => `<div class="pstep rv"><span class="dot">${pad(i + 1)}</span><h4>${t}</h4><p>${d}</p></div>`).join('')}</div>
</div></section>

<section class="section" style="padding-top:0"><div class="container"><div class="split rv">
  <div class="sv" role="img" aria-label="Материалы на складе"><div class="badge-y"><b>${years}</b><span>лет надёжных поставок</span></div></div>
  <div><span class="label"><b>06</b> / О компании</span><h2 class="s-title" style="margin-bottom:20px">Мультибрендовый поставщик строительных материалов</h2>
    <div class="prose"><p>Компания работает на рынке с <strong>2008 года</strong>. Накопленный опыт, квалифицированные сотрудники и прямые контракты с заводами-производителями всегда обеспечат вас нужным материалом.</p></div>
    <ul class="ticks"><li><span>01</span>Поставки ТехноНиколь, Rockwool, Vetonit и других брендов</li><li><span>02</span>Работа с тендерами и крупными объектами</li><li><span>03</span>Технические консультации и подбор аналогов</li><li><span>04</span>Офисы в Красноярске, Томске и Кемерово</li></ul>
    <a href="#/about" class="btn btn-ink">Подробнее о компании ${ic('arrow')}</a></div>
</div></div></section>
${ctaBlock()}`;
}

let catState = {sort: 'def', priced: false};
function pageCatalog(cat, sub, q, page) {
  const c = catBy[cat]; if (cat && !c) return page404();
  let list = PRODUCTS.filter(p => (!cat || p.c === cat) && (!sub || p.s === sub));
  if (!cat) list = list.filter((p, i, a) => a.findIndex(x => x.n === p.n) === i);
  if (q) { const r = new Set(searchProducts(q).map(p => p.n)); list = list.filter(p => r.has(p.n)); }
  if (catState.priced) list = list.filter(p => p.p != null);
  const s = catState.sort;
  if (s === 'asc') list = [...list].sort((a, b) => (a.p ?? 1e12) - (b.p ?? 1e12));
  if (s === 'desc') list = [...list].sort((a, b) => (b.p ?? -1) - (a.p ?? -1));
  if (s === 'name') list = [...list].sort((a, b) => a.n.localeCompare(b.n, 'ru'));
  const PER = view === 'list' ? 30 : 24, pages = Math.max(1, Math.ceil(list.length / PER));
  page = Math.min(Math.max(1, page || 1), pages);
  const slice = list.slice((page - 1) * PER, page * PER);
  const sn = sub ? subName(cat, sub) : '';
  const title = q && !cat ? `Поиск: «${esc(q)}»` : esc(sn || c?.name || 'Каталог');
  const cr = [['Каталог', cat ? '#/catalog' : '']]; if (c) cr.push([c.name, sub ? '#/catalog/' + cat : '']); if (sn) cr.push([sn, '']);
  const base = '#/catalog' + (cat ? '/' + cat : '') + (sub ? '/' + sub : '');
  window.__qs = o => { const u = new URLSearchParams(); const qq = o.q ?? q; if (qq) u.set('q', qq); const pg = o.page ?? page; if (pg > 1) u.set('page', pg); const str = u.toString(); return base + (str ? '?' + str : ''); };
  let pager = '';
  if (pages > 1) { const nums = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');
    pager = `<nav class="pager" aria-label="Страницы"><button data-page="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Предыдущая">${ic('left')}</button>${nums.map(n => n === '…' ? '<button disabled>…</button>' : `<button data-page="${n}" class="${n === page ? 'on' : ''}" ${n === page ? 'aria-current="page"' : ''}>${pad(n)}</button>`).join('')}<button data-page="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="Следующая">${ic('right')}</button></nav>`; }
  const total = c ? (sub ? c.sub.find(x => x.slug === sub)?.count : c.count) : UNIQUE;
  return `
${pageHead(title, cr, c && !sub ? 'Цены и наличие уточняйте у менеджера — для оптовых клиентов действуют специальные условия.' : '', `<div class="count">${pad(total, 3)}<small>SKU в разделе</small></div>`)}
<div class="container"><div class="cat-layout">
  <aside class="sidebar" aria-label="Разделы каталога">${sidebarHTML(cat, sub)}</aside>
  <div class="cat-main">
    ${c && c.sub.length ? `<div class="subtabs"><a href="#/catalog/${cat}" class="${!sub ? 'on' : ''}">Все<span class="mono">${c.count}</span></a>${c.sub.map(x => `<a href="#/catalog/${cat}/${x.slug}" class="${sub === x.slug ? 'on' : ''}">${esc(x.name)}<span class="mono">${x.count}</span></a>`).join('')}</div>` : ''}
    <div class="toolbar">
      <button class="btn btn-sm filter-btn" id="filterBtn" style="min-height:48px">${ic('filter')} Разделы</button>
      <label class="search-in">${ic('search')}<span class="skip">Поиск в разделе</span><input id="catSearch" placeholder="Поиск в ${c ? 'разделе' : 'каталоге'}…" value="${esc(q || '')}"></label>
      <label class="toggle"><input type="checkbox" id="pricedT" ${catState.priced ? 'checked' : ''}>С ценой</label>
      <label class="skip" for="sortSel">Сортировка</label>
      <select class="select" id="sortSel"><option value="def" ${s === 'def' ? 'selected' : ''}>По умолчанию</option><option value="asc" ${s === 'asc' ? 'selected' : ''}>Цена ↑</option><option value="desc" ${s === 'desc' ? 'selected' : ''}>Цена ↓</option><option value="name" ${s === 'name' ? 'selected' : ''}>А → Я</option></select>
      <div class="views" role="group" aria-label="Вид"><button data-view="grid" class="${view === 'grid' ? 'on' : ''}" aria-pressed="${view === 'grid'}" aria-label="Плиткой">${ic('grid')}</button><button data-view="list" class="${view === 'list' ? 'on' : ''}" aria-pressed="${view === 'list'}" aria-label="Таблицей">${ic('list')}</button></div>
    </div>
    <div class="res-info" aria-live="polite">Найдено <b>${list.length}</b> · стр. ${pad(page)} / ${pad(pages)}</div>
    ${!slice.length ? `<div class="empty"><div class="mono">[ ∅ ]</div><h3>Ничего не найдено</h3><p>Измените запрос — или оставьте заявку, и мы подберём материал.</p><button class="btn btn-accent" data-order>Оставить заявку</button></div>`
      : view === 'list' ? `<div style="overflow-x:auto"><table class="ptable"><thead><tr><th class="t-img"><span class="skip">Фото</span></th><th>Наименование</th><th class="t-cat">Раздел</th><th style="text-align:right">Цена, ₽</th><th></th></tr></thead><tbody>${slice.map(prow).join('')}</tbody></table></div>`
      : `<div class="grid-products cat">${slice.map(p => pcard(p, !sub)).join('')}</div>`}
    ${pager}
  </div>
</div></div>
${ctaBlock()}`;
}
function sidebarHTML(cat, sub) {
  return `<span class="label">[ Разделы ]</span><div class="side-cat"><a href="#/catalog" class="${!cat ? 'on' : ''}"><span class="n">00</span>Все товары<span class="c">${UNIQUE}</span></a></div>` +
    ORDER.map((s, i) => { const c = catBy[s]; return `<div class="side-cat"><a href="#/catalog/${c.slug}" class="${cat === c.slug && !sub ? 'on' : ''}" ${cat === c.slug ? 'aria-current="true"' : ''}><span class="n">${pad(i + 1)}</span>${esc(c.name)}<span class="c">${c.count}</span></a>
      ${cat === c.slug && c.sub.length ? `<div class="side-sub">${c.sub.map(x => `<a href="#/catalog/${c.slug}/${x.slug}" class="${sub === x.slug ? 'on' : ''}">${esc(x.name)}<span>${x.count}</span></a>`).join('')}</div>` : ''}</div>`; }).join('');
}
function bindCatalog() {
  const qs = window.__qs, si = $('#catSearch'); let t;
  si?.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => navigate(qs({q: si.value.trim(), page: 1}), true), 350); });
  $('#sortSel')?.addEventListener('change', e => { catState.sort = e.target.value; navigate(qs({page: 1}), true); });
  $('#pricedT')?.addEventListener('change', e => { catState.priced = e.target.checked; navigate(qs({page: 1}), true); });
  $$('[data-page]').forEach(b => b.addEventListener('click', () => navigate(qs({page: +b.dataset.page}))));
  $$('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; store.set('gp2_view', view); navigate(qs({page: 1}), true); }));
  $('#filterBtn')?.addEventListener('click', () => { $('#menuDrawer').innerHTML = `<div class="d-head"><h3>Разделы</h3><button class="icon-btn" data-close-all aria-label="Закрыть">${ic('x')}</button></div><div class="d-body sidebar" style="display:block;position:static;max-height:none;border:0;padding:20px 0">${sidebarHTML(...route().slice(1, 3))}</div>`; openDrawer('menuDrawer'); });
}

function pageProduct(cat, id) {
  const p = prodBy[cat + '/' + id]; if (!p) return page404();
  const c = catBy[p.c], sn = subName(p.c, p.s);
  const related = PRODUCTS.filter(x => x.c === p.c && x.s === p.s && x.key !== p.key).sort((a, b) => (b.i ? 1 : 0) - (a.i ? 1 : 0)).slice(0, 12);
  const desc = (p.d || '').replace(/<h[234]>/g, '<p><b>').replace(/<\/h[234]>/g, '</b></p>');
  return `
<div class="container" style="padding-top:28px">
  ${crumbs([['Каталог', '#/catalog'], [c.name, '#/catalog/' + c.slug], ...(sn ? [[sn, '#/catalog/' + c.slug + '/' + p.s]] : []), [p.n, '']])}
  <div class="prod">
    <div class="gallery" data-lbg><span class="crop tl"></span><span class="crop tr"></span><span class="crop bl"></span><span class="crop br"></span>
      <span class="g-stock">В наличии</span><img src="${img(p)}" alt="${esc(p.n)}" data-lbi data-src="${img(p)}" data-alt="${esc(p.n)}" data-cap="${esc(p.n)}<span>${sku(p)}</span>"><span class="g-sku">${sku(p)} · FIG. 01</span></div>
    <div class="prod-info">
      <span class="label"><b>${sku(p)}</b> / ${esc(c.name)}</span>
      <h1>${esc(p.n)}</h1>
      <table class="spec"><tbody>
        <tr><td>Артикул</td><td class="mono">${sku(p)}</td></tr>
        <tr><td>Раздел</td><td><a href="#/catalog/${c.slug}">${esc(c.name)}</a></td></tr>
        ${sn ? `<tr><td>Подраздел</td><td><a href="#/catalog/${c.slug}/${p.s}">${esc(sn)}</a></td></tr>` : ''}
        <tr><td>Наличие</td><td>На складе · уточняйте объём</td></tr>
        <tr><td>Доставка</td><td>По городу и краю</td></tr>
      </tbody></table>
      <div class="buy">
        ${p.p != null ? '<span class="price-note">Розничная цена за единицу</span>' : ''}${priceHTML(p)}
        <div class="pnote">${p.p != null ? 'Для оптовых заказов — индивидуальная скидка.' : 'Стоимость зависит от объёма — менеджер рассчитает лучшую цену.'}</div>
        <div class="buy-row">
          <div class="qty"><button data-qd="-1" aria-label="Уменьшить">${ic('minus')}</button><input id="pq" value="1" inputmode="numeric" aria-label="Количество"><button data-qd="1" aria-label="Увеличить">${ic('plus')}</button></div>
          <button class="btn btn-ink" data-add="${p.key}" data-qty="#pq">${ic('clip')} В заявку</button>
          <button class="btn btn-accent" data-order="${p.key}">Заказать</button>
        </div>
      </div>
    </div>
  </div>
  <div class="tabs" role="tablist"><button role="tab" class="on" aria-selected="true" data-tab="d">Описание</button><button role="tab" aria-selected="false" data-tab="del">Доставка и оплата</button></div>
  <div class="desc-wrap">
    <div>
      <div data-pane="d" class="desc" role="tabpanel">${desc.trim() ? desc : `<div class="desc-empty">Подробное описание и технические характеристики уточняйте у менеджера: <a data-city="tel-link" class="mono" style="color:var(--accent-text);font-weight:700"><span data-city="tel"></span></a></div>`}</div>
      <div data-pane="del" class="desc" role="tabpanel" hidden><p><b>Доставка.</b> Во все районы города и края. Стоимость зависит от объёма и адреса.</p><p><b>Самовывоз.</b> Склад в Красноярске: ул. 2-я Брянская, 59Д.</p><p><b>Оплата.</b> Безналичный расчёт для юрлиц с НДС; наличный и безналичный — для физлиц.</p><ul><li>Работаем по договору поставки</li><li>Полный пакет закрывающих документов</li><li>Индивидуальные условия для постоянных клиентов</li></ul></div>
    </div>
    <aside class="aside-box">
      <div>${ic('factory')}<span><b>Прямые поставки</b>Контракты с заводами-производителями</span></div>
      <div>${ic('percent')}<span><b>Скидки от объёма</b>Индивидуальные условия для подрядчиков</span></div>
      <div>${ic('truck')}<span><b>Доставка</b>По городу и краю, на объект</span></div>
      <div>${ic('phone')}<span><b>Консультация</b><a data-city="tel-link" class="mono"><span data-city="tel"></span></a></span></div>
    </aside>
  </div>
  ${related.length ? `<section class="section tight" style="padding-bottom:0">${sHead('→', 'Из этого раздела', 'Похожие позиции', `<div class="car-nav"><button data-scroll="#relCar" data-dir="-1" aria-label="Назад">${ic('left')}</button><button data-scroll="#relCar" data-dir="1" aria-label="Вперёд">${ic('right')}</button></div>`)}<div class="carousel" id="relCar">${related.map(x => pcard(x, false)).join('')}</div></section>` : ''}
</div>
${ctaBlock()}`;
}
function bindProduct() {
  const q = $('#pq');
  $$('[data-qd]').forEach(b => b.addEventListener('click', () => { q.value = Math.max(1, (parseInt(q.value) || 1) + +b.dataset.qd); }));
  $$('[data-tab]').forEach(b => b.addEventListener('click', () => { $$('[data-tab]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); $$('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab); }));
  const g = $('.gallery'), gi = $('.gallery>img');
  if (g && gi && !matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover: hover)').matches) {
    g.addEventListener('mousemove', e => { const r = g.getBoundingClientRect(); gi.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; gi.style.transform = 'scale(1.6)'; });
    g.addEventListener('mouseleave', () => gi.style.transform = '');
  }
}

function officesHTML() {
  return `<div class="offices rv">${Object.entries(CITIES).map(([k, c], i) => `
    <div class="office ${i === 0 ? 'main' : ''}"><span class="label">[ ${pad(i + 1)} ] ${i === 0 ? 'Головной офис' : 'Филиал'}</span><h3>${c.name}</h3>
      <div class="o-row"><span>Адрес</span><div>${c.addr.replace(/^г\. [^,]+, /, '')}</div></div>
      <div class="o-row"><span>Телефон</span><a href="tel:${c.telRaw}">${c.tel}</a></div>
      <div class="o-row"><span>WhatsApp</span><a href="https://wa.me/${c.waRaw}" target="_blank" rel="noopener">${c.wa}</a></div>
      <div class="o-row"><span>Email</span><a href="mailto:${c.mail}">${c.mail}</a></div>
      <a class="btn btn-sm ${i === 0 ? 'btn-line on-dark' : 'btn-line'} o-btn" href="https://yandex.ru/maps/?text=${encodeURIComponent(c.addr)}" target="_blank" rel="noopener">${ic('map')} Маршрут</a></div>`).join('')}</div>`;
}
function pageAbout() {
  return `
${pageHead('О компании', [['О компании', '']], 'Мультибрендовый поставщик строительных материалов ведущих производителей со всего мира.')}
<section class="section tight"><div class="container">
  <div class="kpi rv"><div><b>2008</b><span>год основания</span></div><div><b>${UNIQUE}<em>+</em></b><span>позиций в каталоге</span></div><div><b>03</b><span>офиса в Сибири</span></div><div><b>${D.objects.length}<em>+</em></b><span>объектов в портфолио</span></div></div>
</div></section>
<section class="section" style="padding-top:0"><div class="container"><div class="split rv">
  <div><span class="label"><b>01</b> / Кто мы</span><h2 class="s-title" style="margin-bottom:20px">Обеспечим объект нужным материалом — в срок и по выгодной цене</h2>
    <div class="prose"><p>Компания <strong>«ТД Генпоставка»</strong> является мультибрендовым поставщиком строительных материалов ведущих производителей со всего мира. Компания работает на рынке с 2008 г. Накопленный опыт, высококвалифицированные сотрудники, а также прямые контракты с заводами-производителями, такими как <strong>Vetonit, ТехноНиколь, Rockwool, Termoclip, Thermit, Logicroof</strong>, всегда обеспечат вас нужным материалом.</p>
    <p>Гибкая система скидок позволяет гарантировать индивидуальный подход к каждому клиенту и цены ниже рыночных на все строительные материалы.</p>
    <p>Постоянное наличие и большой выбор материалов на складе. Доставка во все районы города и края.</p></div>
    <ul class="ticks"><li><span>→</span>Офис-склад: г. Красноярск, ул. 2-я Брянская, 59Д, оф. 112</li></ul></div>
  <div class="sv" style="border-right:0;border-left:1.5px solid var(--ink)" role="img" aria-label="Склад"><div class="badge-y"><b>2008</b><span>на рынке с</span></div></div>
</div></div></section>
<section class="section" style="padding-top:0"><div class="container">${sHead('02', 'Партнёры', 'Прямые контракты с производителями')}<div class="brands rv" style="border:1.5px solid var(--ink)">${BRANDS.map(b => `<div>${b}</div>`).join('')}</div></div></section>
<section class="section" style="padding-top:0"><div class="container">${sHead('03', 'Офисы', 'Будем рады видеть вас', '<p class="s-aside">По вопросам звоните в ближайший офис или пишите в WhatsApp.</p>')}${officesHTML()}</div></section>
${ctaBlock()}`;
}
function pageContacts() {
  const req = [['Полное наименование', 'Общество с ограниченной ответственностью «ТД Генпоставка»'], ['Краткое наименование', 'ООО «ТД Генпоставка»'], ['Юридический адрес', '660048, г. Красноярск, ул. 2-я Брянская, 59Д, оф. 54'], ['ИНН / КПП', '2466177783 / 246601001', '2466177783'], ['ОГРН', '1162468125841', 1], ['ОКВЭД', '46.73'], ['Банк', 'Филиал «Новосибирский» ОАО «АЛЬФА-БАНК» в г. Новосибирск'], ['Р/с', '40702810723270002021', 1], ['К/с', '30101810600000000774', 1], ['БИК', '045004774', 1]];
  return `
${pageHead('Контакты', [['Контакты', '']], 'Три офиса в Сибири. Звоните, пишите в WhatsApp или отправьте сообщение — ответим быстро.')}
<section class="section tight"><div class="container">${officesHTML()}</div></section>
<section class="section" style="padding-top:0"><div class="container"><div class="two">
  <div class="rv"><span class="label"><b>02</b> / Реквизиты</span><h2 class="s-title" style="font-size:32px;margin:10px 0 20px">Реквизиты компании</h2>
    <table class="req-table"><tbody>${req.map(([a, b, cp]) => `<tr><td>${a}</td><td>${/\d{6,}/.test(b) ? `<span class="mono">${esc(b)}</span>` : esc(b)}${cp ? `<button class="copy" data-copy="${esc(cp === 1 ? b : cp)}" aria-label="Скопировать ${a}">copy</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
  <div class="form-panel rv"><span class="label">[ Сообщение ]</span><h3 style="margin-top:8px">Напишите нам</h3><p>Ответим в течение рабочего дня</p>
    <form data-form="contact" novalidate>${field('name', 'Имя', 'text', true)}<div class="row2">${field('phone', 'Телефон', 'tel', true)}${field('email', 'Email', 'email')}</div>${field('comment', 'Сообщение', 'textarea')}${consent()}<button class="btn btn-accent btn-block" type="submit">${ic('send')} Отправить</button></form></div>
</div></div></section>`;
}
function pageVacations() {
  return `
${pageHead('Вакансии', [['Вакансии', '']], 'В связи с расширением штата компания набирает менеджеров по продажам по разным направлениям.')}
<section class="section tight"><div class="container">
  <div class="dirs rv">${[['Промышленное и гражданское строительство', 'Застройщики и генподрядчики'], ['Коттеджное малоэтажное строительство', 'Частные дома и небольшие объекты'], ['Региональный представитель', 'Абакан, Ачинск, Назарово, Шарыпово']].map(([t, s], i) => `<div><span class="mono">${pad(i + 1)}</span><b>${t}</b><span>${s}</span></div>`).join('')}</div>
  <article class="vac rv">
    <div class="vac-head"><div><span class="label">[ Открыта ] · Полная занятость · 5/2</span><h3>Менеджер активных продаж</h3><div class="tags"><span class="tag">Строительные материалы</span><span class="tag">Гидроизоляция</span><span class="tag">Теплоизоляция</span></div></div>
      <div class="vac-sal"><b>Оклад + % с продаж</b><span>9:00–18:00</span></div></div>
    <div class="vac-cols">
      <div><h4>Требования</h4><ul><li>Высшее образование</li><li>Опыт активных продаж</li><li>Уверенный пользователь ПК</li><li>Желание расти и зарабатывать</li><li>Наличие личного автомобиля</li></ul></div>
      <div><h4>Обязанности</h4><ul><li>Активный поиск клиентов</li><li>Заключение договоров</li><li>Ведение сделки</li><li>Работа с тендерами</li><li>Выполнение планов продаж</li></ul></div>
      <div><h4>Условия</h4><ul><li>Обучение с техническими специалистами</li><li>Минимальная клиентская база</li><li>Поездки на заводы для лучших менеджеров</li><li>Полный соц. пакет</li><li>Компенсация связи и бензина</li></ul></div>
    </div>
    <div class="vac-foot"><button class="btn btn-accent" data-resume>${ic('send')} Откликнуться</button><a class="btn btn-line" data-city="tel-link">${ic('phone')} <span data-city="tel"></span></a></div>
  </article>
  <div class="student rv"><div><span class="label">[ Студентам ]</span><h3>Студентам последних курсов строительных специальностей</h3><p>Активные и перспективные — рассмотрим ваши кандидатуры на должность менеджера по продажам. Достойный заработок, карьерный рост и опыт.</p></div><button class="btn btn-ink" data-resume>Отправить резюме ${ic('arrow')}</button></div>
</div></section>`;
}
function pageObjects() {
  return `
${pageHead('Наши объекты', [['Объекты', '']], 'Жилые комплексы, школы и социальные объекты, для которых мы поставляли материалы.', `<div class="count">${pad(D.objects.length)}<small>объектов</small></div>`)}
<section class="section tight"><div class="container"><div class="obj-wall" data-lbg>
  ${D.objects.map((o, i) => `<button class="obj rv" data-lbi data-src="${o.i}" data-alt="${esc(o.n)}" data-cap="${esc(o.n)}<span>${esc(o.c)}</span>" aria-label="Открыть фото: ${esc(o.n)}"><img src="${o.i}" alt="" loading="lazy"><span class="num">${pad(i + 1)}</span><span class="oc"><span class="mono">${esc(o.c)}</span><b>${esc(o.n)}</b></span></button>`).join('')}
</div></div></section>
${ctaBlock()}`;
}
const page404 = () => `<section class="section"><div class="container"><div class="empty"><div class="mono">[ 404 ]</div><h3>Страница не найдена</h3><p>Возможно, она была перемещена. Воспользуйтесь поиском или вернитесь в каталог.</p><a href="#/catalog" class="btn btn-accent">В каталог</a></div></div></section>`;

/* ---------- Router ---------- */
function route() { const h = location.hash.replace(/^#\/?/, ''); const [path, query] = h.split('?'); const parts = path.split('/').filter(Boolean).map(decodeURIComponent); return [parts[0] || '', parts[1], parts[2], new URLSearchParams(query || '')]; }
let silent = false, lastPath = '';
function navigate(hash, keep) { if (location.hash === hash) return render(keep); silent = keep; location.hash = hash; }
function render(keep) {
  const [p, a, b, params] = route(); const app = $('#app'); let html, bind;
  switch (p) {
    case '': html = pageHome(); bind = () => $('#heroSearch')?.addEventListener('submit', e => { e.preventDefault(); const v = $('#hsq').value.trim(); if (v) location.hash = '#/catalog?q=' + encodeURIComponent(v); }); break;
    case 'catalog': html = pageCatalog(a, b, params.get('q') || '', +params.get('page') || 1); bind = bindCatalog; break;
    case 'product': html = pageProduct(a, b); bind = bindProduct; break;
    case 'about': html = pageAbout(); break;
    case 'contacts': html = pageContacts(); break;
    case 'vacations': html = pageVacations(); break;
    case 'objects': html = pageObjects(); break;
    default: html = page404();
  }
  const fs = document.activeElement?.id === 'catSearch', caret = fs ? document.activeElement.selectionStart : 0;
  app.innerHTML = html;
  const cur = location.hash.split('?')[0];
  if (!keep) {
    if (cur === lastPath && p === 'catalog') { const t = $('.cat-layout'); scrollTo({top: t.getBoundingClientRect().top + scrollY - 80}); }
    else { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); scrollTo(0, 0); if (lastPath) app.focus({preventScroll: true}); }
  }
  lastPath = cur; bind && bind();
  if (fs) { const s = $('#catSearch'); s.focus(); s.setSelectionRange(caret, caret); }
  $$('#nav [data-nav]').forEach(n => { const on = n.dataset.nav === (p === 'product' ? 'catalog' : p); n.classList.toggle('active', on); on ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'); });
  const titles = {catalog: 'Каталог', about: 'О компании', contacts: 'Контакты', vacations: 'Вакансии', objects: 'Наши объекты', product: prodBy[a + '/' + b]?.n};
  document.title = (titles[p] ? titles[p] + ' — ' : '') + 'ТД Генпоставка';
  applyCity(); observe(keep);
}
window.addEventListener('hashchange', () => { const k = silent; silent = false; closeAll(true); render(k); });

/* ---------- Motion: stagger reveal (respects reduced motion) ---------- */
let io;
function observe(instant) {
  io?.disconnect();
  const els = $$('.rv:not(.in)');
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  io = new IntersectionObserver(es => { let d = 0; es.forEach(e => { if (e.isIntersecting) { e.target.style.transitionDelay = (d++ * 60) + 'ms'; e.target.classList.add('in'); io.unobserve(e.target); } }); }, {threshold: .1, rootMargin: '0px 0px -30px 0px'});
  els.forEach(e => io.observe(e));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $$('[data-count]').forEach(el => { const to = +el.dataset.count, t0 = performance.now(); const st = t => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });
}
addEventListener('scroll', () => { $('#upBtn').classList.toggle('on', scrollY > 700); }, {passive: true});
$('#upBtn').addEventListener('click', () => scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}));

/* ---------- Static parts ---------- */
$('#mega').innerHTML = ORDER.map((s, i) => { const c = catBy[s]; return `<a href="#/catalog/${c.slug}"><span class="n">${pad(i + 1)}</span><img src="${c.img}" alt=""><span><b>${esc(c.name)}</b><small>${c.count} SKU</small></span></a>`; }).join('');
$('#fCats').innerHTML = ORDER.map(s => `<li><a href="#/catalog/${s}">${esc(catBy[s].name)}</a></li>`).join('');
$('#fOffices').innerHTML = Object.values(CITIES).map(c => `<div class="f-office"><b>${c.name}</b>${c.addr.replace(/^г\. [^,]+, /, '')}<br><a href="tel:${c.telRaw}">${c.tel}</a></div>`).join('');
$('#year').textContent = new Date().getFullYear();
$('#burger').addEventListener('click', () => {
  $('#menuDrawer').innerHTML = `<div class="d-head"><a href="#/" class="logo" data-close-all><span class="logo-mark">ГП</span><span class="logo-text"><strong>ГЕНПОСТАВКА</strong></span></a><button class="icon-btn" data-close-all aria-label="Закрыть меню">${ic('x')}</button></div>
  <nav class="d-body m-nav" aria-label="Мобильное меню">${[['#/', 'Главная'], ['#/catalog', 'Каталог'], ['#/about', 'О компании'], ['#/objects', 'Объекты'], ['#/vacations', 'Вакансии'], ['#/contacts', 'Контакты']].map(([h, t], i) => `<a href="${h}"><span class="mono">${pad(i)}</span>${t}${ic('right')}</a>`).join('')}</nav>
  <div class="d-foot"><span class="label" style="display:block;margin-bottom:10px">Город</span><div style="display:flex;margin-bottom:14px">${Object.entries(CITIES).map(([k, c]) => `<button class="btn btn-sm ${k === city ? 'btn-ink' : 'btn-line'}" data-mc="${k}" style="flex:1;margin-left:-1.5px">${c.name}</button>`).join('')}</div>
  <a class="btn btn-accent btn-block" data-city="tel-link">${ic('phone')} <span data-city="tel"></span></a></div>`;
  applyCity(); openDrawer('menuDrawer');
});
$('#menuDrawer').addEventListener('click', e => { const mc = e.target.closest('[data-mc]'); if (mc) { city = mc.dataset.mc; store.set('gp2_city', city); applyCity(); $$('[data-mc]').forEach(b => { b.classList.toggle('btn-ink', b === mc); b.classList.toggle('btn-line', b !== mc); }); } });

applyTheme(); saveCart(); render();
})();
