/* Astro engine: low-precision planetary positions (Schlyter method, ~1° accuracy),
   ascendant, ayanamsa, nakshatra, tithi. Pure functions, no DOM. */
const RAD = Math.PI / 180;
const norm = x => ((x % 360) + 360) % 360;
const sinD = x => Math.sin(x * RAD), cosD = x => Math.cos(x * RAD);

function elements(d) {
  return {
    Sun:     { N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.0470 + 0.9856002585 * d },
    Moon:    { N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d },
    Mercury: { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d },
    Venus:   { N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d },
    Mars:    { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d },
    Jupiter: { N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d },
    Saturn:  { N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d },
  };
}

function orbit(el) {
  const M = norm(el.M) * RAD, e = el.e;
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  for (let k = 0; k < 10; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xv = el.a * (Math.cos(E) - e), yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv) / RAD, r = Math.hypot(xv, yv);
  const N = el.N * RAD, i = el.i * RAD, vw = (v + el.w) * RAD;
  return {
    x: r * (Math.cos(N) * Math.cos(vw) - Math.sin(N) * Math.sin(vw) * Math.cos(i)),
    y: r * (Math.sin(N) * Math.cos(vw) + Math.cos(N) * Math.sin(vw) * Math.cos(i)),
  };
}

function rotate(p, deg) {
  const c = cosD(deg), s = sinD(deg);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

/* Tropical geocentric ecliptic longitudes (of date) */
function rawLongitudes(jd) {
  const d = jd - 2451543.5, el = elements(d), out = {};
  const s = orbit(el.Sun);
  out.Sun = norm(Math.atan2(s.y, s.x) / RAD);

  const m = orbit(el.Moon);
  const Ms = norm(el.Sun.M), Mm = norm(el.Moon.M);
  const Ls = norm(el.Sun.M + el.Sun.w), Lm = norm(el.Moon.M + el.Moon.w + el.Moon.N);
  const D = Lm - Ls, F = Lm - el.Moon.N;
  out.Moon = norm(Math.atan2(m.y, m.x) / RAD
    - 1.274 * sinD(Mm - 2 * D) + 0.658 * sinD(2 * D) - 0.186 * sinD(Ms)
    - 0.059 * sinD(2 * Mm - 2 * D) - 0.057 * sinD(Mm - 2 * D + Ms) + 0.053 * sinD(Mm + 2 * D)
    + 0.046 * sinD(2 * D - Ms) + 0.041 * sinD(Mm - Ms) - 0.035 * sinD(D)
    - 0.031 * sinD(Mm + Ms) - 0.015 * sinD(2 * F - 2 * D) + 0.011 * sinD(Mm - 4 * D));

  const Mj = norm(el.Jupiter.M), Mst = norm(el.Saturn.M);
  const pert = {
    Jupiter: -0.332 * sinD(2 * Mj - 5 * Mst - 67.6) - 0.056 * sinD(2 * Mj - 2 * Mst + 21) + 0.042 * sinD(3 * Mj - 5 * Mst + 21)
      - 0.036 * sinD(Mj - 2 * Mst) + 0.022 * cosD(Mj - Mst) + 0.023 * sinD(2 * Mj - 3 * Mst + 52) - 0.016 * sinD(Mj - 5 * Mst - 69),
    Saturn: 0.812 * sinD(2 * Mj - 5 * Mst - 67.6) - 0.229 * cosD(2 * Mj - 4 * Mst - 2) + 0.119 * sinD(Mj - 2 * Mst - 3)
      + 0.046 * sinD(2 * Mj - 6 * Mst - 69) + 0.014 * sinD(Mj - 3 * Mst + 32),
  };
  for (const p of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) {
    let h = orbit(el[p]);
    if (pert[p]) h = rotate(h, pert[p]);
    out[p] = norm(Math.atan2(h.y + s.y, h.x + s.x) / RAD);
  }
  out.Rahu = norm(el.Moon.N);
  out.Ketu = norm(out.Rahu + 180);
  return out;
}

const PLANET_KEYS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu', 'Ketu'];

function ayanamsa(jd) { return 23.853 + (jd - 2451545) / 365.25 * 0.0139694; }

function positions(jd, sidereal) {
  const a = rawLongitudes(jd), b = rawLongitudes(jd + 0.25);
  const ay = sidereal ? ayanamsa(jd) : 0;
  return PLANET_KEYS.map(k => {
    let speed = b[k] - a[k];
    if (speed > 180) speed -= 360; if (speed < -180) speed += 360;
    const retro = k === 'Rahu' || k === 'Ketu' ? true : (k === 'Sun' || k === 'Moon' ? false : speed < 0);
    return { key: k, lon: norm(a[k] - ay), retro };
  });
}

function ascendant(jd, lat, lonEast, sidereal) {
  const gmst = norm(280.46061837 + 360.98564736629 * (jd - 2451545));
  const t = norm(gmst + lonEast) * RAD;
  const eps = (23.4393 - 3.563e-7 * (jd - 2451543.5)) * RAD;
  const asc = Math.atan2(Math.cos(t), -(Math.sin(t) * Math.cos(eps) + Math.tan(lat * RAD) * Math.sin(eps))) / RAD;
  return norm(asc - (sidereal ? ayanamsa(jd) : 0));
}

function jdFromLocal(y, mo, d, hh, mm, tz) {
  return (Date.UTC(y, mo - 1, d, hh, mm) - tz * 3600000) / 86400000 + 2440587.5;
}
function jdFromDate(date) { return date.getTime() / 86400000 + 2440587.5; }

function nakshatra(siderealMoon) {
  const span = 360 / 27, idx = Math.floor(siderealMoon / span);
  return { idx, pada: Math.floor((siderealMoon % span) / (span / 4)) + 1 };
}
function tithi(sunLon, moonLon) {
  const e = norm(moonLon - sunLon);
  return { idx: Math.floor(e / 12), elong: e, shukla: e < 180, illum: (1 - cosD(e)) / 2 };
}

/* Western sun sign from calendar date (tropical) */
function sunSignByDate(m, d) {
  const cut = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22]; // day the next sign starts, Jan..Dec
  // Jan 20 -> Aquarius(10)
  const startSign = [9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8]; // sign before cut in month m
  return d >= cut[m - 1] ? (startSign[m - 1] + 1) % 12 : startSign[m - 1];
}

if (typeof module !== 'undefined') module.exports = { rawLongitudes, positions, ascendant, ayanamsa, jdFromLocal, nakshatra, tithi, sunSignByDate, norm };
