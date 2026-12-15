const root = document.documentElement;
const menu = document.querySelector('#menu');
const navigation = document.querySelector('nav');
const copy = document.querySelector('#copy');
const feedback = document.querySelector('#feedback');
const languages = document.querySelectorAll('[data-lang]');
const translations = document.querySelectorAll('[data-en]');
const description = document.querySelector('meta[name="description"]');
const trDescription = description.content;

function preference(key, value) {
  try {
    if (value === undefined) return localStorage.getItem('kb-' + key);
    localStorage.setItem('kb-' + key, value);
  } catch {
    // Keep controls usable when storage is disabled.
  }
}

function labels() {
  const en = root.lang === 'en';
  menu.setAttribute('aria-label', en ? 'Menu' : 'Menü');
  copy.setAttribute('aria-label', en ? 'Copy email address' : 'E-posta adresini kopyala');
}

for (const element of translations) element.dataset.tr = element.textContent;
function setLanguage(language) {
  root.lang = language;
  for (const element of translations) element.textContent = element.dataset[language];
  for (const button of languages) button.setAttribute('aria-pressed', button.dataset.lang === language);
  document.title = 'Kubilay Baltaoğlu — ' + document.querySelector('.role span').textContent;
  description.content = language === 'tr' ? trDescription :
    'Kubilay Baltaoğlu is a software engineer based in Istanbul. Explore his work with .NET, industrial automation and real-time systems.';
  feedback.textContent = '';
  labels();
}

setLanguage(preference('lang') === 'en' ? 'en' : 'tr');
for (const button of languages) {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.lang);
    preference('lang', root.lang);
  });
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  navigation.classList.toggle('open', open);
  menu.querySelector('path').setAttribute('d', open ? 'M5 5l14 14M5 19 19 5' : 'M2 8h20M2 16h20');
}

menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 700px)').addEventListener('change', () => setMenu(false));

const clock = document.querySelector('#clock');
const formatter = new Intl.DateTimeFormat('tr-TR', {
  timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', second: '2-digit'
});
function tick() {
  clock.textContent = formatter.format(new Date());
}
tick();
setInterval(tick, 1000);
document.querySelector('#year').textContent = new Date().getFullYear();

let resetFeedback;
copy.addEventListener('click', async () => {
  const address = document.querySelector('#address');
  clearTimeout(resetFeedback);
  try {
    await navigator.clipboard.writeText(address.textContent);
    feedback.textContent = root.lang === 'tr' ? 'E-posta adresi kopyalandı.' : 'Email address copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = root.lang === 'tr' ? 'Seçili adresi kopyalayabilirsiniz.' : 'You can copy the selected address.';
  }
  resetFeedback = setTimeout(() => { feedback.textContent = ''; }, 3000);
});
