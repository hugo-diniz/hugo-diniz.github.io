// Chargé avant l'affichage : active les animations et empêche l'affichage du site dans un cadre tiers (clickjacking).
document.documentElement.classList.add('js');
if (window.top !== window.self) {
  document.documentElement.style.display = 'none';
  try { window.top.location.replace(window.location.href); } catch (e) { /* cadre d'une autre origine : la page reste masquée */ }
}
