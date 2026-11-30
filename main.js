document.addEventListener('DOMContentLoaded', () => {
  // Año del pie de página
  const anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();

  // Menú móvil
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('menu');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const abierto = nav.classList.toggle('abierto');
      btn.setAttribute('aria-expanded', abierto);
    });
  }

  // Enlace activo según la página actual
  const actual = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(a => {
    if (a.getAttribute('href') === actual) {
      a.classList.add('activo');
      a.setAttribute('aria-current', 'page');
    }
  });

  // Filtro de proyectos
  const filtros = document.querySelectorAll('.filtros button');
  const proyectos = document.querySelectorAll('.proyecto');
  filtros.forEach(f => f.addEventListener('click', () => {
    filtros.forEach(x => x.setAttribute('aria-pressed', x === f));
    const cat = f.dataset.filtro;
    proyectos.forEach(p => { p.hidden = cat !== 'todos' && p.dataset.cat !== cat; });
  }));

  // Videos: si el archivo no existe se muestra el ícono; solo suena uno a la vez
  const videos = document.querySelectorAll('.proyecto video');
  videos.forEach(v => {
    v.addEventListener('error', () => v.classList.add('sin-video'));
    v.addEventListener('play', () => videos.forEach(o => { if (o !== v) o.pause(); }));
  });
  filtros.forEach(f => f.addEventListener('click', () => videos.forEach(v => v.pause())));

  // YouTube: pega el link en data-youtube y se carga al hacer clic
  const idYoutube = url => {
    const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(url) ? url : null);
  };
  const mostrarMiniatura = (caja, id) => {
    caja.querySelectorAll('iframe, .yt-thumb').forEach(e => e.remove());
    const b = document.createElement('button');
    b.className = 'yt-thumb';
    b.setAttribute('aria-label', 'Reproducir video');
    b.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
    b.addEventListener('click', () => {
      // Abierto con doble clic (file://) YouTube bloquea el reproductor: se abre en pestaña nueva
      if (location.protocol === 'file:') {
        window.open(`https://www.youtube.com/watch?v=${id}`, '_blank', 'noopener');
        return;
      }
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.title = 'Video del proyecto';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      b.replaceWith(f);
    });
    caja.appendChild(b);
  };
  document.querySelectorAll('.visual[data-youtube]').forEach(caja => {
    const id = idYoutube(caja.dataset.youtube.trim());
    if (!id) return;
    const v = caja.querySelector('video');
    if (v) v.remove();
    mostrarMiniatura(caja, id);
    caja.dataset.id = id;
  });
  filtros.forEach(f => f.addEventListener('click', () =>
    document.querySelectorAll('.visual[data-id]').forEach(c => mostrarMiniatura(c, c.dataset.id))));

  // Copiar color al portapapeles
  document.querySelectorAll('.color').forEach(c => c.addEventListener('click', async () => {
    const hex = c.dataset.hex;
    try { await navigator.clipboard.writeText(hex); } catch (e) {}
    const aviso = document.createElement('div');
    aviso.className = 'copiado';
    aviso.setAttribute('role', 'status');
    aviso.textContent = hex + ' copiado';
    document.body.appendChild(aviso);
    setTimeout(() => aviso.remove(), 1600);
  }));
});
