/* Light of the World Travel Agency — interactions du site (sans dépendance) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* En-tête : ombre au défilement */
  var entete = document.querySelector('.entete');
  function defile() { if (entete) entete.classList.toggle('defile', window.scrollY > 10); }
  window.addEventListener('scroll', defile, { passive: true });
  defile();

  /* Menu mobile et sous-menus */
  var burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var ouvert = document.body.classList.toggle('menu-ouvert');
    burger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
  });
  document.querySelectorAll('.deroulant > button').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.parentElement, o = d.classList.toggle('ouvert');
      b.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.deroulant.ouvert').forEach(function (d) {
      if (!d.contains(e.target) && window.innerWidth > 980) d.classList.remove('ouvert');
    });
  });

  /* Apparition au défilement */
  var vus = document.querySelectorAll('.apparait, .etapes');
  if ('IntersectionObserver' in window && !calme) {
    var obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); obs.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    vus.forEach(function (el) { obs.observe(el); });
  } else vus.forEach(function (el) { el.classList.add('vu'); });

  /* Cartes en relief : inclinaison 3D qui suit la souris */
  if (!calme && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-relief]').forEach(function (c) {
      c.style.transformStyle = 'preserve-3d';
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transition = 'transform .1s';
        c.style.transform = 'perspective(900px) rotateX(' + (-y * 8).toFixed(2) + 'deg) rotateY(' + (x * 10).toFixed(2) + 'deg) translateY(-6px)';
        c.style.setProperty('--mx', (x + 0.5) * 100 + '%');
        c.style.setProperty('--my', (y + 0.5) * 100 + '%');
      });
      c.addEventListener('pointerleave', function () {
        c.style.transition = 'transform .6s cubic-bezier(.2,.7,.2,1)';
        c.style.transform = '';
      });
    });
    /* Boutons « aimantés » */
    document.querySelectorAll('.btn-ambre, .flottant').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* Témoignages : flèches */
  document.querySelectorAll('[data-defile]').forEach(function (zone) {
    var piste = document.getElementById(zone.getAttribute('data-defile'));
    if (!piste) return;
    zone.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var pas = piste.firstElementChild ? piste.firstElementChild.getBoundingClientRect().width + 24 : 300;
        piste.scrollBy({ left: b.dataset.sens === 'prec' ? -pas : pas, behavior: calme ? 'auto' : 'smooth' });
      });
    });
  });

  /* Formulaire de contact : ouvre WhatsApp avec le message prêt */
  var form = document.getElementById('form-contact');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var lignes = ['Bonjour Light of the World,', '',
      'Nom : ' + (f.get('nom') || ''),
      'Téléphone : ' + (f.get('tel') || ''),
      'Destination : ' + (f.get('destination') || ''),
      'Niveau d’études : ' + (f.get('niveau') || ''), '',
      (f.get('message') || '')];
    window.open('https://wa.me/' + form.dataset.numero + '?text=' + encodeURIComponent(lignes.join('\n')), '_blank', 'noopener');
  });

  /* Simulateur de paiement d'une destination */
  document.querySelectorAll('[data-simulateur]').forEach(function (sim) {
    var boutons = sim.querySelectorAll('[data-etape]');
    var barre = sim.querySelector('.sim-barre span');
    var paye = sim.querySelector('[data-sim-paye]');
    var reste = sim.querySelector('[data-sim-reste]');
    var total = +sim.dataset.total;
    function choisir(b) {
      boutons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var p = +b.dataset.paye;
      barre.style.width = (p / total * 100) + '%';
      paye.textContent = p.toLocaleString('fr-FR') + ' USD';
      reste.textContent = (total - p).toLocaleString('fr-FR') + ' USD';
      sim.querySelector('[data-sim-texte]').textContent = b.dataset.texte;
    }
    boutons.forEach(function (b) { b.addEventListener('click', function () { choisir(b); }); });
    if (boutons[0]) choisir(boutons[0]);
  });

  /* Année du pied de page */
  document.querySelectorAll('[data-annee]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Globe 3D interactif ---------- */
  var canvas = document.getElementById('globe');
  if (canvas && canvas.getContext && window.TERRES) globe(canvas);

  function globe(cv) {
    var ctx = cv.getContext('2d');
    var RAD = Math.PI / 180;
    var T = window.TERRES, N = T.length / 2;
    var pts = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var la = T[2 * i] / 10 * RAD, lo = T[2 * i + 1] / 10 * RAD;
      pts[3 * i] = Math.cos(la) * Math.sin(lo);
      pts[3 * i + 1] = Math.sin(la);
      pts[3 * i + 2] = Math.cos(la) * Math.cos(lo);
    }
    var depart = { nom: 'Lubumbashi', lat: -11.66, lon: 27.48 };
    var lieux = JSON.parse(cv.dataset.lieux || '[]');
    lieux.forEach(function (l) { l.v = vec(l.lat, l.lon); l.t = Math.random(); });
    depart.v = vec(depart.lat, depart.lon);

    var rotY = 0 * RAD, rotX = 15 * RAD; /* longitude au centre, inclinaison */
    var cibleY = null, cibleX = null, vitesse = 0.0016, inertie = 0, actif = null, survol = null;
    var W = 0, H = 0, R = 0, dpr = 1, visible = true, glisse = false, px = 0, py = 0, derniere = 0;

    function vec(lat, lon) { lat *= RAD; lon *= RAD; return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)]; }
    function tourne(x, y, z) {
      var cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
      var y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      return [x1, y2, z2];
    }
    function ecran(p, h) { h = h || 1; return [W / 2 + p[0] * R * h, H / 2 - p[1] * R * h, p[2]]; }
    function slerp(a, b, t) {
      var d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
      var s = Math.sin(d), k1 = Math.sin((1 - t) * d) / s, k2 = Math.sin(t * d) / s;
      return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
    }

    function taille() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; R = Math.min(W, H) * 0.4;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function dessine(t) {
      ctx.clearRect(0, 0, W, H);
      /* halo */
      var g = ctx.createRadialGradient(W / 2, H / 2, R * 0.92, W / 2, H / 2, R * 1.24);
      g.addColorStop(0, 'rgba(255,174,1,0.18)'); g.addColorStop(1, 'rgba(255,174,1,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.24, 0, 7); ctx.fill();
      /* sphère */
      var s = ctx.createRadialGradient(W / 2 - R * .35, H / 2 - R * .4, R * .1, W / 2, H / 2, R);
      s.addColorStop(0, '#34343F'); s.addColorStop(1, '#16161D');
      ctx.fillStyle = s; ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,174,1,0.35)'; ctx.lineWidth = 1; ctx.stroke();

      /* terres */
      var taillePt = Math.max(1, R / 170);
      for (var i = 0; i < N; i++) {
        var p = tourne(pts[3 * i], pts[3 * i + 1], pts[3 * i + 2]);
        if (p[2] < -0.05) continue;
        var a = 0.18 + 0.7 * Math.max(0, p[2]);
        var lum = p[0] * -0.4 + p[1] * 0.5 + 0.6;
        ctx.fillStyle = 'rgba(' + (200 + 55 * lum | 0) + ',' + (200 + 30 * lum | 0) + ',' + (210 + 20 * lum | 0) + ',' + a.toFixed(2) + ')';
        var e = ecran(p);
        ctx.fillRect(e[0] - taillePt / 2, e[1] - taillePt / 2, taillePt, taillePt);
      }

      /* trajectoires */
      lieux.forEach(function (l) {
        var choisi = actif === l || survol === l;
        var points = [], k, n = 64;
        for (k = 0; k <= n; k++) {
          var q = slerp(depart.v, l.v, k / n), h = 1 + Math.sin(Math.PI * k / n) * 0.22;
          var r3 = tourne(q[0], q[1], q[2]);
          points.push([W / 2 + r3[0] * R * h, H / 2 - r3[1] * R * h, r3[2] * h]);
        }
        ctx.lineWidth = choisi ? 2.4 : 1.4;
        for (k = 0; k < n; k++) {
          var A = points[k], B = points[k + 1];
          var cache = (A[2] < 0 && Math.hypot(A[0] - W / 2, A[1] - H / 2) < R);
          if (cache) continue;
          ctx.strokeStyle = choisi ? 'rgba(255,174,1,0.95)' : 'rgba(255,174,1,0.45)';
          if (k % 2 && !choisi) continue;
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
        }
        /* avion qui voyage */
        l.t = (l.t + (calme ? 0 : 0.0035)) % 1;
        var idx = Math.floor(l.t * n), P = points[idx], Q = points[Math.min(n, idx + 1)];
        if (!(P[2] < 0 && Math.hypot(P[0] - W / 2, P[1] - H / 2) < R)) {
          avion(P[0], P[1], Math.atan2(Q[1] - P[1], Q[0] - P[0]), choisi ? 1.25 : 1);
        }
      });

      /* points d'arrivée */
      var tous = [depart].concat(lieux);
      tous.forEach(function (l) {
        var p = tourne(l.v[0], l.v[1], l.v[2]); l.ecran = null;
        if (p[2] < 0) return;
        var e = ecran(p); l.ecran = e;
        var base = l === depart, choisi = actif === l || survol === l;
        var pulse = calme ? 0 : (t / 900) % 1;
        ctx.beginPath(); ctx.arc(e[0], e[1], 5 + pulse * 14, 0, 7);
        ctx.strokeStyle = 'rgba(255,174,1,' + (0.7 * (1 - pulse)).toFixed(2) + ')'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(e[0], e[1], base ? 6 : 5, 0, 7);
        ctx.fillStyle = base ? '#FFAE01' : (choisi ? '#FFAE01' : '#FFFFFF'); ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#1C1C25'; ctx.stroke();
        /* étiquette */
        var txt = l.nom;
        ctx.font = '600 ' + (choisi || base ? 14 : 13) + 'px Montserrat, sans-serif';
        var w = ctx.measureText(txt).width + 18, dy = l.dy || -26, x = e[0] - w / 2, y = e[1] + dy - 13;
        ctx.fillStyle = choisi || base ? '#FFAE01' : 'rgba(255,255,255,0.94)';
        rond(x, y, w, 26, 13); ctx.fill();
        ctx.fillStyle = '#1C1C25'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, e[0], y + 13.5);
        l.boite = [x, y, w, 26];
      });
    }
    function rond(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function avion(x, y, ang, k) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(0.75 * k, 0.75 * k);
      ctx.fillStyle = '#FFAE01'; ctx.beginPath();
      ctx.moveTo(11, 0); ctx.bezierCurveTo(11, -1.5, 9.6, -2, 8, -2); ctx.lineTo(2.6, -2); ctx.lineTo(-3.2, -10.5); ctx.lineTo(-6.4, -10.5); ctx.lineTo(-2.8, -2); ctx.lineTo(-7.6, -2); ctx.lineTo(-10, -5.4); ctx.lineTo(-12.2, -5.4); ctx.lineTo(-10.6, 0);
      ctx.lineTo(-12.2, 5.4); ctx.lineTo(-10, 5.4); ctx.lineTo(-7.6, 2); ctx.lineTo(-2.8, 2); ctx.lineTo(-6.4, 10.5); ctx.lineTo(-3.2, 10.5); ctx.lineTo(2.6, 2); ctx.lineTo(8, 2); ctx.bezierCurveTo(9.6, 2, 11, 1.5, 11, 0); ctx.fill();
      ctx.restore();
    }

    /* Viser une destination : le globe tourne pour la montrer avec Lubumbashi */
    function vise(l) {
      actif = l;
      var m = slerp(depart.v, l.v, 0.5);
      cibleY = Math.atan2(m[0], m[2]);
      cibleX = Math.asin(m[1]);
      document.querySelectorAll('[data-lieu]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lieu === l.id ? 'true' : 'false'); });
      var fiche = document.getElementById('fiche-' + l.id);
      document.querySelectorAll('.globe-fiche').forEach(function (f) { f.hidden = f !== fiche; });
    }
    document.querySelectorAll('[data-lieu]').forEach(function (b) {
      b.addEventListener('click', function () { var l = lieux.filter(function (x) { return x.id === b.dataset.lieu; })[0]; if (l) vise(l); });
    });

    function boucle(t) {
      if (visible) {
        if (cibleY !== null) {
          var d = Math.atan2(Math.sin(cibleY - rotY), Math.cos(cibleY - rotY));
          rotY += d * 0.06; rotX += (cibleX - rotX) * 0.06;
          if (Math.abs(d) < 0.002 && Math.abs(cibleX - rotX) < 0.002) { cibleY = null; }
        } else if (!glisse) {
          rotY += inertie + (calme ? 0 : vitesse * (actif ? 0.25 : 1)); inertie *= 0.94;
        }
        dessine(t);
      }
      requestAnimationFrame(boucle);
    }

    /* Glisser pour tourner le globe */
    cv.addEventListener('pointerdown', function (e) { glisse = true; px = e.clientX; py = e.clientY; cibleY = null; cv.setPointerCapture(e.pointerId); cv.classList.add('saisi'); });
    cv.addEventListener('pointermove', function (e) {
      if (glisse) {
        var dx = (e.clientX - px) / R, dy = (e.clientY - py) / R;
        rotY += dx; rotX = Math.max(-1.1, Math.min(1.1, rotX + dy)); inertie = dx * 0.6;
        px = e.clientX; py = e.clientY; return;
      }
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      survol = null;
      lieux.forEach(function (l) { if (l.ecran && (Math.hypot(l.ecran[0] - x, l.ecran[1] - y) < 16 || (l.boite && x > l.boite[0] && x < l.boite[0] + l.boite[2] && y > l.boite[1] && y < l.boite[1] + l.boite[3]))) survol = l; });
      cv.style.cursor = survol ? 'pointer' : 'grab';
    });
    function lache() { glisse = false; cv.classList.remove('saisi'); }
    cv.addEventListener('pointerup', function (e) { lache(); if (survol && Math.abs(e.clientX - px) < 4) vise(survol); });
    cv.addEventListener('pointercancel', lache);
    cv.addEventListener('pointerleave', function () { survol = null; });
    cv.addEventListener('click', function () { if (survol) vise(survol); });

    taille();
    new ResizeObserver(taille).observe(cv);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
    requestAnimationFrame(boucle);
    window.addEventListener('load', taille);
  }
})();
