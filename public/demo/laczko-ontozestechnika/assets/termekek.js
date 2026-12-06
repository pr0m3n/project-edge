/* Laczkó Öntözéstechnika – termékadatok (bemutató, kitalált cég). Az árak bruttó forintban. */
window.KATEGORIAK = [
  { id: 'csepegteto', nev: 'Csepegtető öntözés', kep: 'csepegtetocso', le: 'Csepegtetőcsövek, csepegtetőszalag, csepegtetőfejek és idomaik ágyásba, sövénybe, cserepes növényekhez.' },
  { id: 'szorofejek', nev: 'Szórófejek', kep: 'szektoros', le: 'Kiemelkedő szektoros és rotoros szórófejek gyephez, körszórók, mikroszórófejek.' },
  { id: 'tomlok', nev: 'Tömlők és csatlakozók', kep: 'locsolotomlo', le: 'Locsolótömlők, gyorscsatlakozók, csapcsatlakozók, locsolópisztoly, tömlőkocsi.' },
  { id: 'idomok', nev: 'Idomok és csövek', kep: 'kpe-cso', le: 'KPE csövek 25 és 32 mm-es átmérőben, gyorskötő és megfúrós idomok.' },
  { id: 'vezerlok', nev: 'Vezérlők és időzítők', kep: 'vezerlo', le: 'Csapra szerelhető időzítők, beltéri vezérlők, mágnesszelepek, esőérzékelő, szelepaknák.' },
  { id: 'szurok', nev: 'Szűrők és nyomáscsökkentők', kep: 'lamellas-szuro', le: 'Lamellás szűrők, nyomáscsökkentők és nyomásmérő a rendszer elejére.' }
];

