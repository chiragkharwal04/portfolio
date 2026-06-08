
    // ── Preloader ──

    const fill = document.getElementById('pre-fill');
    let prog = 0;
    const preInt = setInterval(() => {
      prog = Math.min(prog + Math.random() * 12, 100);
      fill.style.width = prog + '%';
      if (prog >= 100) {
        clearInterval(preInt);
        setTimeout(() => {
          document.getElementById('preloader').classList.add('hide');
          initHeroAnims();
        }, 300);
      }
    }, 1200);



    // ── Cursor ──

    const cur = document.getElementById('cur'), ring = document.getElementById('cur-ring');
    let cx = 0, cy = 0;
    document.addEventListener('mousemove', e => {
      cx = e.clientX; cy = e.clientY;
      cur.style.left = cx + 'px'; cur.style.top = cy + 'px';
      ring.style.left = cx + 'px'; ring.style.top = cy + 'px';
    });
    document.querySelectorAll('button,a,.proj-card,.svc-card,.test-card,.skill-pill').forEach(el => {
      el.addEventListener('mouseenter', () => { ring.style.width = '60px'; ring.style.height = '60px'; ring.style.borderColor = 'rgba(124,106,255,.8)'; });
      el.addEventListener('mouseleave', () => { ring.style.width = '36px'; ring.style.height = '36px'; ring.style.borderColor = 'rgba(124,106,255,.5)'; });
    });



    // ── Three.js Scene ──

    const canvas = document.getElementById('three-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 0, 6);



    // Lights

    const ambL = new THREE.AmbientLight(0x111122, 1.5);
    scene.add(ambL);
    const pL1 = new THREE.PointLight(0x7c6aff, 8, 20);
    pL1.position.set(4, 4, 4);
    scene.add(pL1);
    const pL2 = new THREE.PointLight(0xff6ac1, 6, 20);
    pL2.position.set(-4, -2, 3);
    scene.add(pL2);
    const pL3 = new THREE.PointLight(0x00d4ff, 4, 15);
    pL3.position.set(0, -5, -2);
    scene.add(pL3);



    // Main 3D object — Toroidal Knot

    const knotGeo = new THREE.TorusKnotGeometry(1.2, 0.38, 128, 20, 2, 3);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a3a, metalness: 0.9, roughness: 0.15,
      emissive: 0x2a1a6a, emissiveIntensity: 0.3
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    scene.add(knot);



    // Wireframe overlay

    const wireMat = new THREE.MeshBasicMaterial({ color: 0x7c6aff, wireframe: true, opacity: 0.08, transparent: true });
    const wireKnot = new THREE.Mesh(knotGeo, wireMat);
    scene.add(wireKnot);



    // Ring orbits

    const ringGeo = new THREE.TorusGeometry(2.2, 0.012, 8, 80);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x7c6aff, opacity: 0.25, transparent: true });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 4;
    scene.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.008, 8, 80),
      new THREE.MeshBasicMaterial({ color: 0xff6ac1, opacity: 0.15, transparent: true }));
    ring2.rotation.x = Math.PI / 3;
    ring2.rotation.z = Math.PI / 5;
    scene.add(ring2);



    // Particle system

    const N = 1200;
    const pPos = new Float32Array(N * 3);
    const pSizes = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const r = 5 + Math.random() * 10;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pPos[i * 3 + 2] = r * Math.cos(phi);
      pSizes[i] = Math.random() * 2.5 + 0.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));
    const pMat = new THREE.PointsMaterial({ color: 0xaaaadd, size: 0.04, transparent: true, opacity: 0.6, sizeAttenuation: true });
    scene.add(new THREE.Points(pGeo, pMat));



    // Mouse influence

    let mx = 0, my = 0;
    document.addEventListener('mousemove', e => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = -(e.clientY / window.innerHeight - 0.5) * 2;
    });



    // Resize

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });



    // Animation loop

    let t = 0;
    (function animate() {
      requestAnimationFrame(animate);
      t += 0.008;

      knot.rotation.x += 0.003;
      knot.rotation.y += 0.005;
      knot.rotation.x += (my * 0.1 - knot.rotation.x) * 0.02;
      knot.rotation.y += (mx * 0.1 - knot.rotation.y) * 0.02;
      wireKnot.rotation.copy(knot.rotation);

      ring1.rotation.z += 0.004;
      ring2.rotation.y += 0.003;

      pL1.position.x = Math.sin(t * 1.2) * 5;
      pL1.position.y = Math.cos(t * 0.8) * 4;
      pL2.position.x = Math.cos(t * 0.9) * -5;
      pL2.position.z = Math.sin(t) * 4;

      camera.position.x += (mx * 0.4 - camera.position.x) * 0.03;
      camera.position.y += (my * 0.3 - camera.position.y) * 0.03;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    })();



    // ── Hero entrance animations ──

    function initHeroAnims() {
      const els = [
        { el: document.getElementById('h-eye'), d: 100 },
        { el: document.getElementById('h-name'), d: 250 },
        { el: document.getElementById('h-title'), d: 450 },
        { el: document.getElementById('h-cta'), d: 650 },
      ];
      els.forEach(({ el, d }) => {
        setTimeout(() => {
          el.style.transition = 'opacity .8s, transform .8s';
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, d);
      });
    }



    // ── Scroll reveal ──

    const revealObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          revealObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));



    // ── 3D tilt on project cards ──

    document.querySelectorAll('.proj-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${px * 16}deg) rotateX(${-py * 16}deg) translateZ(8px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateY(0) rotateX(0) translateZ(0)';
        card.style.transition = 'transform .5s ease';
      });
    });



    // ── Contact form ──

    function handleSubmit() {
      const n = document.getElementById('f-name').value;
      const e = document.getElementById('f-email').value;
      const m = document.getElementById('f-msg').value;
      if (!n || !e || !m) { alert('Please fill in all fields.'); return; }
      console.log('Form submission:', { name: n, email: e, message: m });
      const btn = document.getElementById('submitBtn');
      btn.textContent = '✓ Message Sent!';
      btn.classList.add('sent');
      document.getElementById('f-name').value = '';
      document.getElementById('f-email').value = '';
      document.getElementById('f-msg').value = '';
      setTimeout(() => { btn.textContent = 'Send Message'; btn.classList.remove('sent'); }, 3000);
    }



    // ── Staggered reveal for grids ──

    ['proj-grid', 'svc-grid', 'test-grid', 'about-skills'].forEach(cls => {
      const parent = document.querySelector('.' + cls);
      if (!parent) return;
      const children = parent.querySelectorAll('.reveal');
      children.forEach((c, i) => c.style.transitionDelay = (i * 0.12) + 's');
    });



    const rows = [
      [
        { icon: '🎨', name: 'Design Systems', c: '#a78bfa' },
        { icon: '📐', name: 'Visual Hierarchy', c: '#67e8f9' },
        { icon: '📱', name: 'Responsive Design', c: '#fde68a' },
        { icon: '✅', name: 'Usability Testing', c: '#86efac' },
        { icon: '🔤', name: 'Typography', c: '#60a5fa' },
        { icon: '🔍', name: 'User Research', c: '#d4d4d8' },
        { icon: '🗺️', name: 'User Flows', c: '#60a5fa' },
        { icon: '✏️', name: 'Wireframing', c: '#fb923c' },
      ],
      [
        { icon: '🧱', name: 'Bootstrap', c: '#5eead4' },
        { icon: '🖥️', name: 'Web Layout Design', c: '#67e8f9' },
        { icon: '🌐', name: 'HTML', c: '#93c5fd' },
        { icon: '✨', name: 'CSS', c: '#86efac' },
        { icon: '⚡', name: 'JavaScript', c: '#fb923c' },
        { icon: '⚛️', name: 'React.js', c: '#fca5a5' },
        { icon: '🛒', name: 'E-commerce Web Design', c: '#fbbf24' },
        { icon: '📲', name: 'Mobile UI Design', c: '#f87171' },
      ],
      [
        { icon: '🟣', name: 'Figma', c: '#a78bfa' },
        { icon: '🎬', name: 'After Effects', c: '#d4d4d8' },
        { icon: '🖼️', name: 'Adobe Photoshop', c: '#f472b6' },
        { icon: '🎨', name: 'Adobe Illustrator', c: '#93c5fd' },
        { icon: '🎞️', name: 'Premiere Pro', c: '#fca5a5' },
        { icon: '💻', name: 'VS Code', c: '#c084fc' },
        { icon: '📦', name: 'Npm', c: '#67e8f9' },
        { icon: '🛰️', name: 'Antigravity', c: '#fdba74' },
        { icon: '🧠', name: 'ChatGPT', c: '#fb923c' },
      ]
    ];

    rows.forEach((items, ri) => {
      const track = document.getElementById('r' + (ri + 1));
      // double for seamless loop
      const doubled = [...items, ...items];
      doubled.forEach(s => {
        const p = document.createElement('div');
        p.className = 'pill';
        p.style.setProperty('--c', s.c);
        p.innerHTML = `<span class="pill-icon">${s.icon}</span><span class="pill-name">${s.name}</span><span class="pill-dot"></span>`;
        track.appendChild(p);
      });
    });
