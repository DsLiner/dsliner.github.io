// Keep the active portfolio section when switching between English and Korean.
const languageLink = document.querySelector('a.language');
function syncSection() {
  languageLink.hash = ['#projects', '#publications'].includes(location.hash) ? location.hash : '';
}
if (languageLink) {
  syncSection();
  window.addEventListener('hashchange', syncSection);
}
