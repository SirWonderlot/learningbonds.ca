// Figures for the Education Savings Summary (opened from the dashboard during the review call).
// One registered account per child: the Canada Learning Bond (CLB) plus the Canada Education Savings
// Grant (CESG) at a monthly contribution. Works in the browser and in Node.
// Federal rules checked on canada.ca 2026-11-04 (CLB) and 2026-11-16 (CESG). Update income limits yearly.
(function (root) {
  var L = {
    basicRate: 0.20, roomYear: 500, basicYearMax: 1000, grantLifetime: 7200,
    extraOn: 500, extraHigh: 58523, extraLow: 117045, lastGrantAge: 17,
    lateTotal: 2000, lateYearly: 100, lateYears: 4,          // the rule for ages 16 and 17
    bondFirst: 500, bondYear: 100, bondLastAge: 15, bondMax: 2000, bondBeforeAge: 21,
    contribLifetime: 50000,
    // CLB income limit by number of children, July 2026 to June 2027 (1 to 3: at or below; 4 or more: below)
    bondIncome: { 1: 58523, 2: 58523, 3: 58523, 4: 66036, 5: 73577, 6: 81117 }
  };
  // Income bands offered on the page. 'bond' only differs from 'low' for families of four or more.
  function bands(kids) {
    var lim = L.bondIncome[Math.min(kids, 6)], out = [{ key: 'low', upTo: L.extraHigh, bond: true, extra: 0.20 }];
    if (kids > 3) out.push({ key: 'bond', from: L.extraHigh, under: lim, bond: true, extra: 0.10 });
    out.push({ key: 'mid', from: kids > 3 ? lim : L.extraHigh, upTo: L.extraLow, bond: false, extra: 0.10 });
    out.push({ key: 'high', from: L.extraLow, bond: false, extra: 0 });
    return out;
  }
  // The Bond earned up to and including this age.
  function bondTo(age) { return Math.min(L.bondFirst + L.bondYear * Math.min(age, L.bondLastAge), L.bondMax); }

  // c: { birth, monthly, band, rate, now: Date }. Month by month from next month to the end of the year they
  // turn 17, which is the last year the grant is paid. Only the year of birth is known, so "age" is the
  // age they turn in the year, and each later $100 of the Bond is put in July.
  function project(c) {
    var y0 = c.now.getFullYear(), m0 = c.now.getMonth() + 1;        // first month of contributions (0 to 11, or 12 = January)
    if (m0 > 11) { m0 = 0; y0++; }
    var ageNow = c.now.getFullYear() - c.birth, lastYear = c.birth + L.lastGrantAge;
    var bondNow = c.band.bond && ageNow < L.bondBeforeAge ? bondTo(ageNow) : 0;
    var bondLeft = c.band.bond && ageNow <= L.bondLastAge ? L.bondMax - bondNow : 0;
    var r = Math.pow(1 + c.rate, 1 / 12) - 1;
    var t = { contrib: 0, basic: 0, extra: 0, bond: bondNow }, value = bondNow, bondValue = bondNow;
    var room = L.roomYear * (Math.min(c.now.getFullYear(), lastYear) - c.birth + 1);
    var by15 = 0, years100 = 0, rows = [], blocked = false;
    for (var y = y0; y <= lastYear; y++) {
      var age = y - c.birth, yr = { contrib: 0, basic: 0, extra: 0, bond: 0 };
      if (y > c.now.getFullYear()) room += L.roomYear;
      var ok = age <= 15 || by15 >= L.lateTotal || years100 >= L.lateYears;
      for (var m = (y === y0 ? m0 : 0); m < 12; m++) {
        value *= 1 + r; bondValue *= 1 + r;
        var b = c.band.bond && m === 6 && age > ageNow && age <= L.bondLastAge ? Math.min(L.bondYear, L.bondMax - t.bond) : 0;
        var dep = Math.min(c.monthly, L.contribLifetime - t.contrib), basic = 0, extra = 0;
        if (dep > 0 && !ok) blocked = true;
        if (ok && dep > 0) {
          var cap = L.grantLifetime - t.basic - t.extra;
          basic = Math.max(0, Math.min(dep * L.basicRate, room, L.basicYearMax - yr.basic, cap));
          extra = Math.max(0, Math.min(Math.min(dep, Math.max(0, L.extraOn - yr.contrib)) * c.band.extra, cap - basic));
        }
        room -= basic;
        t.contrib += dep; t.basic += basic; t.extra += extra; t.bond += b;
        yr.contrib += dep; yr.basic += basic; yr.extra += extra; yr.bond += b;
        value += dep + basic + extra + b; bondValue += b;
      }
      if (age <= 15) { by15 += yr.contrib; if (yr.contrib >= L.lateYearly) years100++; }
      rows.push({ year: y, age: age, contrib: yr.contrib, grant: yr.basic + yr.extra, bond: yr.bond,
        bondTotal: t.bond, bondValue: bondValue, value: value });
    }
    var grants = t.basic + t.extra;
    return { ageNow: ageNow, bondNow: bondNow, bondLater: bondLeft, bond: t.bond, bondValue: bondValue,
      contrib: t.contrib, basic: t.basic, extra: t.extra, grants: grants, value: value,
      growth: value - t.contrib - grants - t.bond, rows: rows, blocked: blocked, full: grants >= L.grantLifetime - 0.5 };
  }
  // The words for an income band, the same on the form and the summary.
  function bandLabel(b) {
    var d = function (n) { return '$' + n.toLocaleString('en-CA'); };
    if (b.key === 'low') return d(b.upTo) + ' or less';
    if (b.key === 'high') return 'More than ' + d(b.from);
    if (b.under) return d(b.from + 1) + ' to ' + d(b.under - 1);
    return d(b.from === L.extraHigh ? b.from + 1 : b.from) + ' to ' + d(b.upTo);
  }
  // The smallest whole-dollar monthly contribution that collects the most grant this child can still get.
  // $417 a month is $5,000 a year, the most that earns the basic grant in one year. null: no grant is possible.
  function maximizer(c) {
    var at = function (m) { return project({ birth: c.birth, band: c.band, now: c.now, rate: 0, monthly: m }).grants; };
    // Every amount is tried: for a young child, very high amounts reach the $50,000 limit early and collect less.
    var got = [], most = 0, m;
    for (m = 1; m <= 417; m++) { got[m] = at(m); most = Math.max(most, got[m]); }
    if (!most) return null;
    for (m = 1; got[m] < most - 0.5; m++);
    return m;
  }
  // Five everyday amounts, all below the maximizer, then the maximizer last.
  function amounts(c) {
    var max = maximizer(c), list = [];
    [25, 50, 100, 150, 200, 75, 125, 175].forEach(function (m) { if (list.length < 5 && (max === null || m < max)) list.push(m); });
    list.sort(function (a, b) { return a - b; });
    if (max !== null) list.push(max);
    return { list: list, max: max };
  }
  var api = { L: L, bands: bands, bandLabel: bandLabel, maximizer: maximizer, amounts: amounts, bondTo: bondTo, project: project };
  if (typeof module !== 'undefined') module.exports = api; else root.CESP = api;
})(this);
