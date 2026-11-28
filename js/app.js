// Menu and game switching. Each game registers itself in window.Games as
// { title, start(stage) -> stop() }.
(() => {
  const menu = document.getElementById("menu");
  const stage = document.getElementById("stage");
  const title = document.getElementById("title");
  const scores = document.getElementById("scores");
  let stop = null;

  function showMenu() {
    if (stop) stop();
    stop = null;
    stage.hidden = true;
    stage.replaceChildren();
    menu.hidden = false;
    title.textContent = "";
    const parts = [
      ["snake", "Rắn"],
      ["memory", "Lật thẻ (ít lượt nhất)"],
      ["mole", "Đập chuột"],
      ["guess", "Đoán số (ít lần nhất)"],
    ]
      .filter(([key]) => Best.get(key) > 0)
      .map(([key, name]) => `${name}: ${Best.get(key)}`);
    scores.textContent = parts.length ? `Kỷ lục: ${parts.join(" · ")}` : "";
  }

  function open(id) {
    const game = window.Games[id];
    if (!game) return;
    menu.hidden = true;
    stage.hidden = false;
    stage.replaceChildren();
    title.textContent = game.title;
    stop = game.start(stage);
  }

  menu.addEventListener("click", (event) => {
    const card = event.target.closest("[data-game]");
    if (card) open(card.dataset.game);
  });
  document.getElementById("home").addEventListener("click", showMenu);
  // Esc leaves the current game and goes back to the menu.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !stage.hidden) showMenu();
  });
  showMenu();
})();

/** Small DOM helper shared by the games. */
window.el = (tag, props = {}, children = []) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
window.Games = window.Games || {};
