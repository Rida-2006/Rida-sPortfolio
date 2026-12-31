(() => {
  const root = document.documentElement;
  const storageKey = "portfolio-theme";
  try {
    if (localStorage.getItem(storageKey) === "light") root.dataset.theme = "light";
  } catch {}

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("theme");
    function updateButton() {
      const dark = root.dataset.theme === "dark";
      button.textContent = dark ? "☀" : "☾";
      button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    updateButton();
    button.hidden = false;
    button.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(storageKey, root.dataset.theme); } catch {}
      updateButton();
    });
  });
})();

// The small-screen index uses a native modal for focus containment and Escape.
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.top nav');
  const brand = nav.querySelector('.wordmark');
  const theme = nav.querySelector('#theme');
  const mobile = matchMedia('(max-width: 959px)');
  const trigger = document.createElement('button');
  trigger.className = 'index-trigger';
  trigger.type = 'button';
  trigger.textContent = 'Index';
  trigger.setAttribute('aria-controls','site-index');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-haspopup','dialog');

  const dialog = document.createElement('dialog');
  if (!dialog.showModal) return;
  dialog.id = 'site-index';
  dialog.setAttribute('aria-label','Portfolio index');
  dialog.innerHTML = '<div class="index-bar"><button type="button" class="index-close" autofocus>Close</button></div><nav aria-label="Sections"></nav><button type="button" class="index-theme"></button>';
  dialog.querySelector('.index-bar').prepend(brand.cloneNode(true));
  const rows = dialog.querySelector('nav');
  const home = document.getElementById('home');
  const sections = [['home','Home'],['about','About'],['experience','Experience'],['work','Projects'],['reviews','Reviews'],['contact','Contact']];
  for (const [id,label] of sections) {
    const link = document.createElement('a');
    link.href = (home ? '' : '../index.html') + '#' + id;
    link.textContent = label;
    rows.append(link);
  }
  const resume = nav.querySelector('.resume-link').cloneNode(true);
  resume.className = 'index-resume';
  rows.append(resume);
  const mode = dialog.querySelector('.index-theme');
  function syncTheme() { mode.textContent = theme.getAttribute('aria-label'); }
  mode.onclick = () => { theme.click(); syncTheme(); };
  function closeIndex() {
    document.documentElement.classList.remove('index-open');
    trigger.setAttribute('aria-expanded','false');
    if (dialog.open) dialog.close();
  }
  dialog.querySelector('.index-close').onclick = closeIndex;
  dialog.addEventListener('click',e => { if (e.target.closest('a')) closeIndex(); });
  dialog.addEventListener('cancel',closeIndex);
  dialog.addEventListener('close',closeIndex);
  mobile.addEventListener('change',closeIndex);
  trigger.onclick = () => {
    const active = home ? sections.filter(([id]) => document.getElementById(id).getBoundingClientRect().top <= 125).at(-1)?.[0] || 'home' : 'work';
    for (const link of rows.querySelectorAll('a')) {
      if (link.hash === '#' + active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    syncTheme();
    trigger.setAttribute('aria-expanded','true');
    dialog.showModal();
    document.documentElement.classList.add('index-open');
    dialog.scrollTop = 0;
  };
  document.body.append(dialog);
  nav.append(trigger);
  nav.classList.add('index-ready');
});
