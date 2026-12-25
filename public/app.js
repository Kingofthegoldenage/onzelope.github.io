import { encryptText, decryptText } from './crypto.js';

const pages = ['write', 'share', 'open', 'read', 'gone'];

function find(id) {
  return document.getElementById(id);
}

// Show one part of the page and hide the others
function showPage(name) {
  for (const page of pages) {
    find(page).hidden = page !== name;
  }
}

// Encrypt the text, save it on the server and show the link
find('write-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  find('error').textContent = '';

  try {
    const { key, iv, encrypted } = await encryptText(find('text').value);

    const response = await fetch('/api/secrets', {
      method: 'POST',
      body: JSON.stringify({ iv, encrypted, hours: Number(find('hours').value) }),
    });
    if (response.status === 429) {
      find('error').textContent = 'The site is busy. Try again in a minute.';
      return;
    }
    if (!response.ok) throw new Error('Server said no');

    const { id } = await response.json();
    find('link').value = `${location.origin}/#${id}.${key}`;
    find('text').value = '';
    showPage('share');
  } catch {
    find('error').textContent = 'That did not work. The text may be too long, or the server may be off.';
  }
});

find('copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(find('link').value);
  find('copy').textContent = 'Copied';
});

// Get the secret (the server deletes it as it sends it) and decrypt it
find('open-button').addEventListener('click', async () => {
  const [id, key] = location.hash.slice(1).split('.');

  try {
    const response = await fetch(`/api/secrets/${id}/open`, { method: 'POST' });
    if (!response.ok) return showPage('gone');

    const { iv, encrypted } = await response.json();
    find('secret').value = await decryptText(encrypted, iv, key);
    history.replaceState(null, '', '/'); // remove the key from the address bar
    showPage('read');
  } catch {
    find('open-error').textContent = 'Could not open this. The server may be off, or the link may be damaged.';
  }
});

// A link with something after the # is a secret to open
function start() {
  find('secret').value = '';
  find('open-error').textContent = '';
  find('copy').textContent = 'Copy link';
  showPage(location.hash ? 'open' : 'write');
}

window.addEventListener('hashchange', start);
start();
