/* ══════════════════════════════════════════════════════════════
   BODA PADY & RONNY — SCRIPT.JS
   ══════════════════════════════════════════════════════════════
   Módulos:
   1. Pantalla de entrada (splash) + activación de música
   2. Cursor personalizado (desktop)
   3. Partículas doradas flotantes
   4. Animaciones de reveal al scroll (IntersectionObserver)
   5. Reveal escalonado del Hero
   6. Contador regresivo en tiempo real
   7. Control de música (fade in/out)
   ══════════════════════════════════════════════════════════════
   PARA CAMBIAR LA FECHA DEL EVENTO:
   → Busca  const WEDDING_DATE  abajo y edítala
   ══════════════════════════════════════════════════════════════ */

'use strict';

/* ══════════════════════════════════════════════════════════════
   CONFIGURACIÓN — EDITAR AQUÍ
══════════════════════════════════════════════════════════════ */

// EDITAR: fecha y hora del evento (formato ISO)
const WEDDING_DATE = new Date('2026-09-04T16:30:00');

// Volumen de la música (0.0 – 1.0)
const MUSIC_VOLUME = 0.4;

// Velocidad del fade de música en ms
const FADE_DURATION = 2500;


/* ══════════════════════════════════════════════════════════════
   1. PANTALLA DE ENTRADA + MÚSICA
══════════════════════════════════════════════════════════════ */

let musicPlaying = false;

function enterInvitation() {
  const entrance  = document.getElementById('entranceScreen');
  const main      = document.getElementById('mainContent');
  const fab       = document.getElementById('musicFab');
  const audio     = document.getElementById('bgMusic');

  // Animar botón de entrada
  const enterBtn = document.getElementById('enterBtn');
  if (enterBtn) {
    enterBtn.style.transform = 'scale(0.95)';
    enterBtn.style.opacity   = '0.7';
  }

  // Intentar reproducir música (requiere gesto del usuario)
  if (audio) {
    audio.volume = 0;
    audio.play()
      .then(() => {
        musicPlaying = true;
        fadeAudio(audio, 0, MUSIC_VOLUME, FADE_DURATION);
        if (fab) {
          fab.classList.add('visible', 'playing');
          document.getElementById('fabIcon').textContent = '♫';
        }
      })
      .catch(() => {
        // Autoplay bloqueado — el usuario podrá usar el FAB
        if (fab) fab.classList.add('visible');
      });
  }

  // Ocultar pantalla de entrada con fade
  setTimeout(() => {
    entrance.classList.add('hidden');
    main.classList.add('visible');

    // Arrancar animaciones del hero con retraso
    setTimeout(revealHero, 400);
  }, 300);
}


/* ══════════════════════════════════════════════════════════════
   2. CURSOR PERSONALIZADO (solo desktop)
══════════════════════════════════════════════════════════════ */

(function initCursor() {
  // Solo aplica en dispositivos con puntero fino (mouse)
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  if (!cursor || !follower) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Follower con inercia suave
  function animFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animFollower);
  }
  animFollower();

  // Efecto hover: el follower crece sobre elementos interactivos
  document.querySelectorAll('a, button, .det-card, .hero-scroll-cue').forEach(el => {
    el.addEventListener('mouseenter', () => {
      follower.style.width        = '56px';
      follower.style.height       = '56px';
      follower.style.borderColor  = 'rgba(201,168,76,0.8)';
    });
    el.addEventListener('mouseleave', () => {
      follower.style.width        = '32px';
      follower.style.height       = '32px';
      follower.style.borderColor  = 'rgba(201,168,76,0.5)';
    });
  });
})();


/* ══════════════════════════════════════════════════════════════
   3. PARTÍCULAS FLOTANTES
══════════════════════════════════════════════════════════════ */

function createParticles(containerId, count, small) {
  const container = document.getElementById(containerId);
  if (!container) return;

  for (let i = 0; i < count; i++) {
    const dot  = document.createElement('div');
    const size = small
      ? (1 + Math.random() * 2)
      : (2 + Math.random() * 3);

    dot.className = small ? 'ep-dot' : 'hp-dot';

    // Posición aleatoria en el eje X
    const xPct  = 5 + Math.random() * 90;
    const yPct  = 60 + Math.random() * 40; // nacen en la mitad inferior

    // Variables CSS para animación
    const dur    = 8 + Math.random() * 12;
    const delay  = Math.random() * 15;
    const travel = -(200 + Math.random() * 400);
    const tx     = -40 + Math.random() * 80;
    const op     = 0.3 + Math.random() * 0.6;

    dot.style.cssText = `
      left: ${xPct}%;
      top: ${yPct}%;
      width: ${size}px;
      height: ${size}px;
      --dur:    ${dur}s;
      --delay:  ${delay}s;
      --travel: ${travel}px;
      --tx:     ${tx}px;
      --op:     ${op};
    `;
    container.appendChild(dot);
  }
}

// Crear partículas en splash y en hero
createParticles('entranceParticles', 40, true);
createParticles('heroParticles',     55, false);


/* ══════════════════════════════════════════════════════════════
   4. SCROLL REVEAL (IntersectionObserver)
══════════════════════════════════════════════════════════════ */

function initScrollReveal() {
  const els = document.querySelectorAll('[data-scroll-reveal]');
  if (!els.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;
      // Retraso escalonado para los elementos que aparecen juntos
      const delay = i * 80;
      setTimeout(() => {
        entry.target.classList.add('is-visible');
      }, delay);
      io.unobserve(entry.target);
    });
  }, {
    threshold:   0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  els.forEach(el => io.observe(el));
}

initScrollReveal();


