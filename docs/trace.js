// Fixed AES-128-CBC example with no padding.
// Key: 000102030405060708090a0b0c0d0e0f
// IV:  101112131415161718191a1b1c1d1e1f
const blocks = [
  {
    "ciphertext": "d288ec6bd34595dbf88d09121520b73a",
    "intermediate": "5d74776734787337796d3a7573727031",
    "previous": "101112131415161718191a1b1c1d1e1f",
    "plaintext": "4d656574206d65206174206e6f6f6e2e",
    "text": "Meet me at noon."
  },
  {
    "ciphertext": "ff89cb90a45f2d70d22d30d231c76708",
    "intermediate": "90fa8505b465e1b39dad6473650e971a",
    "previous": "d288ec6bd34595dbf88d09121520b73a",
    "plaintext": "4272696e6720746865206d61702e2020",
    "text": "Bring the map.  "
  }
];
