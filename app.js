const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
function toggleMenu(show) {
  links.classList.toggle('show',show);
  menu.setAttribute('aria-expanded',String(show));
}
menu.onclick = () => toggleMenu(!links.classList.contains('show'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleMenu(false);
});

const modal = document.querySelector('dialog');
document.querySelectorAll('.shot').forEach(button => {
  button.onclick = () => {
    const preview = modal.querySelector('img');
    preview.src = button.querySelector('img').src;
    preview.alt = button.querySelector('img').alt;
    modal.showModal();
  };
});
modal.onclick = event => {
  if (event.target.tagName !== 'IMG') modal.close();
};

const audio = document.querySelector('#audio');
const play = document.querySelector('#play');
const time = document.querySelector('#time');
const wave = document.querySelector('#wave');
const heights = [22,38,53,27,42,61,83,65,41,23,36,55,47,30,48,70,98,82,61,40,58,43,22,32,55,72,48,39,62,85,74,47,37,29,43,60,78,59,46,26,38,56,39,24,17];
const bars = heights.map(height => {
  const bar = document.createElement('i');
  bar.style.height = height + '%';
  return wave.appendChild(bar);
});
function syncPlayer() {
  const active = !audio.paused;
  play.classList.toggle('playing', active);
  play.setAttribute('aria-label',active ? 'Пауза' : 'Включить музыкальный пример');
  const progress = audio.ended ? 0 : audio.currentTime / audio.duration;
  bars.forEach((bar,i) => bar.classList.toggle('heard', i < progress * bars.length));
  const seconds = audio.ended ? 24 : Math.floor(audio.currentTime);
  time.textContent = '0:' + String(seconds).padStart(2,'0');
}
play.onclick = async () => {
  if (!audio.paused) return audio.pause();
  try {
    await audio.play();
  } catch {
    time.textContent = 'Ошибка';
  }
};
['playing','pause','timeupdate','ended'].forEach(event => audio.addEventListener(event,syncPlayer));

async function refreshDownload() {
  const repo = 'Zvizdesc/Dobavka-releases';
  const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest');
  if (!response.ok) return;
  const release = await response.json();
  const base = 'https://github.com/' + repo + '/releases/download/';
  const installer = release.assets.find(asset =>
    /^Dobavka-Setup-.*\.exe$/i.test(asset.name) && asset.browser_download_url.startsWith(base)
  );
  if (!installer) return;
  document.querySelector('.download').href = installer.browser_download_url;
  const version = release.tag_name.replace(/^v/,'');
  const size = Math.round(installer.size / 1048576);
  document.querySelector('.version').textContent = 'Версия ' + version + ' · ' + size + ' МБ';
}
// The last verified release is in the HTML for offline previews or GitHub rate limits.
refreshDownload().catch(() => {});
