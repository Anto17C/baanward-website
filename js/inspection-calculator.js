// Inspection price calculator. Client prices only, as on the published price cards of December 2026.
// Nothing leaves the browser: the choice is written into the visitor's own message, which they send themselves.
(function () {
  var KEY = 'bw-inspection-estimate';
  // Largest usable area in m², then Standard for 1, 2 and 3 visits, then Premium for 1, 2 and 3 visits.
  var HOMES = {
    condo: { name: 'Condo', min: 15, start: 35, bands: [
      [25, 5490, 7490, 9990, 8400, 11400, 13900], [40, 5990, 7990, 10490, 8900, 11900, 14400], [50, 6990, 9490, 12490, 10400, 13400, 16400],
      [80, 7990, 10990, 13990, 11900, 14900, 17900], [110, 8990, 11990, 15490, 13400, 16400, 19900]] },
    townhome: { name: 'Townhome', min: 0, start: 100, bands: [
      [100, 8990, 12490, 16490, 13400, 16900, 20900], [150, 9990, 13490, 17490, 14900, 18400, 22400], [190, 10990, 14490, 18490, 16400, 19900, 23900],
      [220, 11990, 15490, 19490, 17900, 21400, 25400], [250, 12990, 16490, 20490, 19400, 22900, 26900]] },
    house: { name: 'House', min: 0, start: 110, bands: [
      [110, 9990, 13990, 18490, 14900, 18900, 23400], [150, 10990, 14990, 19490, 16400, 20400, 24900], [190, 11990, 15990, 20490, 17900, 21900, 26400],
      [220, 12990, 16990, 21490, 19400, 23400, 27900], [250, 13990, 17990, 22490, 20900, 24900, 29400]] },
    villa: { name: 'Pool villa', min: 0, start: 150, bands: [
      [150, 13990, 17990, 22990, 20900, 24900, 29900], [250, 15990, 19990, 24990, 23900, 27900, 32900], [350, 17990, 21990, 26990, 26900, 30900, 35900],
      [450, 19990, 23990, 28990, 29900, 33900, 38900]] }
  };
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
  var baht = function (n) { return '฿' + String(n).replace(/\B(?=(\d{3})+$)/g, ','); };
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
    var size = Math.ceil(parseFloat(area.value)), known = size > 0;
    if (known) range.value = size;
    var visits = Number(picked('visits')), premium = picked('package') === 'premium', pack = premium ? 'Premium' : 'Standard';
    var band = -1;
    if (known && size >= home.min) for (var i = 0; i < bands.length && band < 0; i++) if (size <= bands[i][0]) band = i;
    var row = band < 0 ? null : bands[band], at = premium ? 4 : 1, price = row && row[at + visits - 1];
    var low = band > 0 ? bands[band - 1][0] + 1 : home.min;
    var label = row ? (low ? low + '–' + row[0] : 'up to ' + row[0]) + ' m²' : known ? size + ' m²' : 'size not known yet';
    var often = visits + (visits > 1 ? ' visits' : ' visit');
    get('calc-total').textContent = price ? baht(price) : known ? 'Price on Request' : 'Enter the Size';
    get('calc-total').classList.toggle('is-text', !price);
    get('calc-choice').textContent = home.name + ', ' + label + ' · ' + pack + ' · ' + often;
    get('calc-lines').textContent = '';
    if (price) {
      line('First visit', baht(row[at]));
      if (visits > 1) line('Second visit', '+ ' + baht(row[at + 1] - row[at]));
      if (visits > 2) line('Third visit', '+ ' + baht(row[at + 2] - row[at + 1]));
      line('Report', 'Within 5 working days');
    } else if (known) line(size > max ? 'Over ' + max + ' m²' : 'Under ' + home.min + ' m²', 'Quoted for your home');
    var where = place.value === 'other' ? 'somewhere else in Thailand' : place.value;
    get('calc-travel').textContent = !where ? 'Choose a place to see if travel may be added.' :
      REGULAR.indexOf(place.value) > -1 ? place.value + ' is in our regular area. Your quotation confirms the date and the final price.' :
      'Travel may be added here. We confirm availability and the cost before you decide.';
    now = { home: key, place: place.value === 'other' ? '' : place.value, text: 'I would like to ask about a property inspection: ' + home.name.toLowerCase() + (known ? ', ' + size + ' m²' : '') + (where ? ', ' + where : '') + ', ' + pack + ' package, ' + often + '. ' + (price ? 'Website estimate: ' + baht(price) + '.' : 'Please send me a price.') };
    get('calc-chat').href = 'https://wa.me/66820500343?text=' + encodeURIComponent('Hello Baanward, ' + now.text);
  }
  range.addEventListener('input', function () { touched = true; area.value = range.value; update(); });
  area.addEventListener('input', function () { touched = true; update(); });
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  get('calc-ask').addEventListener('click', function () { try { sessionStorage.setItem(KEY, JSON.stringify(now)); } catch (e) {} });
  update();
})();
