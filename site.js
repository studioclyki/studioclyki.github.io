const toggle = document.querySelector('.nav button');
const menu = document.querySelector('#menu');
toggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
menu.addEventListener('click', event => {
  if (event.target.closest('a')) {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
});
document.querySelector('#share').onclick = async () => {
  const url = 'https://studioclyki.github.io/';
  const out = document.querySelector('output');
  try {
    if (navigator.share) return await navigator.share({ title: 'Studio Clyki', url });
    await navigator.clipboard.writeText(url);
    out.textContent = 'Link copiado!';
  } catch (error) {
    if (error.name !== 'AbortError') out.textContent = url;
  }
};

if (['http:', 'https:'].includes(location.protocol)) {
  for (const preview of document.querySelectorAll('.video-preview')) {
    const id = new URL(preview.href).searchParams.get('v');
    const player = document.createElement('iframe');
    player.title = preview.querySelector('img').alt;
    player.loading = 'lazy';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = 'https://www.youtube-nocookie.com/embed/' + id;
    preview.replaceWith(player);
  }
}

// Os commits automáticos não iniciam uma nova publicação do GitHub Pages.
async function atualizarVideos() {
  const url = 'https://raw.githubusercontent.com/studioclyki/studioclyki.github.io/HEAD/videos.json';
  const response = await fetch(url, {cache: 'no-cache'});
  if (!response.ok) return;
  const videos = await response.json();
  if (!Array.isArray(videos) || videos.length !== 3 ||
      !videos.every(v => /^[\w-]{11}$/.test(v.id) && typeof v.title === 'string' && v.title.trim())) return;
  document.querySelectorAll('#videos article').forEach((card, i) => {
    const {id, title} = videos[i];
    const link = card.querySelector('a:last-child');
    link.href = 'https://www.youtube.com/watch?v=' + id;
    link.textContent = title + ' ↗';
    const player = card.querySelector('iframe');
    if (player) {
      player.title = title;
      if (!player.src.endsWith('/' + id)) player.src = 'https://www.youtube-nocookie.com/embed/' + id;
    } else {
      const preview = card.querySelector('.video-preview');
      preview.href = link.href;
      preview.setAttribute('aria-label', 'Assistir no YouTube — ' + title);
      const image = preview.querySelector('img');
      image.alt = title;
      image.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
    }
  });
}
atualizarVideos().catch(() => console.warn('Mantendo os vídeos salvos na página.'));
