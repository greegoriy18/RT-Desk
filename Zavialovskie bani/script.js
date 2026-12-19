const form = document.querySelector('#booking-form');
const dateInput = document.querySelector('#date');
const houseInput = document.querySelector('#house');
const guestsInput = document.querySelector('#guests');
const result = document.querySelector('#form-result');
const resultText = document.querySelector('#result-text');
const copyButton = document.querySelector('#copy-request');

function localDate(date) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}
dateInput.min = localDate(new Date());
document.querySelector('#year').textContent = new Date().getFullYear();

function syncCapacity() {
  const limit = houseInput.value === 'Тихий уголок' ? 4 : 8;
  for (const option of guestsInput.options) option.disabled = Number(option.value) > limit;
  if (Number(guestsInput.value) > limit) guestsInput.value = String(limit);
  result.hidden = true;
}
houseInput.addEventListener('change', syncCapacity);
syncCapacity();

document.querySelectorAll('[data-house]').forEach(button => {
  button.addEventListener('click', () => {
    houseInput.value = button.dataset.house;
    syncCapacity();
    document.querySelector('#booking').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    dateInput.focus({ preventScroll: true });
  });
});

form.addEventListener('input', () => { result.hidden = true; });
form.addEventListener('submit', event => {
  event.preventDefault();
  dateInput.min = localDate(new Date());
  if (!form.reportValidity()) return;
  const nameInput = document.querySelector('#name');
  if (!nameInput.value.trim()) {
    nameInput.setCustomValidity('Введите ваше имя.');
    nameInput.reportValidity();
    nameInput.addEventListener('input', () => nameInput.setCustomValidity(''), { once: true });
    return;
  }
  const date = new Date(`${dateInput.value}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  resultText.textContent = `Здравствуйте! Меня зовут ${nameInput.value.trim()}.\nХочу уточнить возможность аренды на сутки.\nДом: ${houseInput.value}.\nДата заезда: ${date}.\nКоличество гостей: ${guestsInput.value}.\nПодскажите, пожалуйста, доступность и итоговую стоимость.`;
  copyButton.textContent = 'Скопировать заявку ↗';
  result.hidden = false;
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(resultText.textContent);
    copyButton.textContent = 'Заявка скопирована ✓';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(resultText);
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent = 'Текст выделен — нажмите Ctrl+C / ⌘C';
  }
});
