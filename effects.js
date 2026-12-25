// One effect per world. Each runs only while someone is using it.
//   Home:    touch the garden and it ripples like pond water   [data-ripple]
//   Exit 13: find the Hollow with a flashlight                 [data-light]
//   Genesis: break the containment glass                       [data-glass]
(function () {
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- Pond ripple ---------- */
  function ripple(art) {
    if (calm) return;
    var img = art.querySelector('img'), cv = document.createElement('canvas');
    var gl = cv.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return;
    var N = 8, LIFE = 3.2, drops = [], running = false, ready = false, last = null, next = 0;
    var vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var fs = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 size,off,scl;uniform vec3 d[' + N + '];' +
      'void main(){vec2 px=v*size,s=vec2(0.);float glow=0.;' +
      'for(int i=0;i<' + N + ';i++){float a=d[i].z;if(a<0.)continue;vec2 q=px-d[i].xy;q.y*=1.7;float r=length(q)+.001;' +
      'float x=r-a*210.;float w=exp(-x*x/3200.)*exp(-a*1.15)*smoothstep(0.,.12,a);float h=sin(x*.13)*w;' +
      's+=q/r*h;glow+=h;}' +
      'vec2 uv=off+(v+s*30./size)*scl;vec3 c=texture2D(t,clamp(uv,0.,1.)).rgb;' +
      'gl_FragColor=vec4(c*(1.+glow*1.3)+vec3(.10,.24,.08)*max(glow,0.),1.);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = function (n) { return gl.getUniformLocation(pr, n); }, W, H;
    cv.setAttribute('aria-hidden', 'true'); cv.className = 'pond'; cv.style.opacity = 0;

    function fit() {
      W = art.clientWidth; H = art.clientHeight;
      var k = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.round(W * k); cv.height = Math.round(H * k); gl.viewport(0, 0, cv.width, cv.height);
      // same crop as object-fit:cover on the picture underneath
      var iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(W / iw, H / ih);
      var f = getComputedStyle(img).objectPosition.split(' ').map(function (x) { return parseFloat(x) / 100; });
      var sx = W / (iw * s), sy = H / (ih * s);
      gl.uniform2f(U('size'), W, H); gl.uniform2f(U('scl'), sx, sy);
      gl.uniform2f(U('off'), (1 - sx) * f[0], (1 - sy) * f[1]);
    }
    function start() {
      try {
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      } catch (e) { return; }
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
        .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
      img.after(cv); ready = true; fit();
      addEventListener('resize', fit);
      drop(W * .5, H * .45);
    }
    function drop(x, y) {
      if (!ready) return;
      drops.push([x, y, performance.now()]); if (drops.length > N) drops.shift();
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
    function frame(now) {
      drops = drops.filter(function (d) { return now - d[2] < LIFE * 1000; });
      if (!drops.length) { running = false; cv.style.opacity = 0; return; }
      var a = new Float32Array(N * 3).fill(-1);
      drops.forEach(function (d, i) { a[i * 3] = d[0]; a[i * 3 + 1] = d[1]; a[i * 3 + 2] = Math.max(0, now - d[2]) / 1000; });
      gl.uniform3fv(U('d'), a); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.style.opacity = 1;
      requestAnimationFrame(frame);
    }
    cv.addEventListener('webglcontextlost', function () { ready = false; cv.remove(); });
    var hero = art.closest('.hero');
    function at(e) { var r = art.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    hero.addEventListener('pointerdown', function (e) { var p = at(e); last = p; drop(p[0], p[1]); });
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var p = at(e), now = performance.now();
      if (now < next || (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 70)) return;
      last = p; next = now + 240; drop(p[0], p[1]);
    });
    if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
  }

  /* ---------- Flashlight ---------- */
  function light(box) {
    var b = box.parentNode.querySelector('button'), x = 24, y = 62, tx = x, ty = y, run = false, prev = 0;
    box.classList.add('dark'); b.hidden = false;
    function put() { box.style.setProperty('--x', x.toFixed(2) + '%'); box.style.setProperty('--y', y.toFixed(2) + '%'); }
    function step(now) {
      var k = calm ? 1 : 1 - Math.exp(-(now - prev) / 90); prev = now;
      x += (tx - x) * k; y += (ty - y) * k; put();
      if (Math.abs(tx - x) + Math.abs(ty - y) > .05) requestAnimationFrame(step); else run = false;
    }
    function aim(e) {
      var r = box.getBoundingClientRect();
      tx = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
      ty = Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100));
      if (!run) { run = true; prev = performance.now(); requestAnimationFrame(step); }
    }
    box.addEventListener('pointermove', aim); box.addEventListener('pointerdown', aim);
    b.addEventListener('click', function () { b.textContent = box.classList.toggle('dark') ? 'Turn on the lights' : 'Turn off the lights'; });
    put();
  }

  /* ---------- Breaking glass ---------- */
  function glass(box) {
    var front = box.querySelector('.front'), b = box.parentNode.querySelector('button'), broken = false, cv = null;
    b.hidden = false; box.classList.add('whole');
    function smash(px, py) {
      if (broken) return; broken = true; box.classList.remove('whole'); b.textContent = 'Put the glass back';
      if (calm || !front.complete || !front.naturalWidth) return;
      var W = box.clientWidth, H = box.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
      cv = document.createElement('canvas'); cv.width = W * k; cv.height = H * k; cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
      var g = cv.getContext('2d'), mine = cv, S = 15, far = Math.hypot(Math.max(px, W - px), Math.max(py, H - py)) * 1.08;
      // cracks run out from the point that was hit
      var rings = [0, .07, .17, .32, .55, 1].map(function (r, ri) {
        return Array.from({ length: S }, function (_, i) {
          var a = (i + (ri % 2) * .5 + (ri > 4 ? 0 : (Math.random() - .5) * .6)) / S * Math.PI * 2;
          var q = r * far * (ri > 4 ? 1.15 : .85 + Math.random() * .3);
          return [px + Math.cos(a) * q, py + Math.sin(a) * q];
        });
      });
      var shards = [];
      function add(p) {
        var cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3, dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy) + 1;
        var kick = 260 * Math.exp(-d / (far * .35)) + 30;
        shards.push({ p: p, cx: cx, cy: cy, vx: dx / d * kick, vy: dy / d * kick - 60, spin: (Math.random() - .5) * 5, wait: d / far * .28 + Math.random() * .1, shine: Math.random() });
      }
      for (var r = 0; r < 5; r++) for (var i = 0; i < S; i++) {
        var j = (i + 1) % S, A = rings[r], B = rings[r + 1], o = r % 2;
        if (r) add(o ? [A[i], A[j], B[j]] : [A[i], A[j], B[i]]);
        add(o ? [A[i], B[i], B[j]] : [A[j], B[i], B[j]]);
      }
      var t0 = performance.now();
      (function frame(now) {
        if (mine !== cv) return;
        var t = Math.max(0, now - t0) / 1000, left = 0;
        g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineWidth = 1;
        shards.forEach(function (s) {
          var u = Math.max(0, t - .12 - s.wait), y = s.vy * u + 1050 * u * u, x = s.vx * u;
          if (s.cy + y - 260 > H) return; left++;
          g.save(); g.translate(s.cx + x, s.cy + y); g.rotate(s.spin * u * .6); g.scale(1, Math.cos(s.spin * u) * .5 + .5); g.translate(-s.cx, -s.cy);
          g.beginPath(); g.moveTo(s.p[0][0], s.p[0][1]); g.lineTo(s.p[1][0], s.p[1][1]); g.lineTo(s.p[2][0], s.p[2][1]); g.closePath();
          g.strokeStyle = 'hsl(170 60% 88% / .55)'; g.stroke(); g.clip();
          g.drawImage(front, 0, 0, W, H);
          g.fillStyle = 'hsl(170 60% 88% / ' + (Math.min(u * 2, 1) * s.shine * .3).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
          g.restore();
        });
        if (left && t < 4) requestAnimationFrame(frame); else { mine.remove(); cv = null; }
      })(t0);
    }
    box.addEventListener('click', function (e) { var r = box.getBoundingClientRect(); smash(e.clientX - r.left, e.clientY - r.top); });
    b.addEventListener('click', function () {
      if (!broken) return smash(box.clientWidth * .5, box.clientHeight * .4);
      if (cv) { cv.remove(); cv = null; }
      broken = false; box.classList.add('whole'); b.textContent = 'Break the glass';
    });
  }

  document.querySelectorAll('[data-ripple]').forEach(ripple);
  document.querySelectorAll('[data-light]').forEach(light);
  document.querySelectorAll('[data-glass]').forEach(glass);
})();
