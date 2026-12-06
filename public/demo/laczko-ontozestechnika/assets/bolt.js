/* Laczkó Öntözéstechnika – bemutató webáruház (kitalált cég). Hash-alapú útválasztás, kosár localStorage-ban.
   Semmilyen adat nem megy el sehova: a rendelés a böngészőben marad. */
(function () {
  'use strict';
  var ALAP = '/demo/laczko-ontozestechnika/assets/termek/';
  var KAT = window.KATEGORIAK, T = window.TERMEKEK;
  var INGYENES = 40000, UTANVET = 490;
  var SZALLITAS = {
    futar: { nev: 'Házhozszállítás futárral', dij: 2290, le: 'Kézbesítés munkanapokon 8 és 17 óra között, a futár előtte SMS-t küld.' },
    automata: { nev: 'Csomagautomata', dij: 1490, le: 'Átvétel a választott automatából, a kódot SMS-ben kapja meg. Legfeljebb 60 × 40 × 40 cm, 20 kg.' },
    szemelyes: { nev: 'Személyes átvétel Szentesen', dij: 0, le: '6600 Szentes, Kertész utca 27., hétfő–péntek 7:30–16:30.' }
  };
  var FIZETES = {
    utalas: { nev: 'Előre utalás', le: 'A rendelés után megadjuk a számlaszámot és a közleményt. A csomagot az összeg beérkezése után adjuk fel.' },
    utanvet: { nev: 'Utánvét', le: 'Fizetés készpénzzel vagy bankkártyával a futárnál, illetve az automatánál.', dij: UTANVET },
    bolt: { nev: 'Fizetés átvételkor a boltban', le: 'Készpénz vagy bankkártya a szentesi üzletben, átvételkor.' }
  };

  /* ── segédek ── */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var nf = new Intl.NumberFormat('hu-HU');
  function ft(n) { return nf.format(Math.round(n)) + ' Ft'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function tomor(s) { return norm(s).replace(/[^a-z0-9]/g, ''); }
  function olvas(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function ir(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privát ablakban nincs tároló */ } }
  function kep(p, meret) { return ALAP + (meret || 'k') + '/' + p.kep + '.webp'; }

  var TID = {}, VKOD = {};
  T.forEach(function (p) { TID[p.id] = p; p.v.forEach(function (v) { VKOD[v.c] = { p: p, v: v }; }); });
  function katNev(id) { for (var i = 0; i < KAT.length; i++) if (KAT[i].id === id) return KAT[i]; return null; }
  function minAr(p) { return Math.min.apply(null, p.v.map(function (v) { return v.ar; })); }
  function vanRaktaron(p) { return p.v.some(function (v) { return v.k > 0; }); }

  /* ── munkanapok (hétvége és magyar munkaszüneti napok nélkül) ── */
  function husvet(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      ho = Math.floor((h + l - 7 * m + 114) / 31), nap = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, ho - 1, nap);
  }
  var unnepCache = {};
  function unnepek(y) {
    if (unnepCache[y]) return unnepCache[y];
    var s = {};
    ['01-01', '03-15', '05-01', '08-20', '10-23', '11-01', '12-24', '12-25', '12-26'].forEach(function (x) { s[y + '-' + x] = 1; });
    var h = husvet(y);
    [-2, 1, 50].forEach(function (d) { var x = new Date(h); x.setDate(x.getDate() + d); s[iso(x)] = 1; });
    return (unnepCache[y] = s);
  }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function munkanap(d) { var w = d.getDay(); return w !== 0 && w !== 6 && !unnepek(d.getFullYear())[iso(d)]; }
  function kovMunkanap(d) { var x = new Date(d); x.setHours(12, 0, 0, 0); do { x.setDate(x.getDate() + 1); } while (!munkanap(x)); return x; }
  function plusMunkanap(d, n) { var x = new Date(d); for (var i = 0; i < n; i++) x = kovMunkanap(x); return x; }
  var HONAP = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
  var NAP = ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'];
  function datum(d, napTal) { return HONAP[d.getMonth()] + ' ' + d.getDate() + '.' + (napTal === false ? '' : ', ' + NAP[d.getDay()]); }
  function datumEv(d) { return d.getFullYear() + '. ' + datum(d, false); }
  function feladas(most, fiz) {
    var x = new Date(most);
    var d = munkanap(x) && x.getHours() < 13 ? x : kovMunkanap(x);
    if (fiz === 'utalas') d = kovMunkanap(d);
    return d;
  }
  /* várható kézbesítés / átvétel: [tól, ig] */
  function becsles(szall, fiz, most) {
    most = most || new Date();
    if (szall === 'szemelyes') {
      var kesz = fiz === 'utalas' ? kovMunkanap(feladas(most, 'bolt')) : (munkanap(most) && most.getHours() < 12 ? most : kovMunkanap(most));
      return [kesz, kesz];
    }
    var f = feladas(most, fiz);
    return szall === 'futar' ? [kovMunkanap(f), plusMunkanap(f, 2)] : [kovMunkanap(f), plusMunkanap(f, 2)];
  }
  function becslesSzoveg(szall, fiz, most) {
    var b = becsles(szall, fiz, most);
    if (szall === 'szemelyes') {
      var ma = iso(b[0]) === iso(most || new Date());
      return (ma ? 'ma, ' : '') + datum(b[0]) + (ma ? ' 15:00-tól' : ' 10:00-tól');
    }
    return datum(b[0]) + ' – ' + datum(b[1]);
  }
  function beerkezes(kod) { var h = 0; for (var i = 0; i < kod.length; i++) h = (h * 31 + kod.charCodeAt(i)) % 997; return plusMunkanap(new Date(), 6 + (h % 8)); }

  function keszletHTML(v, hosszu) {
    if (v.k <= 0) return '<span class="keszlet nincs">Elfogyott</span>' + (hosszu ? '<span>Várható beérkezés: ' + datum(beerkezes(v.c)) + '</span>' : '');
    if (v.k <= 5) return '<span class="keszlet keves">Raktáron, ' + v.k + ' db</span>';
    return '<span class="keszlet ok">Raktáron' + (hosszu ? ', ' + (v.k > 50 ? '50 db felett' : v.k + ' db') : '') + '</span>';
  }

  /* ── kosár ── */
  var kosar = olvas('laczko-kosar', []).filter(function (s) { return VKOD[s.c] && s.q > 0; });
  var allapot = olvas('laczko-allapot', { szall: 'futar', fiz: 'utalas' });
  if (!SZALLITAS[allapot.szall]) allapot.szall = 'futar';
  if (!FIZETES[allapot.fiz]) allapot.fiz = 'utalas';
  function ment() { ir('laczko-kosar', kosar); ir('laczko-allapot', allapot); }
  function sor(c) { for (var i = 0; i < kosar.length; i++) if (kosar[i].c === c) return kosar[i]; return null; }
  function darab() { return kosar.reduce(function (a, s) { return a + s.q; }, 0); }
  function reszosszeg() { return kosar.reduce(function (a, s) { return a + VKOD[s.c].v.ar * s.q; }, 0); }
  function automataOk() { return kosar.every(function (s) { return !VKOD[s.c].v.a; }); }
  function ervenyesit() {
    if (allapot.szall === 'automata' && !automataOk()) allapot.szall = 'futar';
    if (allapot.fiz === 'bolt' && allapot.szall !== 'szemelyes') allapot.fiz = 'utalas';
    if (allapot.fiz === 'utanvet' && allapot.szall === 'szemelyes') allapot.fiz = 'bolt';
  }
  function szallDij(szall) {
    szall = szall || allapot.szall;
    if (szall === 'szemelyes') return 0;
    return reszosszeg() >= INGYENES ? 0 : SZALLITAS[szall].dij;
  }
  function fizDij() { return allapot.fiz === 'utanvet' ? UTANVET : 0; }
  function vegosszeg() { return reszosszeg() + szallDij() + fizDij(); }
  function kosarba(c, q) {
    var x = VKOD[c]; if (!x || x.v.k <= 0) return false;
    var s = sor(c), uj = (s ? s.q : 0) + q;
    if (uj > x.v.k) { uj = x.v.k; ertesit('Raktáron ' + x.v.k + ' db van ebből a tételből, ennyi került a kosárba.'); }
    if (s) s.q = uj; else kosar.push({ c: c, q: uj });
    valtozott(); return true;
  }
  function allit(c, q) {
    var s = sor(c), x = VKOD[c]; if (!s) return;
    q = Math.max(1, Math.min(q || 1, x.v.k));
    s.q = q; valtozott();
  }
  function torol(c) { kosar = kosar.filter(function (s) { return s.c !== c; }); valtozott(); }
  /* a felület frissítése a következő körben: egy éppen fókuszban lévő mennyiségmező cseréje
     különben a blur közben kiváltott újabb change eseménnyel ütközne */
  var utemezve = false;
  function valtozott() {
    ervenyesit(); ment(); fejKosar();
    if (utemezve) return;
    utemezve = true;
    setTimeout(function () {
      utemezve = false; fiokRajz();
      var r = utvonal();
      if (r[0] === 'kosar') rajz();
      if (r[0] === 'penztar') { if (!kosar.length) rajz(); else penztarFrissit(); }
    }, 0);
  }

  /* ── fejléc, menü, fiók ── */
  function fejKosar() {
    var d = darab(), e = $('#kosarDb');
    e.textContent = d; e.classList.toggle('nulla', d === 0);
    $('#kosarOssz').innerHTML = ft(reszosszeg()) + '<small>Kosár, ' + d + ' db</small>';
    $('#kosarGomb').setAttribute('aria-label', 'Kosár megnyitása, ' + d + ' termék');
  }
  function navRajz() {
    $('#katSav').innerHTML = KAT.map(function (k) { return '<a href="#/kategoria/' + k.id + '" data-kat="' + k.id + '">' + esc(k.nev) + '</a>'; }).join('') +
      '<span class="sp"></span><a href="#/szallitas" data-kat="szallitas">Szállítás és átvétel</a>';
    $('#mobNav').innerHTML = KAT.map(function (k) { return '<a href="#/kategoria/' + k.id + '">' + esc(k.nev) + '</a>'; }).join('') +
      '<div class="cim">Vásárlás</div><a class="kis" href="#/kosar">Kosár</a><a class="kis" href="#/szallitas">Szállítás és átvétel</a><a class="kis" href="#/kapcsolat">Kapcsolat, nyitvatartás</a><a class="kis" href="#/info/aszf">ÁSZF</a><a class="kis" href="#/info/adatkezeles">Adatkezelés</a>';
    $('#labKat').innerHTML = KAT.map(function (k) { return '<a href="#/kategoria/' + k.id + '">' + esc(k.nev) + '</a>'; }).join('');
    $('#ev').textContent = new Date().getFullYear();
  }
  var nyitott = null;
  function nyit(id) {
    zar(); nyitott = id; var el = $('#' + id);
    el.classList.add('nyitva'); el.setAttribute('aria-hidden', 'false');
    $('#reteg').classList.add('lat'); document.body.classList.add('zarva');
    if (id === 'mobmenu') $('#burger').setAttribute('aria-expanded', 'true');
    var f = $('.x', el); if (f) f.focus();
  }
  function zar() {
    if (!nyitott) return;
    var el = $('#' + nyitott); el.classList.remove('nyitva'); el.setAttribute('aria-hidden', 'true');
    $('#reteg').classList.remove('lat'); document.body.classList.remove('zarva');
    $('#burger').setAttribute('aria-expanded', 'false'); nyitott = null;
  }
  function csikHTML() {
    var r = reszosszeg(), hiany = INGYENES - r, pct = Math.min(100, r / INGYENES * 100);
    return '<div><div class="csik-sz">' + (hiany > 0 ? 'Még <b>' + ft(hiany) + '</b> hiányzik az ingyenes szállításhoz (futár, csomagautomata).' : 'A rendelés ingyenes szállítással megy, futárral és csomagautomatába is.') +
      '</div><div class="csik" role="progressbar" aria-valuemin="0" aria-valuemax="' + INGYENES + '" aria-valuenow="' + Math.min(r, INGYENES) + '"><i style="width:' + pct.toFixed(1) + '%"></i></div></div>';
  }
  function mennyHTML(s, x) {
    return '<div class="menny" data-sor="' + s.c + '"><button type="button" data-m="-1" aria-label="Eggyel kevesebb"' + (s.q <= 1 ? ' disabled' : '') + '>−</button>' +
      '<input type="number" inputmode="numeric" min="1" max="' + x.v.k + '" value="' + s.q + '" aria-label="Mennyiség">' +
      '<button type="button" data-m="1" aria-label="Eggyel több"' + (s.q >= x.v.k ? ' disabled' : '') + '>+</button></div>';
  }
  var utolsoUzenet = '';
  function fiokRajz(uzenet) {
    if (uzenet !== undefined) utolsoUzenet = uzenet;
    $('#fiokCim').textContent = 'Kosár (' + darab() + ')';
    if (!kosar.length) {
      $('#fiokTorzs').innerHTML = '<p style="padding:24px 0;color:var(--ink2)">A kosár üres.</p>';
      $('#fiokLab').innerHTML = '<a class="gomb vonal teljes" href="#/" data-bezar>Vissza a termékekhez</a>';
      return;
    }
    $('#fiokTorzs').innerHTML = (utolsoUzenet ? '<p class="uzenet" style="margin:14px 0 4px">' + esc(utolsoUzenet) + '</p>' : '') + kosar.map(function (s) {
      var x = VKOD[s.c];
      return '<div class="ftetel" data-tetel="' + s.c + '"><img src="' + kep(x.p) + '" alt="" width="64" height="64"><div>' +
        '<div class="n"><a href="#/termek/' + x.p.id + '/' + s.c + '">' + esc(x.p.nev) + '</a></div>' +
        '<div class="v">' + esc(x.v.l) + ' · <span class="mono">' + s.c + '</span></div>' +
        '<div class="v">' + ft(x.v.ar) + ' / ' + x.p.egys + '</div>' +
        '<div class="s">' + mennyHTML(s, x) + '<b>' + ft(x.v.ar * s.q) + '</b></div>' +
        '<button class="torol" type="button" data-torol="' + s.c + '">Eltávolítás</button></div></div>';
    }).join('');
    $('#fiokLab').innerHTML = csikHTML() + '<div class="sor"><span>Részösszeg (bruttó)</span><b>' + ft(reszosszeg()) + '</b></div>' +
      '<div class="halv">A szállítási díjat a kosárban és a pénztárban számoljuk.</div>' +
      '<div class="gombsor"><a class="gomb vonal" href="#/kosar" data-bezar>Kosár</a><a class="gomb" href="#/penztar" data-bezar>Tovább a pénztárhoz</a></div>';
  }
  var ertTimer;
  function ertesit(s) { var e = $('#ertesites'); e.textContent = s; e.classList.add('lat'); clearTimeout(ertTimer); ertTimer = setTimeout(function () { e.classList.remove('lat'); }, 2600); }

  /* ── kártya ── */
  function kartya(p) {
    var egy = p.v.length === 1, v0 = p.v[0], van = vanRaktaron(p);
    var kodok = '<span class="mono">' + v0.c + '</span>' + (egy ? '' : ' és ' + (p.v.length - 1) + ' további');
    return '<article class="kartya" data-termek="' + p.id + '"><a class="kep" href="#/termek/' + p.id + '"><img src="' + kep(p) + '" alt="' + esc(p.nev) + '" loading="lazy" width="480" height="480">' +
      (van ? '' : '<span class="cimke nincs">Elfogyott</span>') + '</a><div class="kt">' +
      '<a class="nev" href="#/termek/' + p.id + '">' + esc(p.nev) + '</a>' +
      '<div class="kod">' + kodok + '</div>' +
      (van ? (egy ? keszletHTML(v0) : '<span class="keszlet ok">Raktáron</span>') : '<span class="keszlet nincs">Jelenleg nem rendelhető</span>') +
      '<div class="ar"><b>' + ft(minAr(p)) + '</b>' + (egy || p.v.every(function (v) { return v.ar === v0.ar; }) ? '' : '-tól') + ' / ' + p.egys + '</div>' +
      (egy ? (v0.k > 0 ? '<button class="gomb kicsi" type="button" data-kosarba="' + v0.c + '">Kosárba</button>' : '<a class="gomb vonal kicsi" href="#/termek/' + p.id + '">Részletek</a>')
        : '<a class="gomb vonal kicsi" href="#/termek/' + p.id + '">Változatok (' + p.v.length + ')</a>') +
      '</div></article>';
  }

  /* ── útválasztás ── */
  function utvonal() { return (location.hash || '#/').replace(/^#\/?/, '').split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }); }
  var elozoKulcs = '';
  function rajz() {
    var r = utvonal(), fo = r[0] || '', m = $('#tartalom'), h = '';
    zar(); javaslatZar();
    var kulcs = fo + '/' + (r[1] || '');
    document.title = 'Laczkó Öntözéstechnika – öntözéstechnikai webáruház | ProjectEdge demó';
    if (fo === '') h = fooldal();
    else if (fo === 'kategoria' && katNev(r[1])) h = kategoria(r[1]);
    else if (fo === 'kereses') h = kereses(r.slice(1).join('/'));
    else if (fo === 'termek' && TID[r[1]]) h = termek(TID[r[1]], r[2]);
    else if (fo === 'kosar') h = kosarOldal();
    else if (fo === 'penztar') h = penztar();
    else if (fo === 'rendeles') h = visszaigazolas(r[1]);
    else if (fo === 'szallitas') h = szallitasOldal();
    else if (fo === 'kapcsolat') h = kapcsolat();
    else if (fo === 'info') h = info(r[1]);
    else h = '<div class="wrap info" style="padding-top:32px"><h1>Az oldal nem található</h1><p>A keresett oldal nincs meg. <a href="#/">Vissza a főoldalra</a></p></div>';
    m.innerHTML = h;
    $$('#katSav a').forEach(function (a) {
      var k = a.getAttribute('data-kat'), on = (fo === 'kategoria' && r[1] === k) || (fo === 'szallitas' && k === 'szallitas') || (fo === 'termek' && TID[r[1]] && TID[r[1]].kat === k);
      a.classList.toggle('on', !!on);
    });
    if (fo === 'kategoria' || fo === 'kereses') listaFrissit();
    if (fo === 'penztar' && kosar.length) penztarIndit();
    if (kulcs !== elozoKulcs) { window.scrollTo(0, 0); elozoKulcs = kulcs; }
    var q = fo === 'kereses' ? r.slice(1).join('/') : '';
    if (document.activeElement !== $('#kereses')) $('#kereses').value = q;
  }

  /* ── főoldal ── */
  function fooldal() {
    var most = new Date();
    var nyitva = [['Hétfő–péntek', '7:30–16:30'], ['Szombat', most.getMonth() >= 2 && most.getMonth() <= 9 ? '8:00–12:00' : 'zárva (március–október: 8:00–12:00)'], ['Vasárnap', 'zárva']];
    var maSor = most.getDay() === 0 ? 2 : most.getDay() === 6 ? 1 : 0;
    return '<div class="wrap">' +
      '<section class="szakasz" style="padding-top:24px"><div class="tudnivalo">' +
      '<div><b>Ingyenes szállítás 40 000 Ft felett</b>futárral és csomagautomatába</div>' +
      '<div><b>Feladás 13 óráig aznap</b>raktáron lévő termékeknél, munkanapokon</div>' +
      '<div><b>Személyes átvétel Szentesen</b>Kertész utca 27., díjmentesen</div></div></section>' +
      '<section class="szakasz" style="padding-top:4px"><div class="szakasz-fej"><h2>Kategóriák</h2></div><div class="katok">' +
      KAT.map(function (k) {
        var n = T.filter(function (p) { return p.kat === k.id; }).length;
        return '<a class="kat" href="#/kategoria/' + k.id + '"><span class="kk"><img src="' + ALAP + 'k/' + k.kep + '.webp" alt="" width="480" height="480"></span><span class="kn">' + esc(k.nev) + '<small>' + n + ' termék</small></span></a>';
      }).join('') + '</div></section>' +
      '<section class="szakasz" style="padding-top:8px"><div class="szakasz-fej"><h2>Kiemelt termékek</h2><a href="#/kategoria/csepegteto">Összes termék kategóriánként</a></div><div class="racs">' +
      window.KIEMELT.map(function (id) { return kartya(TID[id]); }).join('') + '</div></section>' +
      '<section class="szakasz" id="szallitas"><div class="szakasz-fej"><h2>Szállítás és átvétel</h2><a href="#/szallitas">Részletes feltételek</a></div><div class="szall-racs">' +
      ['futar', 'automata', 'szemelyes'].map(function (k) {
        var s = SZALLITAS[k];
        return '<div class="doboz"><h3>' + s.nev + '</h3><p>' + s.le + '</p><div class="ar">' + (s.dij ? ft(s.dij) : 'Díjmentes') +
          '<small>' + (k === 'szemelyes' ? 'Átvehető: ' + becslesSzoveg('szemelyes', 'bolt') : (s.dij ? '40 000 Ft felett díjmentes. ' : '') + 'Ma leadott rendelésnél: ' + becslesSzoveg(k, 'utanvet')) + '</small></div></div>';
      }).join('') + '</div></section>' +
      '<section class="szakasz"><div class="ketoszlop"><div class="doboz"><h2>Anyaglista öntözőrendszerhez</h2>' +
      '<p style="color:var(--ink2)">Ha kerti öntözőrendszert épít, küldje el a kert vázlatát a méretekkel, a vízóra átmérőjét és a mért vízhozamot. Ezek alapján zónákra bontott anyaglistát és tételes árajánlatot küldünk, amelyet a webáruházban vagy a boltban rendelhet meg.</p>' +
      '<p style="margin-top:12px"><a class="gomb vonal" href="#/kapcsolat">Elérhetőségek</a></p></div>' +
      '<div class="doboz"><h2>Bolt és raktár, Szentes</h2><p style="color:var(--ink2);margin-bottom:10px">6600 Szentes, Kertész utca 27. Parkolás az udvarban, a KPE csövek és a tekercsek a raktárból adhatók ki.</p>' +
      '<table class="nyitvatartas">' + nyitva.map(function (n, i) { return '<tr' + (i === maSor ? ' class="ma"' : '') + '><td>' + n[0] + '</td><td>' + n[1] + '</td></tr>'; }).join('') + '</table></div></div></section>' +
      '</div>';
  }

  /* ── kategória és keresés ── */
  var szurok = {};
  function szuroAll(kulcs) { return szurok[kulcs] || (szurok[kulcs] = { m: [], t: [], raktar: false, rend: 'ajanlott', nyitva: false }); }
  function keres(q) {
    var sz = norm(q).split(/\s+/).filter(Boolean);
    if (!sz.length) return [];
    return T.map(function (p) {
      var szoveg = norm([p.nev, p.tipus, katNev(p.kat).nev, p.v.map(function (v) { return v.c + ' ' + v.l; }).join(' ')].join(' '));
      var tom = tomor(szoveg);
      var ok = sz.every(function (s) { return szoveg.indexOf(s) >= 0 || (tomor(s) && tom.indexOf(tomor(s)) >= 0); });
      if (!ok) return null;
      var kod = null;
      p.v.forEach(function (v) { if (!kod && sz.some(function (s) { return tomor(s).length >= 2 && tomor(v.c).indexOf(tomor(s)) >= 0; })) kod = v.c; });
      return { p: p, kod: kod, pont: (norm(p.nev).indexOf(sz[0]) === 0 ? 2 : 0) + (kod ? 3 : 0) };
    }).filter(Boolean).sort(function (a, b) { return b.pont - a.pont; });
  }
  function listaVaz(cim, le, kulcs, morzsa) {
    var s = szuroAll(kulcs);
    return '<div class="wrap"><div class="morzsa">' + morzsa + '</div><div class="lista-fej"><div><h1>' + cim + '</h1>' + (le ? '<p>' + le + '</p>' : '') + '</div></div>' +
      '<div class="lista" data-lista="' + esc(kulcs) + '"><aside class="szurok' + (s.nyitva ? ' nyitva' : '') + '" id="szurok" aria-label="Szűrők"></aside><div>' +
      '<div class="eszkoz"><button class="gomb vonal kicsi szuro-gomb" type="button" id="szuroGomb" aria-controls="szurok">Szűrők</button><span id="talalat" class="halv"></span>' +
      '<label>Rendezés <select id="rendezes"><option value="ajanlott">Ajánlott sorrend</option><option value="ar-n">Ár szerint növekvő</option><option value="ar-c">Ár szerint csökkenő</option><option value="nev">Név szerint (A–Z)</option></select></label></div>' +
      '<div class="racs" id="racs"></div></div></div></div>';
  }
  function kategoria(id) {
    var k = katNev(id);
    return listaVaz(esc(k.nev), esc(k.le), 'k:' + id, '<a href="#/">Főoldal</a><span>›</span>' + esc(k.nev));
  }
  function kereses(q) {
    return listaVaz(q ? 'Keresés: „' + esc(q) + '”' : 'Keresés', q ? '' : 'Írjon be terméknevet vagy cikkszámot a fenti keresőmezőbe.', 's:' + q, '<a href="#/">Főoldal</a><span>›</span>Keresés');
  }
  function listaTermekek(kulcs) {
    if (kulcs.indexOf('k:') === 0) { var id = kulcs.slice(2); return T.filter(function (p) { return p.kat === id; }); }
    return keres(kulcs.slice(2)).map(function (x) { return x.p; });
  }
  function listaFrissit() {
    var l = $('[data-lista]'); if (!l) return;
    var kulcs = l.getAttribute('data-lista'), s = szuroAll(kulcs), mind = listaTermekek(kulcs);
    var meretek = [], tipusok = [];
    mind.forEach(function (p) {
      if (tipusok.indexOf(p.tipus) < 0) tipusok.push(p.tipus);
      p.v.forEach(function (v) { if (v.m && meretek.indexOf(v.m) < 0) meretek.push(v.m); });
    });
    var sorrend = ['1/4"', '1/2"', '3/4"', '1"', '1 1/2"', '4 mm', '16 mm', '25 mm', '32 mm', '40 mm'];
    meretek.sort(function (a, b) { return sorrend.indexOf(a) - sorrend.indexOf(b); });
    s.m = s.m.filter(function (x) { return meretek.indexOf(x) >= 0; });
    s.t = s.t.filter(function (x) { return tipusok.indexOf(x) >= 0; });
    function illik(p, kihagy) {
      if (kihagy !== 't' && s.t.length && s.t.indexOf(p.tipus) < 0) return false;
      var vs = p.v.filter(function (v) { return (kihagy === 'm' || !s.m.length || s.m.indexOf(v.m) >= 0) && (kihagy === 'r' || !s.raktar || v.k > 0); });
      return vs.length > 0;
    }
    var lat = mind.filter(function (p) { return illik(p); });
    var r = s.rend;
    if (r === 'ar-n') lat.sort(function (a, b) { return minAr(a) - minAr(b); });
    else if (r === 'ar-c') lat.sort(function (a, b) { return minAr(b) - minAr(a); });
    else if (r === 'nev') lat.sort(function (a, b) { return a.nev.localeCompare(b.nev, 'hu'); });
    function pipa(cs, ertek, db, on) { return '<label class="pipa"><input type="checkbox" data-szuro="' + cs + '" value="' + esc(ertek) + '"' + (on ? ' checked' : '') + '>' + esc(ertek) + '<small>' + db + '</small></label>'; }
    var h = '';
    if (meretek.length > 1) h += '<div class="szuro-cs"><h3>Méret, csatlakozás</h3>' + meretek.map(function (m) {
      var db = mind.filter(function (p) { return illik(p, 'm') && p.v.some(function (v) { return v.m === m && (!s.raktar || v.k > 0); }); }).length;
      return pipa('m', m, db, s.m.indexOf(m) >= 0);
    }).join('') + '</div>';
    if (tipusok.length > 1) h += '<div class="szuro-cs"><h3>Típus</h3>' + tipusok.map(function (t) {
      var db = mind.filter(function (p) { return p.tipus === t && illik(p, 't'); }).length;
      return pipa('t', t, db, s.t.indexOf(t) >= 0);
    }).join('') + '</div>';
    h += '<div class="szuro-cs"><h3>Készlet</h3><label class="pipa"><input type="checkbox" data-szuro="r"' + (s.raktar ? ' checked' : '') + '>Csak raktáron lévő</label></div>';
    if (s.m.length || s.t.length || s.raktar) h += '<div class="szuro-cs"><button class="torol" type="button" data-szuro-torol>Szűrők törlése</button></div>';
    $('#szurok').innerHTML = mind.length ? h : '';
    $('#rendezes').value = r;
    var aktiv = s.m.length + s.t.length + (s.raktar ? 1 : 0);
    $('#szuroGomb').textContent = 'Szűrők' + (aktiv ? ' (' + aktiv + ')' : '');
    $('#talalat').textContent = lat.length + ' termék';
    $('#racs').innerHTML = lat.length ? lat.map(kartya).join('') : '<div class="nincs-talalat" style="grid-column:1/-1">' + (mind.length ? 'A beállított szűrőkkel nincs találat.' : 'Nincs a keresésnek megfelelő termék. Próbálja cikkszámmal vagy rövidebb szóval, például „könyök” vagy „KPE25”.') + '</div>';
  }

  /* ── termékoldal ── */
  function termek(p, kod) {
    var x = VKOD[kod] && VKOD[kod].p === p ? VKOD[kod].v : (p.v.filter(function (v) { return v.k > 0; })[0] || p.v[0]);
    var k = katNev(p.kat);
    document.title = p.nev + ' – Laczkó Öntözéstechnika | ProjectEdge demó';
    var spec = p.sp.slice();
    (x.sp || []).forEach(function (s) { var i = -1; spec.forEach(function (o, j) { if (o[0] === s[0]) i = j; }); if (i >= 0) spec[i] = s; else spec.push(s); });
    var netto = Math.round(x.ar / 1.27);
    var rel = (p.rel || []).map(function (id) { return TID[id]; }).filter(Boolean);
    return '<div class="wrap"><div class="morzsa"><a href="#/">Főoldal</a><span>›</span><a href="#/kategoria/' + k.id + '">' + esc(k.nev) + '</a><span>›</span>' + esc(p.nev) + '</div>' +
      '<div class="termek" data-termekoldal="' + p.id + '"><div class="tkep"><img src="' + kep(p, 'n') + '" alt="' + esc(p.nev) + '" width="1000" height="1000"></div>' +
      '<div class="tadat"><h1>' + esc(p.nev) + '</h1><div class="kodsor">Cikkszám: <b class="mono" id="tKod">' + x.c + '</b> · ' + esc(p.tipus) + '</div>' +
      '<p class="lead">' + esc(p.le) + '</p>' +
      (p.v.length > 1 ? '<div class="valt"><h3>' + esc(p.vcim || 'Változat') + '</h3><div class="opc" role="radiogroup" aria-label="' + esc(p.vcim || 'Változat') + '">' + p.v.map(function (v) {
        return '<button type="button" role="radio" aria-checked="' + (v === x) + '" class="' + (v === x ? 'on' : '') + (v.k <= 0 ? ' el' : '') + '" data-valtozat="' + v.c + '" title="' + (v.k <= 0 ? 'Elfogyott' : ft(v.ar)) + '">' + esc(v.l) + '</button>';
      }).join('') + '</div></div>' : '') +
      '<div class="vasarlas"><div class="tar"><b id="tAr">' + ft(x.ar) + '</b><span>bruttó / ' + p.egys + '</span></div><div class="netto">nettó ' + ft(netto) + ' + 27% ÁFA</div>' +
      '<div class="kesz">' + keszletHTML(x, true) + (x.k > 0 ? '<span>Futárral: ' + becslesSzoveg('futar', 'utanvet') + '</span>' : '') +
      (x.a ? '<span>Mérete miatt csomagautomatába nem fér, futárral vagy személyes átvétellel kérhető.</span>' : '') + '</div>' +
      (x.k > 0 ? '<div class="vsor"><div class="menny nagy" id="tMenny"><button type="button" data-tm="-1" aria-label="Eggyel kevesebb">−</button><input id="tDb" type="number" inputmode="numeric" min="1" max="' + x.k + '" value="1" aria-label="Mennyiség"><button type="button" data-tm="1" aria-label="Eggyel több">+</button></div>' +
        '<button class="gomb" type="button" id="tKosarba" data-tkosarba="' + x.c + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.2l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.1"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>Kosárba</button></div>'
        : '<button class="gomb teljes" type="button" disabled>Elfogyott, jelenleg nem rendelhető</button>' + (p.v.some(function (v) { return v.k > 0; }) ? '<p class="halv" style="margin-top:8px">Más változat raktáron van, válasszon fent.</p>' : '')) +
      '</div>' +
      '<div class="tleiras"><h2>Műszaki adatok</h2><table class="mtabla"><tbody><tr><th>Cikkszám</th><td class="mono">' + x.c + '</td></tr>' + (p.v.length > 1 ? '<tr><th>' + esc(p.vcim || 'Változat') + '</th><td>' + esc(x.l) + '</td></tr>' : '') +
      spec.map(function (s) { return '<tr><th>' + esc(s[0]) + '</th><td>' + esc(s[1]) + '</td></tr>'; }).join('') + '<tr><th>Kiszerelés, egység</th><td>' + p.egys + '</td></tr></tbody></table></div>' +
      '</div></div>' +
      (rel.length ? '<section class="szakasz" style="padding-top:8px"><div class="szakasz-fej"><h2>Kapcsolódó termékek</h2></div><div class="racs">' + rel.slice(0, 4).map(kartya).join('') + '</div></section>' : '') +
      '</div>';
  }

  /* ── kosár oldal ── */
  function szallValasztoHTML(nev) {
    var aok = automataOk();
    return ['futar', 'automata', 'szemelyes'].map(function (k) {
      var s = SZALLITAS[k], tilt = k === 'automata' && !aok, d = szallDij(k);
      return '<label class="radio' + (allapot.szall === k ? ' on' : '') + (tilt ? ' tiltva' : '') + '"><input type="radio" name="' + nev + '" value="' + k + '"' + (allapot.szall === k ? ' checked' : '') + (tilt ? ' disabled' : '') + ' data-szall>' +
        '<span><b>' + s.nev + '</b><small>' + (tilt ? 'A kosárban automatába nem férő termék van (hosszú tekercs vagy nagy méret).' : s.le) + '</small><small>' + (k === 'szemelyes' ? 'Átvehető: ' : 'Várható kézbesítés: ') + becslesSzoveg(k, allapot.fiz) + '</small></span>' +
        '<span class="d">' + (d ? ft(d) : (s.dij && k !== 'szemelyes' ? '0 Ft' : 'díjmentes')) + '</span></label>';
    }).join('');
  }
  function osszesitoSorok(reszletes) {
    var h = '';
    if (reszletes) h += kosar.map(function (s) { var x = VKOD[s.c]; return '<div class="osz-tetel"><span>' + s.q + ' × ' + esc(x.p.nev) + ' <span class="halv">(' + esc(x.v.l) + ')</span></span><b>' + ft(x.v.ar * s.q) + '</b></div>'; }).join('') + '<hr>';
    var vo = vegosszeg();
    h += '<div class="sor"><span>Részösszeg</span><span id="reszOsszeg">' + ft(reszosszeg()) + '</span></div>' +
      '<div class="sor"><span>Szállítás: ' + SZALLITAS[allapot.szall].nev.toLowerCase() + '</span><span>' + (szallDij() ? ft(szallDij()) : '0 Ft') + '</span></div>' +
      (fizDij() ? '<div class="sor"><span>Utánvét díja</span><span>' + ft(fizDij()) + '</span></div>' : '') +
      '<hr><div class="sor nagy"><span>Fizetendő</span><span id="vegosszeg">' + ft(vo) + '</span></div><div class="halv">Tartalmaz ' + ft(vo - vo / 1.27) + ' ÁFA-t (27%).</div>';
    return h;
  }
  function kosarOldal() {
    if (!kosar.length) return '<div class="wrap"><div class="morzsa"><a href="#/">Főoldal</a><span>›</span>Kosár</div><h1>Kosár</h1><div class="nincs-talalat" style="margin:20px 0 48px">A kosár üres. <a href="#/">Vissza a termékekhez</a></div></div>';
    return '<div class="wrap"><div class="morzsa"><a href="#/">Főoldal</a><span>›</span>Kosár</div>' +
      '<div class="lepesek"><span class="on">1. Kosár</span><span>2. Rendelés adatai</span><span>3. Visszaigazolás</span></div>' +
      '<div class="kosar"><div><h1 style="margin-bottom:16px">Kosár</h1><div class="ktabla"><div class="ksor fejsor"><span></span><span>Termék</span><span class="jobb egys">Egységár</span><span>Mennyiség</span><span class="jobb">Összeg</span></div>' +
      kosar.map(function (s) {
        var x = VKOD[s.c];
        return '<div class="ksor" data-tetel="' + s.c + '"><img src="' + kep(x.p) + '" alt="" width="76" height="76"><div class="n"><a href="#/termek/' + x.p.id + '/' + s.c + '">' + esc(x.p.nev) + '</a>' +
          '<div>' + esc(x.v.l) + ' · <span class="mono">' + s.c + '</span></div><div>' + keszletHTML(x.v) + (x.v.a ? ' · automatába nem fér' : '') + '</div>' +
          '<button class="torol" type="button" data-torol="' + s.c + '" style="padding-left:0">Eltávolítás</button></div>' +
          '<span class="jobb egys">' + ft(x.v.ar) + '</span><span class="menny-c">' + mennyHTML(s, x) + '</span><span class="jobb osz">' + ft(x.v.ar * s.q) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="doboz" style="margin-top:20px"><h2>Szállítási mód</h2><div id="szallValaszto">' + szallValasztoHTML('kszall') + '</div></div></div>' +
      '<aside><div class="doboz osszesito"><h2>Összesítés</h2>' + csikHTML() + '<hr>' + osszesitoSorok(false) +
      '<a class="gomb teljes" href="#/penztar" id="tovabbPenztar">Tovább a pénztárhoz</a><a href="#/" style="text-align:center;font-size:15px">Vásárlás folytatása</a></div></aside></div></div>';
  }

  /* ── pénztár ── */
  function mezo(id, cim, tipus, ac, osz, kotelezo, seg, attr) {
    return '<div class="mezo ' + (osz || '') + '" data-mezo="' + id + '"><label for="' + id + '">' + cim + (kotelezo === false ? '' : ' <i aria-hidden="true">*</i>') + '</label>' +
      '<input id="' + id + '" name="' + id + '" type="' + tipus + '"' + (ac ? ' autocomplete="' + ac + '"' : '') + (attr || '') + '>' + (seg ? '<span class="seg">' + seg + '</span>' : '') + '<span class="hiba" id="' + id + '-h"></span></div>';
  }
  function penztar() {
    if (!kosar.length) return '<div class="wrap"><div class="morzsa"><a href="#/">Főoldal</a><span>›</span>Pénztár</div><h1>Rendelés adatai</h1><div class="nincs-talalat" style="margin:20px 0 48px">A kosár üres, nincs mit megrendelni. <a href="#/">Vissza a termékekhez</a></div></div>';
    return '<div class="wrap"><div class="morzsa"><a href="#/">Főoldal</a><span>›</span><a href="#/kosar">Kosár</a><span>›</span>Rendelés adatai</div>' +
      '<div class="lepesek"><span>1. Kosár</span><span class="on">2. Rendelés adatai</span><span>3. Visszaigazolás</span></div>' +
      '<div class="kosar"><form class="urlap" id="rendelesUrlap" novalidate><h1>Rendelés adatai</h1><div class="hibadoboz rejt" id="hibadoboz" role="alert"></div>' +
      '<fieldset><legend>Kapcsolattartó</legend><div class="mezok">' +
      mezo('nev', 'Név', 'text', 'name', 'f3') + mezo('email', 'E-mail-cím', 'email', 'email', 'f3') +
      mezo('tel', 'Telefonszám', 'tel', 'tel', 'f3', true, 'A futár ezen a számon keresi.', ' placeholder="+36 30 123 4567"') + '</div></fieldset>' +
      '<fieldset><legend>Számlázási adatok</legend><div class="mezok">' +
      '<div class="mezo"><label class="jelolo"><input type="checkbox" id="ceges">Cégként vásárolok, a számla cégnévre szóljon</label></div>' +
      '<div class="mezo f4 rejt" data-ceg>' + '<label for="cegnev">Cégnév <i aria-hidden="true">*</i></label><input id="cegnev" type="text" autocomplete="organization"><span class="hiba" id="cegnev-h"></span></div>' +
      '<div class="mezo f2 rejt" data-ceg><label for="adoszam">Adószám <i aria-hidden="true">*</i></label><input id="adoszam" type="text" inputmode="numeric" placeholder="12345678-1-12" maxlength="13"><span class="hiba" id="adoszam-h"></span></div>' +
      mezo('szNev', 'Számlázási név', 'text', 'name', '', true, 'Magánszemélynél a saját neve.') +
      mezo('irsz', 'Irányítószám', 'text', 'postal-code', 'f2', true, '', ' inputmode="numeric" maxlength="4"') + mezo('telepules', 'Település', 'text', 'address-level2', 'f4') +
      mezo('utca', 'Utca, házszám', 'text', 'street-address', '') + '</div></fieldset>' +
      '<fieldset><legend>Szállítás</legend><div id="pSzall">' + szallValasztoHTML('pszall') + '</div>' +
      '<div id="szallCim" style="margin-top:16px"><label class="jelolo"><input type="checkbox" id="ugyanaz" checked>A szállítási cím megegyezik a számlázási címmel</label>' +
      '<div class="mezok rejt" id="szallMezok" style="margin-top:14px">' + mezo('szaNev', 'Címzett neve', 'text', 'shipping name', 'f3') + mezo('szaIrsz', 'Irányítószám', 'text', 'shipping postal-code', 'f2', true, '', ' inputmode="numeric" maxlength="4"') +
      mezo('szaTelep', 'Település', 'text', 'shipping address-level2', 'f4') + mezo('szaUtca', 'Utca, házszám', 'text', 'shipping street-address', '') + '</div></div>' +
      '<div id="automataBlokk" class="mezok rejt" style="margin-top:16px"><div class="mezo" data-mezo="automata"><label for="automata">Csomagautomata <i aria-hidden="true">*</i></label><select id="automata"></select><span class="seg">A számlázási település alapján listázzuk az automatákat.</span><span class="hiba" id="automata-h"></span></div></div>' +
      '<div id="boltBlokk" class="boltinfo rejt" style="margin-top:16px"></div></fieldset>' +
      '<fieldset><legend>Fizetés</legend><div id="pFiz"></div><p class="megjegyzes" style="margin-top:10px">Bankkártyás online fizetés nincs; kártyával a futárnál vagy a boltban fizethet.</p></fieldset>' +
      '<fieldset><legend>Megjegyzés</legend><div class="mezok"><div class="mezo"><label for="megj">Megjegyzés a rendeléshez</label><textarea id="megj" maxlength="500" placeholder="Például kapukód, kézbesítési kérés"></textarea></div></div></fieldset>' +
      '<div class="mezo" data-mezo="aszf" id="aszfMezo"><label class="jelolo"><input type="checkbox" id="aszf"><span>Elolvastam és elfogadom az <a href="#/info/aszf" target="_self">általános szerződési feltételeket</a> és az <a href="#/info/adatkezeles">adatkezelési tájékoztatót</a>.</span></label><div class="jelolo-hiba" id="aszf-h">A rendeléshez el kell fogadnia a feltételeket.</div></div>' +
      '<div class="demo-megj">Bemutató oldal: a rendelés nem kerül elküldésre, fizetés nem történik, e-mail nem megy ki. Az adatok csak ebben a böngészőben maradnak.</div>' +
      '<button class="gomb" type="submit" id="rendelesGomb" style="height:52px;font-size:17px">Megrendelés fizetési kötelezettséggel</button></form>' +
      '<aside><div class="doboz osszesito" id="pOsszesito"></div></aside></div></div>';
  }
  function penztarIndit() {
    var urlap = $('#rendelesUrlap');
    var piszkozat = olvas('laczko-piszkozat', {});
    Object.keys(piszkozat).forEach(function (k) { var el = $('#' + k); if (el && el.type !== 'checkbox') el.value = piszkozat[k]; else if (el) el.checked = !!piszkozat[k]; });
    $('#ceges').checked && $$('[data-ceg]').forEach(function (e) { e.classList.remove('rejt'); });
    urlap.addEventListener('input', function (e) {
      var d = {}; $$('input,select,textarea', urlap).forEach(function (el) { if (el.id && el.type !== 'radio' && el.id !== 'aszf') d[el.id] = el.type === 'checkbox' ? el.checked : el.value; });
      ir('laczko-piszkozat', d);
      if (urlap.dataset.probalt) ellenoriz(false);
      if (e.target.id === 'telepules' || e.target.id === 'irsz') automataLista();
    });
    urlap.addEventListener('change', function (e) {
      var t = e.target;
      if (t.id === 'ceges') $$('[data-ceg]').forEach(function (x) { x.classList.toggle('rejt', !t.checked); });
      if (t.id === 'ugyanaz') $('#szallMezok').classList.toggle('rejt', t.checked);
      if (t.name === 'pfiz') { allapot.fiz = t.value; ment(); penztarFrissit(); }
      if (urlap.dataset.probalt) ellenoriz(false);
    });
    urlap.addEventListener('submit', function (e) {
      e.preventDefault(); urlap.dataset.probalt = '1';
      var hibak = ellenoriz(true);
      if (hibak) return;
      rendel();
    });
    $('#szallMezok').classList.toggle('rejt', $('#ugyanaz').checked);
    automataLista();
    penztarFrissit();
  }
  function automataLista() {
    var sel = $('#automata'); if (!sel) return;
    var t = ($('#telepules').value || '').trim(), elozo = sel.value;
    if (!t) { sel.innerHTML = '<option value="">Előbb adja meg a települést a számlázási adatoknál</option>'; return; }
    var T2 = t.charAt(0).toUpperCase() + t.slice(1);
    var lista = [T2 + ', posta melletti automata', T2 + ', vasútállomás', T2 + ', áruház parkoló', T2 + ', benzinkút'];
    sel.innerHTML = '<option value="">Válasszon automatát</option>' + lista.map(function (x) { return '<option' + (x === elozo ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('');
  }
  function penztarFrissit() {
    if (!$('#rendelesUrlap')) return;
    ervenyesit();
    $('#pSzall').innerHTML = szallValasztoHTML('pszall');
    var sz = allapot.szall;
    $('#szallCim').classList.toggle('rejt', sz !== 'futar');
    $('#automataBlokk').classList.toggle('rejt', sz !== 'automata');
    var bb = $('#boltBlokk'); bb.classList.toggle('rejt', sz !== 'szemelyes');
    bb.innerHTML = '<b>Laczkó Öntözéstechnika Kft., 6600 Szentes, Kertész utca 27.</b><br>Hétfő–péntek 7:30–16:30. Átvehető: ' + becslesSzoveg('szemelyes', allapot.fiz) + '. Az átvételkor a rendelésszámot kérjük.';
    var fiz = sz === 'szemelyes' ? ['utalas', 'bolt'] : ['utalas', 'utanvet'];
    $('#pFiz').innerHTML = fiz.map(function (k) {
      var f = FIZETES[k];
      return '<label class="radio' + (allapot.fiz === k ? ' on' : '') + '"><input type="radio" name="pfiz" value="' + k + '"' + (allapot.fiz === k ? ' checked' : '') + '><span><b>' + f.nev + '</b><small>' + f.le + '</small></span><span class="d">' + (f.dij ? '+' + ft(f.dij) : 'díjmentes') + '</span></label>';
    }).join('');
    $('#pOsszesito').innerHTML = '<h2>Rendelés összesítése</h2>' + osszesitoSorok(true) + '<p class="halv">Várható ' + (sz === 'szemelyes' ? 'átvétel' : 'kézbesítés') + ': ' + becslesSzoveg(sz, allapot.fiz) + '</p><a href="#/kosar" style="font-size:15px">Kosár módosítása</a>';
  }
  function ellenoriz(fokusz) {
    var h = [];
    function hiba(id, uz) {
      var m = $('#' + id).closest('.mezo'); m.classList.toggle('hibas', !!uz);
      var e = $('#' + id + '-h'); if (e && uz) e.textContent = uz;
      $('#' + id).setAttribute('aria-invalid', uz ? 'true' : 'false');
      if (uz) h.push({ id: id, uz: uz });
    }
    var v = function (id) { return ($('#' + id).value || '').trim(); };
    hiba('nev', v('nev').length < 3 ? 'Adja meg a teljes nevét.' : '');
    hiba('email', !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v('email')) ? 'Érvényes e-mail-címet adjon meg, például nev@pelda.hu.' : '');
    var tel = v('tel').replace(/[\s\-\/()]/g, '');
    hiba('tel', !/^(\+36|06)(1\d{7}|[2-9]\d{7,8})$/.test(tel) ? 'Magyar telefonszámot adjon meg, például +36 30 123 4567.' : '');
    var ceg = $('#ceges').checked;
    hiba('cegnev', ceg && v('cegnev').length < 2 ? 'Adja meg a cég nevét.' : '');
    hiba('adoszam', ceg && !/^\d{8}-[1-5]-\d{2}$/.test(v('adoszam')) ? 'Az adószám formátuma: 12345678-1-12.' : '');
    hiba('szNev', v('szNev').length < 3 ? 'Adja meg a számlázási nevet.' : '');
    hiba('irsz', !/^[1-9]\d{3}$/.test(v('irsz')) ? 'Az irányítószám négy számjegy.' : '');
    hiba('telepules', v('telepules').length < 2 ? 'Adja meg a települést.' : '');
    hiba('utca', v('utca').length < 4 || !/\d/.test(v('utca')) ? 'Adja meg az utcát és a házszámot.' : '');
    var sz = allapot.szall, kulon = sz === 'futar' && !$('#ugyanaz').checked;
    hiba('szaNev', kulon && v('szaNev').length < 3 ? 'Adja meg a címzett nevét.' : '');
    hiba('szaIrsz', kulon && !/^[1-9]\d{3}$/.test(v('szaIrsz')) ? 'Az irányítószám négy számjegy.' : '');
    hiba('szaTelep', kulon && v('szaTelep').length < 2 ? 'Adja meg a települést.' : '');
    hiba('szaUtca', kulon && (v('szaUtca').length < 4 || !/\d/.test(v('szaUtca'))) ? 'Adja meg az utcát és a házszámot.' : '');
    hiba('automata', sz === 'automata' && !v('automata') ? 'Válasszon csomagautomatát.' : '');
    var aszf = $('#aszf').checked; $('#aszfMezo').classList.toggle('hibas', !aszf); if (!aszf) h.push({ id: 'aszf', uz: 'A feltételek elfogadása' });
    var hd = $('#hibadoboz');
    hd.classList.toggle('rejt', !h.length);
    hd.textContent = h.length ? 'A rendelés nem küldhető el: ' + h.length + ' mezőt kell javítani.' : '';
    if (h.length && fokusz) { var el = $('#' + h[0].id); el.focus(); el.scrollIntoView({ block: 'center' }); }
    return h.length;
  }
  function rendel() {
    var most = new Date(), v = function (id) { return ($('#' + id).value || '').trim(); };
    var szam = 'LO-' + String(most.getFullYear()).slice(2) + String(most.getMonth() + 1).padStart(2, '0') + String(most.getDate()).padStart(2, '0') + '-' + String(Math.floor(1000 + Math.random() * 9000));
    var b = becsles(allapot.szall, allapot.fiz, most);
    var cim = allapot.szall === 'futar' ? ($('#ugyanaz').checked ? [v('szNev'), v('irsz') + ' ' + v('telepules'), v('utca')] : [v('szaNev'), v('szaIrsz') + ' ' + v('szaTelep'), v('szaUtca')])
      : allapot.szall === 'automata' ? [v('nev'), v('automata')] : ['Személyes átvétel', '6600 Szentes, Kertész utca 27.'];
    var r = {
      szam: szam, ido: most.toISOString(), tetelek: kosar.map(function (s) { var x = VKOD[s.c]; return { c: s.c, q: s.q, nev: x.p.nev, l: x.v.l, ar: x.v.ar }; }),
      resz: reszosszeg(), szallDij: szallDij(), fizDij: fizDij(), osszeg: vegosszeg(), szall: allapot.szall, fiz: allapot.fiz,
      becsles: [iso(b[0]), iso(b[1])], becslesSz: becslesSzoveg(allapot.szall, allapot.fiz, most),
      vevo: { nev: v('nev'), email: v('email'), tel: v('tel') },
      szamla: ($('#ceges').checked ? [v('cegnev'), 'Adószám: ' + v('adoszam')] : [v('szNev')]).concat([v('irsz') + ' ' + v('telepules'), v('utca')]),
      cim: cim, megj: v('megj')
    };
    var regi = olvas('laczko-rendelesek', []); regi.unshift(r); ir('laczko-rendelesek', regi.slice(0, 5));
    kosar = []; ment(); fejKosar(); fiokRajz('');
    location.hash = '#/rendeles/' + szam;
  }
  function visszaigazolas(szam) {
    var r = olvas('laczko-rendelesek', []).filter(function (x) { return x.szam === szam; })[0];
    if (!r) return '<div class="wrap info" style="padding-top:28px"><h1>Rendelés</h1><p>Ez a rendelés ebben a böngészőben nem található. A bemutató oldal a rendeléseket csak helyben tárolja.</p><p><a href="#/">Vissza a főoldalra</a></p></div>';
    var d = new Date(r.ido);
    var fizSz = r.fiz === 'utalas' ? 'Kérjük, utalja át a <b>' + ft(r.osszeg) + '</b> összeget a Laczkó Öntözéstechnika Kft. számlájára (a bemutatóban nincs valódi számlaszám), közleményként a rendelésszámot: <b class="mono">' + r.szam + '</b>. A csomagot az összeg beérkezése után adjuk fel.'
      : r.fiz === 'utanvet' ? 'Fizetés utánvéttel: <b>' + ft(r.osszeg) + '</b> készpénzzel vagy bankkártyával a ' + (r.szall === 'automata' ? 'csomagautomatánál' : 'futárnál') + '.'
        : 'Fizetés átvételkor a boltban: <b>' + ft(r.osszeg) + '</b> készpénzzel vagy bankkártyával.';
    return '<div class="wrap"><div class="lepesek" style="margin-top:22px"><span>1. Kosár</span><span>2. Rendelés adatai</span><span class="on">3. Visszaigazolás</span></div>' +
      '<div class="vissza" id="visszaigazolas"><h1>Köszönjük a rendelést</h1><p style="color:var(--ink2);margin-top:8px">Rendelését rögzítettük ' + datumEv(d) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '-kor. Rendelésszám:</p>' +
      '<div class="rsz" id="rendelesSzam">' + r.szam + '</div>' +
      '<div class="doboz"><h2>' + (r.szall === 'szemelyes' ? 'Átvétel' : 'Várható kézbesítés') + '</h2><p style="font-size:18px"><b id="becsles">' + r.becslesSz + '</b></p><p class="halv" style="margin-top:4px">' + SZALLITAS[r.szall].nev + '. Munkanapokban számolva, hétvége és munkaszüneti nap nélkül' + (r.fiz === 'utalas' ? ', az utalás beérkezésével együtt' : '') + '.</p></div>' +
      '<div class="doboz"><h2>Fizetés: ' + FIZETES[r.fiz].nev.toLowerCase() + '</h2><p>' + fizSz + '</p></div>' +
      '<div class="doboz"><h2>Tételek</h2>' + r.tetelek.map(function (t) { return '<div class="osz-tetel"><span>' + t.q + ' × ' + esc(t.nev) + ' <span class="halv">(' + esc(t.l) + ', <span class="mono">' + t.c + '</span>)</span></span><b>' + ft(t.ar * t.q) + '</b></div>'; }).join('') +
      '<hr style="border:0;border-top:1px solid var(--line2);margin:8px 0"><div class="sor"><span>Részösszeg</span><span>' + ft(r.resz) + '</span></div><div class="sor"><span>Szállítás</span><span>' + ft(r.szallDij) + '</span></div>' + (r.fizDij ? '<div class="sor"><span>Utánvét díja</span><span>' + ft(r.fizDij) + '</span></div>' : '') +
      '<div class="sor nagy" style="margin-top:6px"><span>Összesen (bruttó)</span><span>' + ft(r.osszeg) + '</span></div></div>' +
      '<div class="doboz adatracs"><div><b>Kapcsolattartó</b>' + esc(r.vevo.nev) + '<br>' + esc(r.vevo.email) + '<br>' + esc(r.vevo.tel) + '</div><div><b>Számlázási adatok</b>' + r.szamla.map(esc).join('<br>') + '</div><div><b>' + (r.szall === 'szemelyes' ? 'Átvétel helye' : 'Szállítási cím') + '</b>' + r.cim.map(esc).join('<br>') + '</div>' + (r.megj ? '<div><b>Megjegyzés</b>' + esc(r.megj) + '</div>' : '') + '</div>' +
      '<div class="demo-megj" style="margin-top:18px">Bemutató oldal: a rendelés nem került elküldésre, visszaigazoló e-mail nem megy ki, és fizetni sem kell.</div>' +
      '<p style="margin-top:20px"><a class="gomb" href="#/">Vissza a főoldalra</a></p></div></div>';
  }

  /* ── információs oldalak ── */
  function szallitasOldal() {
    return '<div class="wrap info"><div class="morzsa"><a href="#/">Főoldal</a><span>›</span>Szállítás és átvétel</div><h1>Szállítás és átvétel</h1>' +
      '<p>A raktáron lévő termékeket munkanapokon 13 óráig beérkezett rendelésnél aznap adjuk fel, előre utalásnál az összeg beérkezése után. A kézbesítés a feladást követő 1–2 munkanap.</p>' +
      '<table class="tabla"><thead><tr><th>Mód</th><th>Díj</th><th class="j">40 000 Ft felett</th></tr></thead><tbody>' +
      '<tr><td>Házhozszállítás futárral</td><td>' + ft(2290) + '</td><td class="j">díjmentes</td></tr>' +
      '<tr><td>Csomagautomata (legfeljebb 60 × 40 × 40 cm, 20 kg)</td><td>' + ft(1490) + '</td><td class="j">díjmentes</td></tr>' +
      '<tr><td>Személyes átvétel, 6600 Szentes, Kertész utca 27.</td><td>díjmentes</td><td class="j">díjmentes</td></tr>' +
      '<tr><td>Utánvét kezelési díja</td><td>' + ft(UTANVET) + '</td><td class="j">' + ft(UTANVET) + '</td></tr></tbody></table>' +
      '<h2>Automatába nem férő termékek</h2><p>A 200 m-es csepegtetőcső, az 1000 m-es csepegtetőszalag, a KPE cső tekercsek, az 50 m-es locsolótömlők, a tömlőkocsi, az állványos szórófej és a téglalap szelepakna mérete miatt futárral vagy személyes átvétellel kérhető. Ha ilyen termék van a kosárban, a csomagautomata nem választható.</p>' +
      '<h2>Fizetési módok</h2><ul><li>Előre utalás: a rendelés után megadjuk a számlaszámot és a közleményt.</li><li>Utánvét: készpénz vagy bankkártya a futárnál, illetve az automatánál.</li><li>Személyes átvételnél fizetés a boltban, készpénzzel vagy bankkártyával.</li></ul>' +
      '<p>A számlát elektronikusan, e-mailben küldjük. Cégként vásárolva adja meg a cégnevet és az adószámot.</p>' +
      '<h2>Elállás, visszaküldés</h2><p>Bontatlan csomagolású terméknél az átvételtől számított 14 napon belül indoklás nélkül elállhat a vásárlástól. Méterre vágott cső és tömlő nem küldhető vissza.</p></div>';
  }
  function kapcsolat() {
    return '<div class="wrap info"><div class="morzsa"><a href="#/">Főoldal</a><span>›</span>Kapcsolat</div><h1>Kapcsolat</h1>' +
      '<table class="tabla"><tbody><tr><th>Cég</th><td>Laczkó Öntözéstechnika Kft.</td></tr><tr><th>Bolt és raktár</th><td>6600 Szentes, Kertész utca 27.</td></tr>' +
      '<tr><th>Telefon</th><td>+36 63 555 0142</td></tr><tr><th>E-mail</th><td>rendeles@laczko-ontozes.hu</td></tr>' +
      '<tr><th>Nyitvatartás</th><td>Hétfő–péntek 7:30–16:30<br>Szombat 8:00–12:00 (március–október)</td></tr></tbody></table>' +
      '<h2>Anyaglista kérése</h2><p>Öntözőrendszer anyaglistájához e-mailben küldje el a kert vázlatát méretekkel, a vízóra átmérőjét és a mért vízhozamot (hány liter folyik ki egy perc alatt a kerti csapból). Két munkanapon belül válaszolunk.</p></div>';
  }
  function info(mi) {
    var c = { aszf: 'Általános szerződési feltételek', adatkezeles: 'Adatkezelési tájékoztató', elallas: 'Elállás, visszaküldés', impresszum: 'Impresszum' }[mi] || 'Tájékoztató';
    return '<div class="wrap info" id="jogi"><div class="morzsa"><a href="#/">Főoldal</a><span>›</span>' + c + '</div><h1>' + c + '</h1>' +
      '<div class="demo-megj">Ez az oldal a ProjectEdge bemutató webáruháza. A Laczkó Öntözéstechnika Kft. kitalált cég, ezért itt nincs valódi ' + c.toLowerCase() + '. Egy éles webáruházban ezen a helyen a cég saját, jogilag ellenőrzött szövege szerepel.</div>' +
      '<p style="margin-top:16px">A bemutatóban leadott rendelések nem kerülnek továbbításra, és a megadott adatok csak az Ön böngészőjében, a helyi tárolóban maradnak. A kosár tartalma és az utolsó rendelések a böngésző adatainak törlésével eltűnnek.</p>' +
      '<p><a href="#/">Vissza a főoldalra</a></p></div>';
  }

  /* ── keresési javaslatok ── */
  var javIdx = -1;
  function javaslatZar() { var j = $('#javaslat'); j.classList.add('rejt'); j.innerHTML = ''; javIdx = -1; }
  function javaslat(q) {
    var j = $('#javaslat');
    if (norm(q).trim().length < 2) { javaslatZar(); return; }
    var t = keres(q).slice(0, 6);
    j.innerHTML = t.length ? t.map(function (x) {
      var v = x.kod ? VKOD[x.kod].v : null;
      return '<a href="#/termek/' + x.p.id + (x.kod ? '/' + x.kod : '') + '" role="option"><img src="' + kep(x.p) + '" alt=""><span>' + esc(x.p.nev) + '<small class="mono">' + (v ? v.c + ' · ' + esc(v.l) : esc(katNev(x.p.kat).nev)) + '</small></span><b>' + ft(v ? v.ar : minAr(x.p)) + '</b></a>';
    }).join('') : '<div class="ures">Nincs találat erre: „' + esc(q) + '”</div>';
    j.classList.remove('rejt'); javIdx = -1;
  }

  /* ── események ── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a, [data-bezar]'); if (!t) {
      if (!e.target.closest('.kereso')) javaslatZar();
      return;
    }
    if (!t.closest('.kereso')) javaslatZar();
    if (t.hasAttribute('data-bezar')) { zar(); if (t.tagName === 'BUTTON') return; }
    if (t.id === 'burger') { nyit('mobmenu'); return; }
    if (t.id === 'kosarGomb') { fiokRajz(''); nyit('fiok'); return; }
    if (t.closest('#mobNav') && t.tagName === 'A') { zar(); return; }
    var c = t.getAttribute('data-kosarba');
    if (c) { if (kosarba(c, 1)) { fiokRajz(VKOD[c].p.nev + ' a kosárba került.'); nyit('fiok'); } return; }
    c = t.getAttribute('data-tkosarba');
    if (c) { var db = parseInt($('#tDb').value, 10) || 1; if (kosarba(c, db)) { fiokRajz(db + ' × ' + VKOD[c].p.nev + ' (' + VKOD[c].v.l + ') a kosárba került.'); nyit('fiok'); } return; }
    c = t.getAttribute('data-valtozat');
    if (c) { history.replaceState(null, '', '#/termek/' + VKOD[c].p.id + '/' + c); rajz(); return; }
    var tm = t.getAttribute('data-tm');
    if (tm) { var i = $('#tDb'), mx = parseInt(i.max, 10); i.value = Math.max(1, Math.min(mx, (parseInt(i.value, 10) || 1) + parseInt(tm, 10))); return; }
    var m = t.getAttribute('data-m');
    if (m) { var s = sor(t.closest('[data-sor]').getAttribute('data-sor')); if (s) allit(s.c, s.q + parseInt(m, 10)); return; }
    c = t.getAttribute('data-torol');
    if (c) { var nev = VKOD[c].p.nev; torol(c); ertesit(nev + ' eltávolítva a kosárból.'); return; }
    if (t.id === 'szuroGomb') { var l = $('[data-lista]'), sz = szuroAll(l.getAttribute('data-lista')); sz.nyitva = !sz.nyitva; $('#szurok').classList.toggle('nyitva', sz.nyitva); return; }
    if (t.hasAttribute('data-szuro-torol')) { var s2 = szuroAll($('[data-lista]').getAttribute('data-lista')); s2.m = []; s2.t = []; s2.raktar = false; listaFrissit(); return; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-szuro')) {
      var s = szuroAll($('[data-lista]').getAttribute('data-lista')), cs = t.getAttribute('data-szuro');
      if (cs === 'r') s.raktar = t.checked;
      else { var arr = s[cs], i = arr.indexOf(t.value); if (t.checked && i < 0) arr.push(t.value); if (!t.checked && i >= 0) arr.splice(i, 1); }
      listaFrissit(); return;
    }
    if (t.id === 'rendezes') { szuroAll($('[data-lista]').getAttribute('data-lista')).rend = t.value; listaFrissit(); return; }
    if (t.hasAttribute('data-szall')) {
      allapot.szall = t.value; ervenyesit(); ment();
      if (utvonal()[0] === 'kosar') rajz(); else penztarFrissit();
      return;
    }
    if (t.closest('[data-sor]') && t.type === 'number') { var c = t.closest('[data-sor]').getAttribute('data-sor'); allit(c, parseInt(t.value, 10) || 1); return; }
    if (t.id === 'tDb') { var mx = parseInt(t.max, 10); t.value = Math.max(1, Math.min(mx, parseInt(t.value, 10) || 1)); }
  });
  $('#keresoUrlap').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = $$('#javaslat a')[javIdx];
    if (a) { location.hash = a.getAttribute('href'); $('#kereses').blur(); return; }
    var q = $('#kereses').value.trim(); javaslatZar(); $('#kereses').blur();
    location.hash = '#/kereses/' + encodeURIComponent(q);
  });
  $('#kereses').addEventListener('input', function (e) { javaslat(e.target.value); });
  $('#kereses').addEventListener('keydown', function (e) {
    var a = $$('#javaslat a'); if (!a.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); javIdx += e.key === 'ArrowDown' ? 1 : -1;
      if (javIdx >= a.length) javIdx = -1; else if (javIdx < -1) javIdx = a.length - 1;
      a.forEach(function (x, i) { x.classList.toggle('akt', i === javIdx); });
    }
  });
  $('#reteg').addEventListener('click', zar);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { zar(); javaslatZar(); } });
  window.addEventListener('hashchange', rajz);
  window.addEventListener('storage', function (e) { if (e.key === 'laczko-kosar') { kosar = olvas('laczko-kosar', []).filter(function (s) { return VKOD[s.c]; }); fejKosar(); fiokRajz(); } });

  navRajz(); ervenyesit(); fejKosar(); fiokRajz(); rajz();
})();
