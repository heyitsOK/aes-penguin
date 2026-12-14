const split = document.querySelector('#split');
const picture = document.querySelector('#picture');

function updateSplit() {
  picture.style.setProperty('--split', split.value + '%');
  split.setAttribute('aria-valuetext', split.value + '% ECB, ' + (100 - split.value) + '% CBC');
}

function dragSplit(event) {
  const bounds = picture.getBoundingClientRect();
  split.value = Math.round(100 * (event.clientX - bounds.left) / bounds.width);
  updateSplit();
}

picture.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  if (event.pointerType === 'mouse') event.preventDefault();
  picture.setPointerCapture(event.pointerId);
  dragSplit(event);
});
picture.addEventListener('pointermove', event => {
  if (picture.hasPointerCapture(event.pointerId)) dragSplit(event);
});
split.addEventListener('input', updateSplit);
updateSplit();

const message = document.querySelector('#message');
const tracePanel = document.querySelector('#trace');
const traceError = document.querySelector('#trace-error');
let trace;
let latestRequest = 0;
let selectedBlock = 0;
const updateBlockSelect = blockSelect.mount(document.querySelector('#block-select'), index => {
  selectedBlock = index;
  updateBlockSelect(trace.ciphertext.length / blockSize, selectedBlock);
  showBlock();
});

function hexByte(byte) {
  return byte.toString(16).padStart(2, '0');
}

function formatBlockText(bytes) {
  if (bytes.length === 0) return '(padding only)';
  return JSON.stringify(new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes));
}

function renderBytes(id, bytes, dataBytes = blockSize) {
  const cells = Array.from(bytes, (byte, index) => {
    const cell = document.createElement('span');
    cell.textContent = hexByte(byte);
    if (index >= dataBytes) cell.classList.add('padding-byte');
    return cell;
  });
  document.getElementById(id).replaceChildren(...cells);
}

for (const pair of document.querySelectorAll('.xor-inputs')) {
  const output = document.getElementById(pair.dataset.xorOutput);
  const grids = [...pair.querySelectorAll('.bytes'), output];
  const panel = pair.closest('[role="tabpanel"]');
  let highlighted = [];

  function clearHighlight() {
    for (const cell of highlighted) cell.classList.remove('is-paired');
    highlighted = [];
  }

  panel.addEventListener('pointerover', event => {
    const cell = event.target.closest('.bytes > span');
    if (highlighted.includes(cell)) return;
    clearHighlight();
    if (!cell || !grids.includes(cell.parentElement)) return;

    const index = Array.from(cell.parentElement.children).indexOf(cell);
    highlighted = grids.map(grid => grid.children[index]);
    for (const match of highlighted) match.classList.add('is-paired');
  });
  panel.addEventListener('pointerleave', clearHighlight);
}

function showBlock() {
  const index = selectedBlock;
  const block = inspectBlock(trace, index);
  const fragment = block.plaintext.subarray(0, block.dataBytes);
  document.getElementById('block-text').textContent = formatBlockText(fragment);
  const nextByte = trace.plaintext[(index + 1) * blockSize];
  const splitsCharacter = (fragment[0] & 0xc0) === 0x80 ||
    (block.dataBytes === blockSize && (nextByte & 0xc0) === 0x80);
  const textNote = document.getElementById('block-text-note');
  textNote.hidden = !splitsCharacter;
  textNote.textContent = splitsCharacter
    ? 'A UTF-8 character crosses the block boundary. Its partial bytes appear as � here.'
    : '';
  renderBytes('block-plaintext', block.plaintext, block.dataBytes);

  const source = index === 0 ? 'the IV' : 'ciphertext block ' + index;
  const sourceTitle = index === 0 ? 'IV bytes' : 'Ciphertext block ' + index;
  document.getElementById('chain-label').textContent = source;
  document.getElementById('unchain-label').textContent = source;
  document.getElementById('encrypt-chain-title').textContent = sourceTitle;
  document.getElementById('decrypt-chain-title').textContent = sourceTitle;
  renderBytes('xor-plaintext', block.plaintext, block.dataBytes);
  renderBytes('xor-chain', block.chain);
  renderBytes('xor-mixed', block.unmixed);
  renderBytes('xor-unchain', block.chain);

  renderBytes('mixed', block.mixed);
  renderBytes('encrypted', block.ciphertext);
  renderBytes('cipher-input', block.ciphertext);
  renderBytes('unwrapped', block.unmixed);
  renderBytes('recovered', block.recovered, block.dataBytes);
  document.getElementById('recovered-block-text').textContent =
    formatBlockText(block.recovered.subarray(0, block.dataBytes));

  const padding = blockSize - block.dataBytes;
  const note = document.getElementById('padding-note');
  note.hidden = padding === 0;
  note.textContent = padding === 0 ? '' : 'Outlined cells are padding. Each stores the padding length (' + padding + ').';
}

async function showMessage() {
  const request = ++latestRequest;
  traceError.hidden = true;
  try {
    if (!globalThis.crypto?.subtle) {
      throw new Error('Open the demo over HTTPS or localhost to use browser encryption.');
    }

    const nextTrace = await traceMessage(message.value);
    if (request !== latestRequest) return;
    trace = nextTrace;
    const count = trace.ciphertext.length / blockSize;
    selectedBlock = Math.min(selectedBlock, count - 1);
    updateBlockSelect(count, selectedBlock);
    document.getElementById('message-summary').textContent =
      trace.size + ' UTF-8 bytes · ' + count + (count === 1 ? ' block after padding' : ' blocks after padding');
    document.getElementById('decoded').textContent = trace.text === '' ? '(empty message)' : trace.text;
    showBlock();
    tracePanel.hidden = false;
  } catch (error) {
    if (request !== latestRequest) return;
    tracePanel.hidden = true;
    traceError.textContent = error.message || 'Unable to encrypt the sample text.';
    traceError.hidden = false;
  }
}

const flowTabs = [...tracePanel.querySelectorAll('[role="tab"]')];

function selectFlow(activeTab) {
  for (const tab of flowTabs) {
    const selected = tab === activeTab;
    tab.tabIndex = selected ? 0 : -1;
    tab.setAttribute('aria-selected', String(selected));
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
}

flowTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectFlow(tab));
  tab.addEventListener('keydown', event => {
    const lastIndex = flowTabs.length - 1;
    const targetIndex = {
      ArrowLeft: (index + lastIndex) % flowTabs.length,
      ArrowRight: (index + 1) % flowTabs.length,
      Home: 0,
      End: lastIndex,
    }[event.key];
    if (targetIndex === undefined) return;
    event.preventDefault();
    const target = flowTabs[targetIndex];
    selectFlow(target);
    target.focus();
  });
});

message.addEventListener('input', showMessage);
showMessage();
