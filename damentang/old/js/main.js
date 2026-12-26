window.game = new GameEngine();

// Let the whole painting fade in together, even on a slow connection.
const coverArt = document.getElementById('cover-art');
const reveal = () => coverArt.classList.add('ready');
if (coverArt.decode) coverArt.decode().then(reveal,reveal);
else if (coverArt.complete) reveal();
else coverArt.addEventListener('load',reveal,{once:true});

if ('serviceWorker' in navigator) {
  // Give the title and first playable scene priority over the rest of the offline pack.
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/damentang/old/sw.js', { scope:'/damentang/old/', updateViaCache:'none' })
      .catch(() => { /* online play remains available */ });
  },{once:true});
}
