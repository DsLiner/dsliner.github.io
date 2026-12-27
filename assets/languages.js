const picker = document.querySelector('details.language');
if (picker) {
  const toggle = picker.querySelector('summary');
  document.addEventListener('click', event => {
    if (!picker.contains(event.target)) picker.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && picker.open) {
      picker.open = false;
      toggle.focus();
    }
  });
  picker.addEventListener('focusout', event => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) picker.open = false;
  });
  picker.addEventListener('click', event => {
    if (event.target.closest('a')) picker.open = false;
  });
  function syncSection() {
    const hash = ['#projects', '#publications'].includes(location.hash) ? location.hash : '';
    for (const link of picker.querySelectorAll('a')) link.hash = hash;
  }
  syncSection();
  window.addEventListener('hashchange', syncSection);
}
