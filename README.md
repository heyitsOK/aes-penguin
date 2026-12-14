# Python Crypto Challenge

Two exercises show how AES block modes change the way data is encrypted and decrypted.

## Interactive demo

**[Open the live demo](https://python-crypto-challenge.omark212378.workers.dev/).**

The static demo in [`docs/`](docs/) compares the checked-in ECB and CBC penguin images and lets you encrypt and decrypt your own sample text with AES-128-CBC. The image comparison uses PNG previews of the original BMP outputs. The walkthrough uses the browser’s Web Crypto API and visualizes UTF-8 encoding, padding, XOR chaining, and block encryption and decryption. Open it over HTTPS or localhost to use Web Crypto.

Run it locally from the repository root:

```sh
python3 -m http.server 8000 --directory docs
```

Open [the local demo](http://localhost:8000/). The browser demo needs no Python packages or backend. The custom block selector uses shadcn’s UI SDK. Its bundle is checked into `docs/` for static hosting. If you edit `web/block-select.jsx`, regenerate the bundle with `npm ci` followed by `npm run build`.

## Deploy to Cloudflare Workers

The repository includes a Wrangler configuration that serves `docs/` as static assets. From the repository root, sign in to Cloudflare and deploy:

```sh
npx wrangler@4 login
npx wrangler@4 deploy
```

Wrangler prints the public `workers.dev` URL after deployment. You can link it from the GitHub repository’s **About** section.

## Publish to GitHub Pages

Once the demo is on `main`, open **Settings → Pages** in GitHub. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/docs**, and save. After deployment, link the Pages URL from the repository’s **About** section or README. GitHub shows the published URL under Pages settings. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Python exercises

- [Part 1](part1.py) encrypts a message with AES-CBC and reconstructs the plaintext using AES block decryption followed by XOR with the IV or previous ciphertext block.
- [Part 2](part2.py) encrypts BMP image data in ECB and CBC modes while preserving the header. ECB reveals repeated image patterns. CBC chaining obscures the penguin outline in this example. The source `tux.bmp` is required to regenerate the original outputs.
