window.game = new GameEngine();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/damentang/sw.js', { scope:'/damentang/', updateViaCache:'none' })
    .catch(() => { /* online play remains available */ });
}
