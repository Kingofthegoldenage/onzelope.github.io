# Onzelope

**Website: https://onzelope-github-io.onrender.com**

## What is it?

Onzelope is a website for sharing a secret, like a password or a private note. You type your text and get a link. The link can only be opened once, and then the secret is deleted.

This is safer than sending a password in a chat, where it stays in the messages.

## How to use it

1. Open the website and type your secret.
2. Click **Encrypt and seal**.
3. Copy the link and send it to one person.
4. They click **Open and burn** to read it. After that, the link stops working.

## How is the secret protected?

Your browser locks the text with a random key before sending it. This is called encryption, and it uses AES-GCM.

- The **server** gets the locked text, but not the key.
- The **link** holds the key, after the `#`. Browsers never send that part to the server.

So the server can't read your secret. Only someone with the link can.

## Why is it on Render?

GitHub stores the code, but it can't run it. Onzelope needs a server that is always ready to save each secret, give it out once and delete it. Render runs that server.

It uses Render's free plan, which means:

- The site sleeps when nobody is using it, so the first visit can take about a minute.
- Unread secrets are erased when it sleeps, so please don't use it for anything important.

## Run it on your computer

Install [Node.js](https://nodejs.org) 24, then run `npm start` and open http://localhost:8787

Made with JavaScript, Node.js and SQLite.
