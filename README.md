# Onzelope

A website for sharing a secret that can only be read once.

## How it works

1. Your browser makes a random key and encrypts the text with AES-GCM.
2. The encrypted text goes to the server. The key does not.
3. The key goes in the link after the `#`. Browsers never send that part to a server.
4. When someone opens the link, the server sends the encrypted text and deletes it in the same step.
5. Their browser decrypts it with the key from the link.

## Run it

Needs Node.js 22.13 or newer.

```
npm start
```

On Windows you can also double-click `run.cmd`. Then open http://localhost:8787

## Files

- `public/crypto.js` encrypts and decrypts
- `public/app.js` runs the page
- `server.js` stores each secret and deletes it once read

## Limits

- Anyone who gets the link first can read the secret.
- Whoever runs the server could change the page's code to steal secrets.
- The site saves at most 30 secrets a minute and 500 at a time, shared by everyone.
- Online, it needs HTTPS, and `HOST` set to `0.0.0.0`.