/* ══════════════════════════════════════════════════════════════
   5. ANIMACIÓN HERO (reveal escalonado)
══════════════════════════════════════════════════════════════ */

function revealHero() {
  const elements = document.querySelectorAll('[data-reveal]');
  elements.forEach(el => {
    const delay = parseInt(el.dataset.delay || 0);
    setTimeout(() => {
      el.classList.add('is-visible');
    }, delay);
  });
}


/* ══════════════════════════════════════════════════════════════
   6. CONTADOR REGRESIVO EN TIEMPO REAL
══════════════════════════════════════════════════════════════ */

function updateCountdown() {
  const now  = new Date();
  const diff = WEDDING_DATE - now;

  if (diff <= 0) {
    // ¡El gran día llegó!
    ['countDays','countHours','countMinutes','countSeconds'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (el) el.textContent = ['¡', 'H', 'O', 'Y'][i];
    });
    return;
  }

  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000)  / 60000);
  const s = Math.floor((diff % 60000)    / 1000);

  setNum('countDays',    d);
  setNum('countHours',   h);
  setNum('countMinutes', m);
  setNum('countSeconds', s);
}

function setNum(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  const str = String(value).padStart(2, '0');
  if (el.textContent !== str) {
    // Micro animación al cambiar el número
    el.style.transform = 'translateY(-4px)';
    el.style.opacity   = '0.5';
    el.textContent     = str;
    requestAnimationFrame(() => {
      el.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
      el.style.transform  = 'translateY(0)';
      el.style.opacity    = '1';
      setTimeout(() => { el.style.transition = ''; }, 350);
    });
  }
}

// Inicia de inmediato y repite cada segundo
updateCountdown();
setInterval(updateCountdown, 1000);


/* ══════════════════════════════════════════════════════════════
   7. CONTROL DE MÚSICA
══════════════════════════════════════════════════════════════ */

function toggleMusic() {
  const audio = document.getElementById('bgMusic');
  const fab   = document.getElementById('musicFab');
  const icon  = document.getElementById('fabIcon');
  if (!audio) return;

  if (audio.paused) {
    audio.volume = 0;
    audio.play()
      .then(() => {
        musicPlaying = true;
        fadeAudio(audio, 0, MUSIC_VOLUME, 1200);
        if (icon) icon.textContent = '♫';
        if (fab)  fab.classList.add('playing');
      })
      .catch(console.warn);
  } else {
    fadeAudio(audio, audio.volume, 0, 800, () => {
      audio.pause();
      musicPlaying = false;
      if (icon) icon.textContent = '♪';
      if (fab)  fab.classList.remove('playing');
    });
  }
}

/**
 * Fade suave de volumen
 * @param {HTMLAudioElement} audio
 * @param {number} from    - volumen inicial
 * @param {number} to      - volumen final
 * @param {number} ms      - duración en milisegundos
 * @param {Function} [cb]  - callback al terminar
 */
function fadeAudio(audio, from, to, ms, cb) {
  const steps    = 40;
  const interval = ms / steps;
  const delta    = (to - from) / steps;
  let   vol      = from;
  let   count    = 0;

  const t = setInterval(() => {
    vol += delta;
    count++;
    audio.volume = Math.min(1, Math.max(0, vol));
    if (count >= steps) {
      clearInterval(t);
      if (typeof cb === 'function') cb();
    }
  }, interval);
}

// Reducir volumen cuando el usuario cambia de pestaña
document.addEventListener('visibilitychange', () => {
  const audio = document.getElementById('bgMusic');
  if (!audio || audio.paused) return;
  if (document.hidden) {
    fadeAudio(audio, audio.volume, 0.1, 600);
  } else {
    fadeAudio(audio, audio.volume, MUSIC_VOLUME, 600);
  }
});


/* ══════════════════════════════════════════════════════════════
   8. SCROLL SUAVE A SECCIÓN
   Usada desde onclick="smoothTo('id')" en el HTML
══════════════════════════════════════════════════════════════ */

function smoothTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}


/* ══════════════════════════════════════════════════════════════
   9. PARALLAX SUTIL EN EL HERO (solo desktop)
══════════════════════════════════════════════════════════════ */

(function initParallax() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const photo = document.querySelector('.hero-photo');
  if (!photo) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const max     = window.innerHeight;
      if (scrollY <= max) {
        const offset = scrollY * 0.25;
        photo.style.transform = `scale(1.05) translateY(${offset}px)`;
      }
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
})();


/* ══════════════════════════════════════════════════════════════
   10. EFECTO HOVER MAGNÉTICO en el botón RSVP
══════════════════════════════════════════════════════════════ */

(function initMagneticBtn() {
  const btn = document.querySelector('.rsvp-btn');
  if (!btn || !window.matchMedia('(pointer: fine)').matches) return;

  btn.addEventListener('mousemove', e => {
    const rect   = btn.getBoundingClientRect();
    const x      = e.clientX - rect.left - rect.width  / 2;
    const y      = e.clientY - rect.top  - rect.height / 2;
    const factor = 0.25;
    btn.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
  });

  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
    btn.style.transition = 'transform 0.5s ease';
    setTimeout(() => { btn.style.transition = ''; }, 500);
  });
})();


/* ══════════════════════════════════════════════════════════════
   LOG DE BIENVENIDA EN CONSOLA
══════════════════════════════════════════════════════════════ */
console.log('%c💍 Pady & Ronny · 4 de Septiembre 2025', 'font:italic 600 16px Georgia;color:#C9A84C;');
console.log('%cEdita: textos en index.html · colores en styles.css · fecha en script.js', 'font:11px Arial;color:#888;');