/* v: változatok. m = méret/csatlakozás a szűrőhöz, k = készlet (0 = elfogyott), a = nem fér csomagautomatába */
window.TERMEKEK = [
  /* ── Csepegtető öntözés ── */
  { id: 'csepegtetocso-16', kat: 'csepegteto', tipus: 'Csepegtetőcső', kep: 'csepegtetocso', egys: 'tekercs',
    nev: 'Csepegtetőcső 16 mm, nyomáskiegyenlítős, 2,1 l/h',
    le: 'Beépített, nyomáskiegyenlítős csepegtetőkkel gyártott cső. Lejtős terepen és hosszabb, legfeljebb 80–100 m-es szakaszokon is egyenletesen ad vizet. Talajfelszínre vagy mulcs alá fektethető.',
    vcim: 'Osztás, hossz',
    v: [
      { c: 'CS16-33-100', l: '33 cm osztás, 100 m', ar: 18900, k: 22, m: '16 mm', sp: [['Csepegtetők távolsága', '33 cm'], ['Hossz', '100 m']] },
      { c: 'CS16-50-100', l: '50 cm osztás, 100 m', ar: 16900, k: 9, m: '16 mm', sp: [['Csepegtetők távolsága', '50 cm'], ['Hossz', '100 m']] },
      { c: 'CS16-33-200', l: '33 cm osztás, 200 m', ar: 34900, k: 4, m: '16 mm', a: 1, sp: [['Csepegtetők távolsága', '33 cm'], ['Hossz', '200 m']] },
      { c: 'CS16-50-200', l: '50 cm osztás, 200 m', ar: 31900, k: 0, m: '16 mm', a: 1, sp: [['Csepegtetők távolsága', '50 cm'], ['Hossz', '200 m']] }
    ],
    sp: [['Külső átmérő', '16 mm'], ['Falvastagság', '1,2 mm'], ['Vízhozam', '2,1 l/h csepegtetőnként'], ['Üzemi nyomás', '0,5–4 bar'], ['Anyag', 'LDPE, UV-stabilizált'], ['Javasolt szűrés', '120 mesh']],
    rel: ['csepegteto-idomok', 'lamellas-szuro', 'nyomascsokkento', 'csapidozito'] },

  { id: 'csepegtetoszalag-16', kat: 'csepegteto', tipus: 'Csepegtetőszalag', kep: 'csepegtetoszalag', egys: 'tekercs',
    nev: 'Csepegtetőszalag 16 mm, 20 cm osztás, 1,1 l/h',
    le: 'Vékony falú, lapos csepegtetőszalag zöldségtermesztéshez, egy-két szezonra. Alacsony nyomáson működik, nyomáscsökkentő és szűrő után kell bekötni.',
    vcim: 'Hossz',
    v: [
      { c: 'CSZ16-20-500', l: '500 m', ar: 14900, k: 6, m: '16 mm', sp: [['Hossz', '500 m']] },
      { c: 'CSZ16-20-1000', l: '1000 m', ar: 26900, k: 3, m: '16 mm', a: 1, sp: [['Hossz', '1000 m']] }
    ],
    sp: [['Szélesség (felfújva)', '16 mm'], ['Falvastagság', '0,2 mm'], ['Csepegtetők távolsága', '20 cm'], ['Vízhozam', '1,1 l/h csepegtetőnként'], ['Üzemi nyomás', '0,5–1 bar'], ['Javasolt szűrés', '120 mesh']],
    rel: ['csepegteto-idomok', 'nyomascsokkento', 'lamellas-szuro'] },

  { id: 'csepegtetofej-allithato', kat: 'csepegteto', tipus: 'Csepegtetőfej', kep: 'csepegtetofej', egys: 'csomag',
    nev: 'Állítható csepegtetőfej leszúrótüskével, 0–40 l/h, 10 db',
    le: 'A fej elforgatásával a vízhozam elzárásig szabályozható. 4 mm-es mikrocsővel köthető a fő csepegtetőcsőhöz, cserepes és edényes növényekhez.',
    v: [{ c: 'CSF-040-10', l: '10 db-os csomag', ar: 1690, k: 40, m: '4 mm' }],
    sp: [['Vízhozam', '0–40 l/h, állítható'], ['Csatlakozás', '4 mm-es mikrocsőhöz'], ['Tüske hossza', '14 cm'], ['Kiszerelés', '10 db']],
    rel: ['mikrocso-46', 'csepegtetocso-16', 'csepegteto-pc'] },

  { id: 'csepegteto-pc', kat: 'csepegteto', tipus: 'Csepegtetőfej', kep: 'csepegteto-pc', egys: 'csomag',
    nev: 'Nyomáskiegyenlítős csepegtetőfej, beszúrható, 25 db',
    le: 'Utólag beszúrható csepegtető 16 mm-es csőbe vagy 4 mm-es mikrocső végére. A vízhozam 1–4 bar között állandó.',
    vcim: 'Vízhozam',
    v: [
      { c: 'CSP-02-25', l: '2 l/h', ar: 2790, k: 31, m: '4 mm', sp: [['Vízhozam', '2 l/h']] },
      { c: 'CSP-04-25', l: '4 l/h', ar: 2790, k: 18, m: '4 mm', sp: [['Vízhozam', '4 l/h']] },
      { c: 'CSP-08-25', l: '8 l/h', ar: 2990, k: 0, m: '4 mm', sp: [['Vízhozam', '8 l/h']] }
    ],
    sp: [['Üzemi nyomás', '1–4 bar'], ['Csatlakozás', 'tüskés, 4 mm'], ['Kiszerelés', '25 db'], ['Beszúráshoz', 'lyukasztó 3,5 mm (külön kapható)']],
    rel: ['mikrocso-46', 'csepegtetocso-16', 'csepegteto-idomok'] },

  { id: 'csepegteto-idomok', kat: 'csepegteto', tipus: 'Idom', kep: 'csepegteto-idomok', egys: 'db',
    nev: 'Idomok 16 mm-es csepegtetőcsőhöz',
    le: 'Tüskés idomok 16 mm-es csepegtetőcsőhöz és csepegtetőszalaghoz. A menetes csatlakozóval a cső közvetlenül szűrőre vagy csapra köthető.',
    vcim: 'Idom',
    v: [
      { c: 'ID16-T', l: 'Toldó 16 mm', ar: 120, k: 340, m: '16 mm' },
      { c: 'ID16-K', l: 'Könyök 16 mm', ar: 140, k: 210, m: '16 mm' },
      { c: 'ID16-TI', l: 'T-idom 16 mm', ar: 160, k: 260, m: '16 mm' },
      { c: 'ID16-V', l: 'Végzáró 16 mm (8-as)', ar: 90, k: 420, m: '16 mm' },
      { c: 'ID16-34K', l: 'Csatlakozó 16 mm × 3/4" KM', ar: 220, k: 0, m: '16 mm' }
    ],
    sp: [['Csőméret', '16 mm'], ['Anyag', 'PP'], ['Kötés', 'tüskés, bilincs nélkül'], ['Üzemi nyomás', 'legfeljebb 4 bar']],
    rel: ['csepegtetocso-16', 'csepegtetoszalag-16', 'kpe-km'] },

  { id: 'mikrocso-46', kat: 'csepegteto', tipus: 'Mikrocső', kep: 'mikrocso', egys: 'tekercs',
    nev: 'Mikrocső 4/6 mm, 50 m',
    le: 'Vékony elosztócső a fő csepegtetőcsőtől az egyes csepegtetőfejekig, edényekhez és virágládákhoz.',
    v: [{ c: 'MC46-50', l: '50 m', ar: 2490, k: 12, m: '4 mm' }],
    sp: [['Belső / külső átmérő', '4 / 6 mm'], ['Hossz', '50 m'], ['Anyag', 'PVC, UV-álló'], ['Szín', 'fekete']],
    rel: ['csepegtetofej-allithato', 'csepegteto-pc', 'mikroszoro'] },

  /* ── Szórófejek ── */
  { id: 'szektoros', kat: 'szorofejek', tipus: 'Szektoros szórófej', kep: 'szektoros', egys: 'db',
    nev: 'Szektoros szórófej, kiemelkedő, állítható fúvókával',
    le: 'Gyepbe süllyesztett, nyomásra kiemelkedő szórófej. A fúvókán a szórási szög 0–360° között, a sugár csavarral állítható. Kisebb, szabálytalan alakú gyepfelületekhez.',
    vcim: 'Kiemelkedés',
    v: [
      { c: 'SZF-05', l: '5 cm', ar: 1990, k: 25, m: '1/2"', sp: [['Kiemelkedés', '5 cm']] },
      { c: 'SZF-10', l: '10 cm', ar: 2390, k: 48, m: '1/2"', sp: [['Kiemelkedés', '10 cm']] },
      { c: 'SZF-15', l: '15 cm', ar: 3290, k: 7, m: '1/2"', sp: [['Kiemelkedés', '15 cm']] },
      { c: 'SZF-30', l: '30 cm', ar: 5490, k: 0, m: '1/2"', sp: [['Kiemelkedés', '30 cm']] }
    ],
    sp: [['Csatlakozás', '1/2" BM'], ['Szórási sugár', '2,5–5 m'], ['Szórási szög', '0–360°, állítható'], ['Üzemi nyomás', '1,5–4,5 bar'], ['Visszafolyásgátló', 'van']],
    rel: ['fuvokak', 'nyeregidom', 'magnesszelep', 'kpe-cso'] },

  { id: 'rotoros', kat: 'szorofejek', tipus: 'Rotoros szórófej', kep: 'rotoros', egys: 'db',
    nev: 'Rotoros szórófej, kiemelkedő, 10 cm',
    le: 'Fogaskerekes hajtású, lassan forgó szórófej nagyobb gyepfelületre. A szektor felülről, csavarhúzóval állítható, a csomagban cserélhető fúvókák vannak.',
    vcim: 'Csatlakozás, sugár',
    v: [
      { c: 'RSZ-12', l: '1/2", 7–14 m', ar: 6490, k: 19, m: '1/2"', sp: [['Csatlakozás', '1/2" BM'], ['Szórási sugár', '7–14 m'], ['Mellékelt fúvókák', '8 db']] },
      { c: 'RSZ-34', l: '3/4", 10–17 m', ar: 11900, k: 5, m: '3/4"', sp: [['Csatlakozás', '3/4" BM'], ['Szórási sugár', '10–17 m'], ['Mellékelt fúvókák', '12 db']] }
    ],
    sp: [['Kiemelkedés', '10 cm'], ['Szórási szög', '40–360°'], ['Üzemi nyomás', '2–4,5 bar']],
    rel: ['nyeregidom', 'magnesszelep', 'vezerlo', 'kpe-cso'] },

  { id: 'impulzusos', kat: 'szorofejek', tipus: 'Körszóró', kep: 'impulzusos', egys: 'db',
    nev: 'Impulzusos körszóró, fém, 1/2" KM',
    le: 'Sárgaréz fúvókás, rugós karú körszóró. Állványra, leszúrótüskére vagy felszálló csőre szerelhető, kertbe, gyümölcsösbe.',
    v: [{ c: 'ISZ-12F', l: '1/2" KM', ar: 4990, k: 11, m: '1/2"' }],
    sp: [['Csatlakozás', '1/2" KM'], ['Szórási sugár', '8–13 m'], ['Szórási szög', '20–360°'], ['Üzemi nyomás', '2–4 bar'], ['Anyag', 'sárgaréz, horganyzott acél']],
    rel: ['allvanyos', 'gyorscsatlakozo', 'locsolotomlo'] },

  { id: 'mikroszoro', kat: 'szorofejek', tipus: 'Mikroszórófej', kep: 'mikroszoro', egys: 'csomag',
    nev: 'Mikroszórófej leszúrótüskével, 360°, 10 db',
    le: 'Kis sugarú forgó szórófej ágyásokhoz és sövényhez. 4 mm-es mikrocsővel csatlakozik, a csomagban 30 cm-es csődarabokkal.',
    v: [{ c: 'MSZ-360-10', l: '10 db-os csomag', ar: 2190, k: 14, m: '4 mm' }],
    sp: [['Szórási sugár', '1,5–3 m'], ['Vízhozam', '35–70 l/h'], ['Üzemi nyomás', '1,5–3 bar'], ['Csatlakozás', '4 mm-es mikrocső'], ['Kiszerelés', '10 db']],
    rel: ['mikrocso-46', 'csepegtetocso-16', 'csepegteto-idomok'] },

  { id: 'allvanyos', kat: 'szorofejek', tipus: 'Körszóró', kep: 'allvanyos', egys: 'db',
    nev: 'Háromlábú állvány körszóróval, 85–150 cm',
    le: 'Teleszkópos lábú, horganyzott állvány felszerelt impulzusos körszóróval. A magas szórási pont miatt a növényzet fölött is egyenletes a vízeloszlás.',
    v: [{ c: 'ASZ-150', l: '85–150 cm', ar: 11900, k: 3, m: '1/2"', a: 1 }],
    sp: [['Magasság', '85–150 cm, állítható'], ['Szórófej', 'impulzusos, fém'], ['Szórási sugár', '10–15 m'], ['Tömlőcsatlakozás', '1/2" gyorscsatlakozó']],
    rel: ['impulzusos', 'locsolotomlo', 'gyorscsatlakozo'] },

  { id: 'fuvokak', kat: 'szorofejek', tipus: 'Alkatrész', kep: 'fuvokak', egys: 'készlet',
    nev: 'Fúvókakészlet szektoros szórófejhez, 8 db',
    le: 'Fix szögű és állítható fúvókák a szektoros szórófejekhez, 2,4–4,6 m sugárral. A meglévő fúvóka lecsavarható és cserélhető.',
    v: [{ c: 'FK-08', l: '8 db-os készlet', ar: 3490, k: 0 }],
    sp: [['Darabszám', '8'], ['Szórási sugár', '2,4–4,6 m'], ['Szögek', '90°, 180°, 360° és állítható'], ['Menet', 'belső, szabványos szórófejre']],
    rel: ['szektoros', 'nyeregidom'] },

  /* ── Tömlők és csatlakozók ── */
  { id: 'locsolotomlo', kat: 'tomlok', tipus: 'Tömlő', kep: 'locsolotomlo', egys: 'tekercs',
    nev: 'Locsolótömlő, 4 rétegű, szövetbetétes',
    le: 'Négyrétegű PVC tömlő keresztszövött betéttel, nem csavarodik meg. Ftalátmentes, UV-álló külső réteggel.',
    vcim: 'Méret, hossz',
    v: [
      { c: 'LT12-25', l: '1/2", 25 m', ar: 8490, k: 16, m: '1/2"', sp: [['Belső átmérő', '13 mm (1/2")'], ['Hossz', '25 m']] },
      { c: 'LT12-50', l: '1/2", 50 m', ar: 15900, k: 8, m: '1/2"', a: 1, sp: [['Belső átmérő', '13 mm (1/2")'], ['Hossz', '50 m']] },
      { c: 'LT34-25', l: '3/4", 25 m', ar: 12900, k: 6, m: '3/4"', sp: [['Belső átmérő', '19 mm (3/4")'], ['Hossz', '25 m']] },
      { c: 'LT34-50', l: '3/4", 50 m', ar: 23900, k: 0, m: '3/4"', a: 1, sp: [['Belső átmérő', '19 mm (3/4")'], ['Hossz', '50 m']] }
    ],
    sp: [['Rétegek', '4, szövetbetétes'], ['Üzemi nyomás', '12 bar'], ['Repesztőnyomás', '36 bar'], ['Hőmérséklet', '−20 – +60 °C'], ['Anyag', 'PVC, ftalátmentes']],
    rel: ['gyorscsatlakozo', 'csapcsatlakozo', 'locsolopisztoly', 'tomlokocsi'] },

  { id: 'gyorscsatlakozo', kat: 'tomlok', tipus: 'Csatlakozó', kep: 'gyorscsatlakozo', egys: 'db',
    nev: 'Gyorscsatlakozó locsolótömlőhöz',
    le: 'Rápattintható tömlővég a szabványos tömlőcsatlakozó-rendszerhez. A vízstopos változat lecsatlakoztatáskor elzárja a vizet.',
    vcim: 'Kivitel',
    v: [
      { c: 'GYCS-12', l: '1/2" tömlőhöz', ar: 690, k: 60, m: '1/2"' },
      { c: 'GYCS-12S', l: '1/2" tömlőhöz, vízstoppal', ar: 890, k: 34, m: '1/2"' },
      { c: 'GYCS-34', l: '3/4" tömlőhöz', ar: 990, k: 22, m: '3/4"' }
    ],
    sp: [['Anyag', 'ABS, POM'], ['Tömítés', 'NBR gyűrű'], ['Rendszer', 'szabványos gyorscsatlakozó']],
    rel: ['locsolotomlo', 'csapcsatlakozo', 'locsolopisztoly'] },

  { id: 'csapcsatlakozo', kat: 'tomlok', tipus: 'Csatlakozó', kep: 'csapcsatlakozo', egys: 'db',
    nev: 'Csapcsatlakozó gyorscsatlakozóhoz',
    le: 'Menetes csatlakozó a kerti csapra, a gyorscsatlakozós tömlő erre pattintható. A 1/2"-os csapokhoz szűkítővel szállítjuk.',
    vcim: 'Menet',
    v: [
      { c: 'CSC-34', l: '3/4" BM', ar: 790, k: 40, m: '3/4"' },
      { c: 'CSC-1', l: '1" BM', ar: 990, k: 15, m: '1"' },
      { c: 'CSC-12', l: '1/2" BM, szűkítővel', ar: 890, k: 0, m: '1/2"' }
    ],
    sp: [['Anyag', 'ABS'], ['Tömítés', 'lapos gumitömítés'], ['Rendszer', 'szabványos gyorscsatlakozó']],
    rel: ['gyorscsatlakozo', 'locsolotomlo', 'csapidozito'] },

  { id: 'locsolopisztoly', kat: 'tomlok', tipus: 'Locsolópisztoly', kep: 'locsolopisztoly', egys: 'db',
    nev: 'Locsolópisztoly, 7 funkciós',
    le: 'Elforgatható fejű pisztoly hét szórásképpel, a ravasz rögzíthető. Gyorscsatlakozós tömlőhöz.',
    v: [{ c: 'LP-7', l: '7 funkciós', ar: 3990, k: 13 }],
    sp: [['Szórásképek', '7'], ['Csatlakozás', 'gyorscsatlakozó'], ['Anyag', 'ABS, gumírozott markolat']],
    rel: ['locsolotomlo', 'gyorscsatlakozo'] },

  { id: 'tomlokocsi', kat: 'tomlok', tipus: 'Tömlőkocsi', kep: 'tomlokocsi', egys: 'db',
    nev: 'Tömlőkocsi 60 m 1/2" tömlőhöz',
    le: 'Kétkerekű, porszórt acélvázas tömlőkocsi hajtókarral. Tömlő nélkül szállítjuk, a bekötő tömlő és a csatlakozók tartozékok.',
    v: [{ c: 'TK-60', l: '60 m-hez', ar: 19900, k: 0, m: '1/2"', a: 1 }],
    sp: [['Kapacitás', '60 m 1/2" tömlő'], ['Váz', 'porszórt acél'], ['Kerékátmérő', '26 cm'], ['Tartozék', '1,5 m bekötő tömlő, 2 csatlakozó']],
    rel: ['locsolotomlo', 'gyorscsatlakozo'] },

  /* ── Idomok és csövek ── */
  { id: 'kpe-cso', kat: 'idomok', tipus: 'Cső', kep: 'kpe-cso', egys: 'tekercs',
    nev: 'KPE cső PN6, 6 bar',
    le: 'Kis sűrűségű polietilén cső földbe fektetett öntözővezetékhez. Gyorskötő idomokkal szerszám nélkül szerelhető.',
    vcim: 'Átmérő, hossz',
    v: [
      { c: 'KPE25-6-50', l: '25 mm, 50 m', ar: 11900, k: 9, m: '25 mm', a: 1, sp: [['Külső átmérő', '25 mm'], ['Falvastagság', '2,0 mm'], ['Hossz', '50 m']] },
      { c: 'KPE25-6-100', l: '25 mm, 100 m', ar: 21900, k: 7, m: '25 mm', a: 1, sp: [['Külső átmérő', '25 mm'], ['Falvastagság', '2,0 mm'], ['Hossz', '100 m']] },
      { c: 'KPE32-6-50', l: '32 mm, 50 m', ar: 16900, k: 5, m: '32 mm', a: 1, sp: [['Külső átmérő', '32 mm'], ['Falvastagság', '2,4 mm'], ['Hossz', '50 m']] },
      { c: 'KPE32-6-100', l: '32 mm, 100 m', ar: 31900, k: 2, m: '32 mm', a: 1, sp: [['Külső átmérő', '32 mm'], ['Falvastagság', '2,4 mm'], ['Hossz', '100 m']] }
    ],
    sp: [['Névleges nyomás', 'PN6 (6 bar)'], ['Anyag', 'LDPE'], ['Szín', 'fekete, kék csíkkal'], ['Fektetési mélység', '30–40 cm']],
    rel: ['kpe-konyok', 'kpe-t', 'kpe-km', 'nyeregidom'] },

  { id: 'kpe-konyok', kat: 'idomok', tipus: 'Gyorskötő idom', kep: 'kpe-konyok', egys: 'db',
    nev: 'KPE könyök 90°, gyorskötő',
    le: 'Szorítógyűrűs, csavaranyás könyökidom KPE csőhöz. A cső végét ferdére vágva, sorja nélkül kell betolni.',
    vcim: 'Átmérő',
    v: [
      { c: 'KK25', l: '25 mm', ar: 890, k: 50, m: '25 mm' },
      { c: 'KK32', l: '32 mm', ar: 1190, k: 37, m: '32 mm' },
      { c: 'KK40', l: '40 mm', ar: 1990, k: 0, m: '40 mm' }
    ],
    sp: [['Szög', '90°'], ['Névleges nyomás', 'PN16'], ['Anyag', 'PP, kék anyacsavar']],
    rel: ['kpe-cso', 'kpe-t', 'kpe-km'] },

  { id: 'kpe-t', kat: 'idomok', tipus: 'Gyorskötő idom', kep: 'kpe-t', egys: 'db',
    nev: 'KPE T-idom, gyorskötő',
    le: 'Egyenlő ágú T-idom KPE csőhöz, leágazáshoz és körvezeték zárásához.',
    vcim: 'Átmérő',
    v: [
      { c: 'KT25', l: '25 mm', ar: 1090, k: 41, m: '25 mm' },
      { c: 'KT32', l: '32 mm', ar: 1490, k: 28, m: '32 mm' }
    ],
    sp: [['Kivitel', 'egyenlő ágú'], ['Névleges nyomás', 'PN16'], ['Anyag', 'PP, kék anyacsavar']],
    rel: ['kpe-cso', 'kpe-konyok', 'kpe-km'] },

  { id: 'kpe-km', kat: 'idomok', tipus: 'Gyorskötő idom', kep: 'kpe-km', egys: 'db',
    nev: 'KPE csatlakozó külső menettel',
    le: 'Átmenet KPE csőről menetes szerelvényre, például mágnesszelepre vagy szűrőre. A menetet teflonszalaggal tömítse.',
    vcim: 'Méret',
    v: [
      { c: 'KM25-34', l: '25 mm × 3/4" KM', ar: 690, k: 55, m: '25 mm' },
      { c: 'KM25-1', l: '25 mm × 1" KM', ar: 790, k: 12, m: '25 mm' },
      { c: 'KM32-1', l: '32 mm × 1" KM', ar: 890, k: 39, m: '32 mm' }
    ],
    sp: [['Névleges nyomás', 'PN16'], ['Anyag', 'PP, kék anyacsavar']],
    rel: ['kpe-cso', 'magnesszelep', 'lamellas-szuro'] },

  { id: 'nyeregidom', kat: 'idomok', tipus: 'Megfúrós idom', kep: 'nyeregidom', egys: 'db',
    nev: 'Megfúrós idom (nyeregidom), belső menetes kimenettel',
    le: 'A KPE csőre csavarozható idom, a cső megfúrása után szórófej vagy leágazás köthető rá. Utólagos bővítéshez is.',
    vcim: 'Méret',
    v: [
      { c: 'NY25-12', l: '25 mm × 1/2" BM', ar: 790, k: 30, m: '25 mm' },
      { c: 'NY32-12', l: '32 mm × 1/2" BM', ar: 890, k: 24, m: '32 mm' },
      { c: 'NY32-34', l: '32 mm × 3/4" BM', ar: 990, k: 8, m: '32 mm' }
    ],
    sp: [['Rögzítés', '2 db acélcsavar'], ['Névleges nyomás', 'PN10'], ['Furat a csövön', '1/2": 12 mm, 3/4": 16 mm']],
    rel: ['kpe-cso', 'szektoros', 'rotoros'] },

  /* ── Vezérlők és időzítők ── */
  { id: 'csapidozito', kat: 'vezerlok', tipus: 'Időzítő', kep: 'csapidozito', egys: 'db',
    nev: 'Csapra szerelhető öntözési időzítő, elemes',
    le: 'A kerti csap és a tömlő közé szerelhető, elemmel működő időzítő. Hálózati csatlakozás nélküli kertekhez és csepegtető öntözéshez.',
    vcim: 'Kimenetek',
    v: [
      { c: 'IDZ-1', l: '1 kimenet', ar: 13900, k: 8, m: '3/4"', sp: [['Kimenetek', '1']] },
      { c: 'IDZ-2', l: '2 kimenet', ar: 21900, k: 3, m: '3/4"', sp: [['Kimenetek', '2, külön programmal']] }
    ],
    sp: [['Csatlakozás', '3/4" BM csapra (1" adapterrel)'], ['Tápellátás', '2 db AA elem (nem tartozék)'], ['Öntözési idő', '1 perc – 6 óra'], ['Indítások', 'naponta legfeljebb 4'], ['Üzemi nyomás', '0,5–8 bar']],
    rel: ['csapcsatlakozo', 'csepegtetocso-16', 'lamellas-szuro'] },

  { id: 'vezerlo', kat: 'vezerlok', tipus: 'Vezérlő', kep: 'vezerlo', egys: 'db',
    nev: 'Öntözésvezérlő, beltéri, 24 V AC',
    le: 'Falra szerelhető vezérlő mágnesszelepes rendszerhez, transzformátorral. Három független program, esőérzékelő-bemenet.',
    vcim: 'Zónák száma',
    v: [
      { c: 'OV-4B', l: '4 zóna', ar: 22900, k: 6, sp: [['Zónák', '4']] },
      { c: 'OV-6B', l: '6 zóna', ar: 27900, k: 4, sp: [['Zónák', '6']] },
      { c: 'OV-9B', l: '9 zóna', ar: 35900, k: 0, sp: [['Zónák', '9']] }
    ],
    sp: [['Tápellátás', '230 V, külső 24 V AC transzformátor (tartozék)'], ['Programok', '3 független'], ['Indítás programonként', 'legfeljebb 4'], ['Esőérzékelő-bemenet', 'van'], ['Felszerelés', 'beltérben, falra']],
    rel: ['magnesszelep', 'esoerzekelo', 'szelepakna'] },

  { id: 'magnesszelep', kat: 'vezerlok', tipus: 'Mágnesszelep', kep: 'magnesszelep', egys: 'db',
    nev: 'Mágnesszelep 1", 24 V AC',
    le: 'Vezérlőről nyitott és zárt zónaszelep. Kézi nyitással a zóna vezérlő nélkül is kipróbálható.',
    vcim: 'Kivitel',
    v: [
      { c: 'MSZ-1', l: 'átfolyásszabályzó nélkül', ar: 8900, k: 14, m: '1"' },
      { c: 'MSZ-1A', l: 'átfolyásszabályzóval', ar: 10900, k: 9, m: '1"' }
    ],
    sp: [['Csatlakozás', '1" BM'], ['Üzemi nyomás', '1–10 bar'], ['Átfolyás', '0,5–7 m³/h'], ['Tekercs', '24 V AC'], ['Kézi nyitás', 'van']],
    rel: ['vezerlo', 'szelepakna', 'kpe-km'] },

  { id: 'esoerzekelo', kat: 'vezerlok', tipus: 'Érzékelő', kep: 'esoerzekelo', egys: 'db',
    nev: 'Esőérzékelő, vezetékes',
    le: 'Eső után leállítja az öntözést, amíg a tárcsák ki nem száradnak. A küszöb 3–25 mm csapadék között állítható.',
    v: [{ c: 'EE-1', l: 'vezetékes', ar: 6990, k: 7 }],
    sp: [['Bekötés', '2 eres vezeték, 7,5 m'], ['Küszöb', '3–25 mm, állítható'], ['Rögzítés', 'ereszre vagy falra, konzollal']],
    rel: ['vezerlo', 'magnesszelep'] },

  { id: 'szelepakna', kat: 'vezerlok', tipus: 'Szelepakna', kep: 'szelepakna', egys: 'db',
    nev: 'Szelepakna fedéllel',
    le: 'Földbe süllyesztett akna a mágnesszelepek és elzárók számára, zöld, járható fedéllel.',
    vcim: 'Méret',
    v: [
      { c: 'SZA-K', l: 'kerek, 1–2 szelephez', ar: 3990, k: 12, sp: [['Méret', 'Ø 25 cm, magasság 23 cm']] },
      { c: 'SZA-T', l: 'téglalap, 3–4 szelephez', ar: 8490, k: 5, a: 1, sp: [['Méret', '53 × 38 cm, magasság 30 cm']] }
    ],
    sp: [['Anyag', 'PP'], ['Fedél', 'zöld, csavarral zárható']],
    rel: ['magnesszelep', 'vezerlo'] },

  /* ── Szűrők és nyomáscsökkentők ── */
  { id: 'lamellas-szuro', kat: 'szurok', tipus: 'Szűrő', kep: 'lamellas-szuro', egys: 'db',
    nev: 'Lamellás szűrő, 120 mesh',
    le: 'Csepegtető rendszer elejére szerelendő szűrő. A lamellacsomag kiszerelhető és vízsugárral tisztítható.',
    vcim: 'Csatlakozás',
    v: [
      { c: 'LSZ-34', l: '3/4"', ar: 3690, k: 17, m: '3/4"', sp: [['Csatlakozás', '3/4" KM'], ['Átfolyás', 'legfeljebb 5 m³/h']] },
      { c: 'LSZ-1', l: '1"', ar: 4690, k: 10, m: '1"', sp: [['Csatlakozás', '1" KM'], ['Átfolyás', 'legfeljebb 7 m³/h']] },
      { c: 'LSZ-112', l: '1 1/2"', ar: 13900, k: 0, m: '1 1/2"', sp: [['Csatlakozás', '1 1/2" KM'], ['Átfolyás', 'legfeljebb 15 m³/h']] }
    ],
    sp: [['Szűrőfinomság', '120 mesh (130 µm)'], ['Legnagyobb nyomás', '8 bar'], ['Ház', 'átlátszó, UV-álló PP']],
    rel: ['nyomascsokkento', 'nyomasmero', 'csepegtetocso-16'] },

  { id: 'nyomascsokkento', kat: 'szurok', tipus: 'Nyomáscsökkentő', kep: 'nyomascsokkento', egys: 'db',
    nev: 'Nyomáscsökkentő, sárgaréz, állítható, nyomásmérővel',
    le: 'A hálózati nyomást a beállított értékre csökkenti. Csepegtető rendszer és csepegtetőszalag elé, ha a nyomás 4 bar fölött van.',
    vcim: 'Csatlakozás',
    v: [
      { c: 'NYCS-34', l: '3/4" BM', ar: 14900, k: 4, m: '3/4"' },
      { c: 'NYCS-1', l: '1" BM', ar: 17900, k: 2, m: '1"' }
    ],
    sp: [['Beállítható kimenő nyomás', '1–6 bar'], ['Legnagyobb bemenő nyomás', '16 bar'], ['Anyag', 'sárgaréz'], ['Nyomásmérő', '0–10 bar, tartozék']],
    rel: ['lamellas-szuro', 'nyomasmero', 'csepegtetoszalag-16'] },

  { id: 'nyomasmero', kat: 'szurok', tipus: 'Nyomásmérő', kep: 'nyomasmero', egys: 'db',
    nev: 'Nyomásmérő 0–6 bar, 63 mm, 1/4" alsó csatlakozás',
    le: 'Rendszernyomás ellenőrzéséhez szűrő vagy nyomáscsökkentő után. A méréshez T-idom vagy mérőcsonk szükséges.',
    v: [{ c: 'NYM-6', l: '0–6 bar', ar: 2490, k: 21, m: '1/4"' }],
    sp: [['Mérési tartomány', '0–6 bar'], ['Átmérő', '63 mm'], ['Csatlakozás', '1/4" KM, alsó'], ['Ház', 'acél, sárgaréz csatlakozó']],
    rel: ['nyomascsokkento', 'lamellas-szuro'] }
];

window.KIEMELT = ['csepegtetocso-16', 'szektoros', 'rotoros', 'locsolotomlo', 'csapidozito', 'vezerlo', 'lamellas-szuro', 'kpe-cso'];
