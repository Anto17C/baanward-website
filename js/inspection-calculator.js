// Inspection price calculator. Client prices only, as on the published price cards of December 2026.
// Nothing leaves the browser: the choice is written into the visitor's own message, which they send themselves.
(function () {
  var KEY = 'bw-inspection-estimate';
  // Largest usable area in m², then Standard for 1, 2 and 3 visits, then Premium for 1, 2 and 3 visits.
  var HOMES = {
    condo: { min: 15, start: 35, bands: [
      [25, 5490, 7490, 9990, 8400, 11400, 13900], [40, 5990, 7990, 10490, 8900, 11900, 14400], [50, 6990, 9490, 12490, 10400, 13400, 16400],
      [80, 7990, 10990, 13990, 11900, 14900, 17900], [110, 8990, 11990, 15490, 13400, 16400, 19900]] },
    townhome: { min: 0, start: 100, bands: [
      [100, 8990, 12490, 16490, 13400, 16900, 20900], [150, 9990, 13490, 17490, 14900, 18400, 22400], [190, 10990, 14490, 18490, 16400, 19900, 23900],
      [220, 11990, 15490, 19490, 17900, 21400, 25400], [250, 12990, 16490, 20490, 19400, 22900, 26900]] },
    house: { min: 0, start: 110, bands: [
      [110, 9990, 13990, 18490, 14900, 18900, 23400], [150, 10990, 14990, 19490, 16400, 20400, 24900], [190, 11990, 15990, 20490, 17900, 21900, 26400],
      [220, 12990, 16990, 21490, 19400, 23400, 27900], [250, 13990, 17990, 22490, 20900, 24900, 29400]] },
    villa: { min: 0, start: 150, bands: [
      [150, 13990, 17990, 22990, 20900, 24900, 29900], [250, 15990, 19990, 24990, 23900, 27900, 32900], [350, 17990, 21990, 26990, 26900, 30900, 35900],
      [450, 19990, 23990, 28990, 29900, 33900, 38900]] }
  };
  // Words for each language of the website. The prices above are the same for all.
  var TEXT = {
    en: { homes: { condo: 'Condo', townhome: 'Townhome', house: 'House', villa: 'Pool villa' }, unit: ' m²', upto: 'up to ', unknown: 'size not known yet', visits: ['1 visit', '2 visits', '3 visits'],
      request: 'Price on Request', enter: 'Enter the Size', first: 'First visit', second: 'Second visit', third: 'Third visit', report: 'Report', days: 'Within 5 working days', over: 'Over ', under: 'Under ', quoted: 'Quoted for your home',
      choose: 'Choose a place to see if travel may be added.', regular: '{place} is in our regular area. Your quotation confirms the date and the final price.', travel: 'Travel may be added here. We confirm availability and the cost before you decide.', other: 'somewhere else in Thailand',
      ask: 'I would like to ask about a property inspection: ', pack: ' package', priced: 'Website estimate: {price}.', unpriced: 'Please send me a price.', hello: 'Hello Baanward, ' },
    de: { homes: { condo: 'Eigentumswohnung', townhome: 'Reihenhaus', house: 'Haus', villa: 'Poolvilla' }, unit: ' m²', upto: 'bis ', unknown: 'Größe noch nicht bekannt', visits: ['1 Besuch', '2 Besuche', '3 Besuche'],
      request: 'Preis auf Anfrage', enter: 'Größe eingeben', first: 'Erster Besuch', second: 'Zweiter Besuch', third: 'Dritter Besuch', report: 'Bericht', days: 'Innerhalb von 5 Werktagen', over: 'Über ', under: 'Unter ', quoted: 'Individuelles Angebot',
      choose: 'Wählen Sie einen Ort, um zu sehen, ob Reisekosten hinzukommen können.', regular: '{place} gehört zu unserem regulären Gebiet. Ihr Angebot bestätigt den Termin und den Endpreis.', travel: 'Hier können Reisekosten hinzukommen. Verfügbarkeit und Kosten bestätigen wir, bevor Sie entscheiden.', other: 'anderswo in Thailand',
      ask: 'Ich interessiere mich für eine Immobilieninspektion: ', pack: '-Paket', priced: 'Schätzung auf der Website: {price}.', unpriced: 'Bitte senden Sie mir einen Preis.', hello: 'Hallo Baanward! ' },
    fr: { homes: { condo: 'Condo', townhome: 'Maison de ville', house: 'Maison', villa: 'Villa avec piscine' }, unit: ' m²', upto: 'jusqu’à ', unknown: 'surface pas encore connue', visits: ['1 visite', '2 visites', '3 visites'],
      request: 'Prix sur demande', enter: 'Indiquez la surface', first: 'Première visite', second: 'Deuxième visite', third: 'Troisième visite', report: 'Rapport', days: 'Sous 5 jours ouvrés', over: 'Plus de ', under: 'Moins de ', quoted: 'Devis pour votre logement',
      choose: 'Choisissez un lieu pour savoir si des frais de déplacement peuvent s’ajouter.', regular: '{place} fait partie de notre zone habituelle. Votre devis confirme la date et le prix final.', travel: 'Des frais de déplacement peuvent s’ajouter ici. Nous confirmons la disponibilité et le coût avant votre décision.', other: 'ailleurs en Thaïlande',
      ask: 'Je souhaite me renseigner sur une inspection immobilière : ', packBefore: 'formule ', priced: 'Estimation du site : {price}.', unpriced: 'Merci de m’envoyer un prix.', hello: 'Bonjour Baanward. ' },
    ru: { homes: { condo: 'Квартира (кондоминиум)', townhome: 'Таунхаус', house: 'Дом', villa: 'Вилла с бассейном' }, unit: ' м²', upto: 'до ', unknown: 'площадь пока неизвестна', visits: ['1 визит', '2 визита', '3 визита'],
      request: 'Цена по запросу', enter: 'Укажите площадь', first: 'Первый визит', second: 'Второй визит', third: 'Третий визит', report: 'Отчёт', days: 'В течение 5 рабочих дней', over: 'Более ', under: 'Менее ', quoted: 'Индивидуальная смета',
      choose: 'Выберите место, чтобы узнать, могут ли добавиться расходы на дорогу.', regular: '{place}: это наш обычный район работы. Смета подтверждает дату и окончательную цену.', travel: 'Здесь могут добавиться расходы на дорогу. Мы подтвердим доступность и стоимость до вашего решения.', other: 'другое место в Таиланде',
      ask: 'Меня интересует осмотр недвижимости: ', packBefore: 'пакет ', priced: 'Расчёт на сайте: {price}.', unpriced: 'Пришлите, пожалуйста, цену.', hello: 'Здравствуйте, Baanward! ' },
    zh: { homes: { condo: '公寓', townhome: '联排房屋', house: '独栋房屋', villa: '泳池别墅' }, unit: ' 平方米', upto: '不超过 ', unknown: '面积未知', visits: ['1 次上门', '2 次上门', '3 次上门'], comma: '，', stop: '。',
      request: '价格请咨询', enter: '请输入面积', first: '第一次上门', second: '第二次上门', third: '第三次上门', report: '报告', days: '5 个工作日内', over: '超过 ', under: '小于 ', quoted: '为您的房子单独报价',
      choose: '选择地点，查看是否可能产生差旅费用。', regular: '{place}在我们的常规服务区内。报价会确认日期和最终价格。', travel: '此地可能产生差旅费用。我们会在您决定之前确认可安排时间和费用。', other: '泰国其他地区',
      ask: '我想咨询房产检验：', pack: ' 套餐', priced: '网站估价：{price}。', unpriced: '请把价格发给我。', hello: '您好，Baanward！' },
    th: { homes: { condo: 'คอนโด', townhome: 'ทาวน์โฮม', house: 'บ้าน', villa: 'พูลวิลล่า' }, unit: ' ตร.ม.', upto: 'ไม่เกิน ', unknown: 'ยังไม่ทราบขนาด', visits: ['1 ครั้ง', '2 ครั้ง', '3 ครั้ง'], comma: ' ', stop: ' ',
      request: 'กรุณาสอบถามราคา', enter: 'กรุณาใส่ขนาด', first: 'ครั้งที่ 1', second: 'ครั้งที่ 2', third: 'ครั้งที่ 3', report: 'รายงาน', days: 'ภายใน 5 วันทำการ', over: 'เกิน ', under: 'ต่ำกว่า ', quoted: 'เสนอราคาตามบ้านของคุณ',
      choose: 'เลือกที่ตั้งเพื่อดูว่าอาจมีค่าเดินทางเพิ่มหรือไม่', regular: '{place}อยู่ในพื้นที่ให้บริการประจำของเรา ใบเสนอราคาจะยืนยันวันที่และราคาสุดท้าย', travel: 'พื้นที่นี้อาจมีค่าเดินทางเพิ่ม เราจะยืนยันความพร้อมให้บริการและค่าใช้จ่ายก่อนที่คุณจะตัดสินใจ', other: 'ที่อื่นในประเทศไทย',
      ask: 'สนใจสอบถามการตรวจบ้านและคอนโด: ', packBefore: 'แพ็กเกจ ', priced: 'ราคาประเมินจากเว็บไซต์ {price}', unpriced: 'กรุณาส่งราคาให้ด้วย', hello: 'สวัสดี Baanward ' }
  };
  var lang = (document.documentElement.lang || 'en').slice(0, 2), t = TEXT[lang] || TEXT.en, comma = t.comma || ', ', gap = { de: '.', fr: '\u00a0', ru: '\u00a0' }[lang];
  var REGULAR = ['Pattaya', 'Chonburi', 'Rayong', 'Bangkok'];

  // Contact page: put the estimate into an empty message, once, only after a click on "Ask for This Inspection".
  var message = document.getElementById('concern');
  if (message) {
    try {
      var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      sessionStorage.removeItem(KEY);
      if (saved && !message.value) {
        message.value = saved.text;
        var type = document.getElementById('property-type'), city = document.getElementById('location');
        if (type && !type.value) type.selectedIndex = saved.home === 'condo' ? 1 : 2;
        if (city && !city.value && saved.place) city.value = saved.place;
      }
    } catch (e) {}
    return;
  }

  var form = document.getElementById('inspection-calculator');
  if (!form) return;
  var get = function (id) { return document.getElementById(id); };
  var range = get('calc-range'), area = get('calc-area'), place = get('calc-place'), touched = false, last = 'condo', now;
  var baht = function (n) { var x = String(n).replace(/\B(?=(\d{3})+$)/g, gap || ','); return gap ? x + '\u00a0฿' : '฿' + x; };
  var number = function (n) { return gap ? String(n).replace('.', ',') : String(n); };
  var picked = function (name) { return form.querySelector('input[name="' + name + '"]:checked').value; };

  function line(label, value) {
    var row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = label; dd.textContent = value; row.appendChild(dt); row.appendChild(dd); get('calc-lines').appendChild(row);
  }
  function update() {
    var key = picked('home'), home = HOMES[key], bands = home.bands, max = bands[bands.length - 1][0];
    if (key !== last) {
      range.min = home.min || 20; range.max = max;
      if (!touched) area.value = home.start;
      last = key;
    }
    // The home must fit as measured. Only then is the area rounded up to find its price band.
    var measured = parseFloat(area.value), size = Math.ceil(measured), known = size > 0, fits = known && measured >= home.min && measured <= max;
    if (known) range.value = size;
    var visits = Number(picked('visits')), premium = picked('package') === 'premium', pack = premium ? 'Premium' : 'Standard';
    var band = -1;
    if (fits) for (var i = 0; i < bands.length && band < 0; i++) if (size <= bands[i][0]) band = i;
    var row = band < 0 ? null : bands[band], at = premium ? 4 : 1, price = row && row[at + visits - 1];
    var low = band > 0 ? bands[band - 1][0] + 1 : home.min;
    var label = row ? (low ? low + '–' + row[0] : t.upto + row[0]) + t.unit : known ? number(measured) + t.unit : t.unknown;
    var often = t.visits[visits - 1], name = t.homes[key];
    get('calc-total').textContent = price ? baht(price) : known ? t.request : t.enter;
    get('calc-total').classList.toggle('is-text', !price);
    get('calc-choice').textContent = name + comma + label + ' · ' + pack + ' · ' + often;
    get('calc-lines').textContent = '';
    if (price) {
      line(t.first, baht(row[at]));
      if (visits > 1) line(t.second, '+ ' + baht(row[at + 1] - row[at]));
      if (visits > 2) line(t.third, '+ ' + baht(row[at + 2] - row[at + 1]));
      line(t.report, t.days);
    } else if (known) line(measured > max ? t.over + max + t.unit : t.under + home.min + t.unit, t.quoted);
    var where = !place.value ? '' : place.value === 'other' ? t.other : place.options[place.selectedIndex].text;
    get('calc-travel').textContent = !where ? t.choose :
      REGULAR.indexOf(place.value) > -1 ? t.regular.replace('{place}', where) :
      t.travel;
    now = { home: key, place: place.value === 'other' ? '' : where, text: t.ask + (lang === 'en' ? name.toLowerCase() : name) + (known ? comma + number(fits ? size : measured) + t.unit : '') + (where ? comma + where : '') + comma + (t.packBefore || '') + pack + (t.pack || '') + comma + often + (t.stop || '. ') + (price ? t.priced.replace('{price}', baht(price)) : t.unpriced) };
    get('calc-chat').href = 'https://wa.me/66820500343?text=' + encodeURIComponent(t.hello + now.text);
  }
  range.addEventListener('input', function () { touched = true; area.value = range.value; update(); });
  area.addEventListener('input', function () { touched = true; update(); });
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  get('calc-ask').addEventListener('click', function () { try { sessionStorage.setItem(KEY, JSON.stringify(now)); } catch (e) {} });
  update();
})();
