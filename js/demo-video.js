/* Démonstration vidéo d'article : coupe la musique du site quand la vidéo est lancée. Aucun suivi. */
(function () {
  var v = document.getElementById('demo-video'); if (!v) return;
  v.addEventListener('play', function () {
    var b = document.querySelector('[data-sound][aria-pressed="true"]'); if (b) b.click();
  });
})();
