// Fixed public values keep the walkthrough repeatable across runs.
const blockSize = 16;
const demoKey = Uint8Array.from({ length: blockSize }, (_, index) => index);
const demoIv = Uint8Array.from({ length: blockSize }, (_, index) => index + blockSize);

function blockAt(bytes, index) {
  const start = index * blockSize;
  return bytes.subarray(start, start + blockSize);
}

function addPadding(bytes) {
  const count = blockSize - bytes.length % blockSize;
  const padded = new Uint8Array(bytes.length + count);
  padded.set(bytes);
  padded.fill(count, bytes.length);
  return padded;
}

function xorBlock(block, chain) {
  return block.map((byte, index) => byte ^ chain[index]);
}

async function traceMessage(message) {
  const bytes = new TextEncoder().encode(message);
  const algorithm = { name: 'AES-CBC', iv: demoIv };
  const key = await crypto.subtle.importKey('raw', demoKey, 'AES-CBC', false, ['encrypt', 'decrypt']);
  // Web Crypto applies PKCS#7 padding on encryption and strips it on decryption.
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(algorithm, key, bytes));
  const recovered = new Uint8Array(await crypto.subtle.decrypt(algorithm, key, ciphertext));

  return {
    size: bytes.length,
    plaintext: addPadding(bytes),
    recovered: addPadding(recovered),
    ciphertext,
    text: new TextDecoder('utf-8', { ignoreBOM: true }).decode(recovered),
  };
}

function inspectBlock(trace, index) {
  const chain = index === 0 ? demoIv : blockAt(trace.ciphertext, index - 1);
  const plaintext = blockAt(trace.plaintext, index);
  const recovered = blockAt(trace.recovered, index);

  return {
    chain,
    plaintext,
    mixed: xorBlock(plaintext, chain),
    ciphertext: blockAt(trace.ciphertext, index),
    // CBC decryption returns plaintext after XOR. Reverse the XOR for the AES stage.
    unmixed: xorBlock(recovered, chain),
    recovered,
    dataBytes: Math.min(blockSize, Math.max(0, trace.size - index * blockSize)),
  };
}
