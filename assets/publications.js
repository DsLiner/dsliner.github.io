// Keep every citation visible when scripting is unavailable.
const filters = document.querySelector('.filters');
const years = document.querySelectorAll('.year');

filters.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) return;
  const type = target.dataset.type;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === target));
  }
  for (const year of years) {
    for (const item of year.querySelectorAll('.entry')) {
      item.hidden = type !== 'all' && item.dataset.type !== type;
    }
    year.hidden = !year.querySelector('.entry:not([hidden])');
  }
});
filters.hidden = false;
