// Keep the active portfolio section when switching between English and Korean.
const languageLink = document.querySelector('a.language');
function syncSection() {
  const target = document.getElementById(location.hash.slice(1));
  languageLink.hash = target?.matches('#projects, #publications, #ip, #ip [id]') ? location.hash : '';
}
if (languageLink) {
  syncSection();
  window.addEventListener('hashchange', syncSection);
}
