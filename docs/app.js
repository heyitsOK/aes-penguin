const split = document.querySelector('#split');
const picture = document.querySelector('#picture');

function updateSplit() {
  picture.style.setProperty('--split', split.value + '%');
  split.setAttribute('aria-valuetext', split.value + '% ECB, ' + (100 - split.value) + '% CBC');
}

function showBlock() {
  const index = Number(document.querySelector('input[name="block"]:checked').value);
  const block = blocks[index];

  for (const field of ['ciphertext', 'intermediate', 'previous', 'plaintext']) {
    document.getElementById(field).textContent = block[field].match(/../g).join(' ');
  }

  document.getElementById('previous-label').textContent = index === 0
    ? 'XOR with the IV'
    : 'XOR with ciphertext block 1';
  document.getElementById('decoded').textContent = JSON.stringify(block.text);
}

function dragSplit(event) {
  const bounds = picture.getBoundingClientRect();
  split.value = Math.round(100 * (event.clientX - bounds.left) / bounds.width);
  updateSplit();
}

picture.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  picture.setPointerCapture(event.pointerId);
  dragSplit(event);
});
picture.addEventListener('pointermove', event => {
  if (picture.hasPointerCapture(event.pointerId)) dragSplit(event);
});
split.addEventListener('input', updateSplit);
document.querySelectorAll('input[name="block"]').forEach(input => {
  input.addEventListener('change', showBlock);
});
updateSplit();
showBlock();
