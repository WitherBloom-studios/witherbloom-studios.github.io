// One effect per page. Each runs only while someone is using it.
//   Home:    touch the garden and it ripples like pond water   [data-ripple]
//   Phone games: the sun sets and the colors change as you scroll   [data-dusk]
//   Exit 13: find the Hollow with a flashlight                 [data-light]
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

  /* ---------- Sunset scroll ---------- */
  function dusk(list) {
    var sky = document.querySelector('.sky'), root = document.documentElement;
    if (calm || !sky) return;
    var sun = sky.querySelector('.sun'), stars = sky.querySelector('.stars'), games = list.querySelectorAll('[data-hue]'), wait = false, hue = '';
    sky.hidden = false;
    function look() {
      wait = false;
      var mid = innerHeight * .55, r = list.getBoundingClientRect(), h = games[0].dataset.hue;
      var p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
      sun.style.transform = 'translateY(' + (p * 78).toFixed(2) + 'svh)';
      stars.style.opacity = Math.max(0, (p - .3) / .7).toFixed(3);
      games.forEach(function (g) { if (g.getBoundingClientRect().top < mid) h = g.dataset.hue; });
      if (r.bottom < mid) h = '';
      if (h !== hue) { hue = h; if (h) root.style.setProperty('--h', h); else root.style.removeProperty('--h'); }
    }
    function ask() { if (!wait) { wait = true; requestAnimationFrame(look); } }
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    look(); root.offsetWidth; root.classList.add('dusk');
  }

  document.querySelectorAll('[data-dusk]').forEach(dusk);
  document.querySelectorAll('[data-ripple]').forEach(ripple);
  document.querySelectorAll('[data-light]').forEach(light);
})();
