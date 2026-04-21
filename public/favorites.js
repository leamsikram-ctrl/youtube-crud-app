// favorites.js
const favoritesContainer = document.getElementById('favoritesList');
const favSearch = document.getElementById('favSearch');
const favLoader = document.getElementById('favLoader');

// copy modal, toast, escapeHtml, playVideo from previous script.js

async function loadFavorites(searchTerm = '') {
  try {
    favLoader.style.display = 'block';
    let url = '/api/favorites';
    if (searchTerm) url += `?q=${encodeURIComponent(searchTerm)}`;
    const res = await fetch(url);
    const favs = await res.json();
    renderFavorites(favs);
  } catch (err) {
    showToast(err.message, true);
  } finally {
    favLoader.style.display = 'none';
  }
}

function renderFavorites(favs) {
  if (!favs.length) { favoritesContainer.innerHTML = '<div class="loader">No favorites yet. Go to Home to save videos.</div>'; return; }
  favoritesContainer.innerHTML = favs.map(fav => `
    <div class="card">
      <img src="${fav.thumbnail}" onclick="playVideo('${fav.videoId}')">
      <div class="card-content">
        <div class="card-title">${escapeHtml(fav.title)}</div>
        <div class="card-channel">${escapeHtml(fav.channelTitle)}</div>
        <input type="text" class="note-input" value="${escapeHtml(fav.myNote || '')}" data-id="${fav._id}" placeholder="Add a note">
        <button class="delete-btn" data-id="${fav._id}">Delete</button>
      </div>
    </div>
  `).join('');
  // attach update & delete listeners (same as before)
  document.querySelectorAll('.note-input').forEach(inp => {
    inp.addEventListener('change', async () => {
      await fetch(`/api/favorites/${inp.dataset.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ myNote: inp.value }) });
      loadFavorites(favSearch?.value);
    });
  });
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete?')) {
        await fetch(`/api/favorites/${btn.dataset.id}`, { method: 'DELETE' });
        loadFavorites(favSearch?.value);
      }
    });
  });
}

window.exportFavorites = async () => {
  const res = await fetch('/api/favorites');
  const data = await res.json();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'favorites.json';
  a.click();
  URL.revokeObjectURL(url);
};

if (favSearch) favSearch.addEventListener('input', () => loadFavorites(favSearch.value));
loadFavorites();