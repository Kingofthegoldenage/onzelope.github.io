# Onzelope

Share a secret through a link that can only be opened once.

**Try it here: https://onzelope-github-io.onrender.com**

The site runs on Render's free plan, so it goes to sleep when nobody is using it. The first visit can take about a minute to load.

## How to use it

**Send a secret**

1. Type or paste your text.
2. Choose when to delete it if nobody reads it: 1 hour, 1 day or 7 days.
3. Click **Encrypt and seal**.
4. Click **Copy link** and send the link to one person. Don't open it yourself, because it only works once.

**Open a secret**

1. Open the link you were sent.
2. Click **Open and burn**.
3. Save the text. It has been deleted from the server, and it disappears when you leave the page.

If the page says "Nothing here", the secret was already opened or it expired. If you didn't open it, tell the sender, because someone else may have read it.

## How the encryption works

Your text is locked in your browser before it is sent. The server only gets the locked version.

1. Your browser makes a new random 256-bit key for each secret.
2. It encrypts the text with AES-256-GCM, using the Web Crypto API built into the browser.
3. It sends the encrypted text to the server, without the key.
4. It puts the key in the link, after the `#`:

   ```
   https://onzelope-github-io.onrender.com/#id.key
   ```

   Browsers never send the part after the `#` to a server, so the server can't unlock the text.
5. When someone clicks **Open and burn**, the server sends the encrypted text and deletes it in the same step. Even if two people click at once, only one gets it.
6. The reader's browser unlocks the text with the key from the link.

AES-GCM also detects changes. If the encrypted text is altered, it won't open.

| | Sent to the server? |
|---|---|
| Your text | No |
| The key | No |
| The encrypted text | Yes |
| When to delete it | Yes |

## Limits

This is a learning project, so please don't use it for important passwords.

- Unread secrets are erased when the free server sleeps, restarts or updates, even if their time isn't up.
- Anyone who gets the link first can read the secret.
- Whoever runs the server could change the page's code to steal secrets.
- The site saves at most 30 secrets a minute and 500 at a time, shared by everyone.

## Run it on your computer

You need [Node.js](https://nodejs.org) 24. There are no packages to install.

```
npm start
```

On Windows you can also double-click `run.cmd`. Then open http://localhost:8787

## Put it on Render

Create a **Web Service** from this repository with these settings:

| Setting | Value |
|---|---|
| Language | Node |
| Build Command | `npm install` |
| Start Command | `node server.js` |
| Environment variable | `HOST` = `0.0.0.0` |

## Files

- `server.js` stores each encrypted secret and deletes it once it is opened
- `public/index.html` is the page
- `public/style.css` sets the colors and layout
- `public/app.js` runs the buttons and talks to the server
- `public/crypto.js` encrypts and decrypts the text

Built with JavaScript, Node.js and SQLite.
