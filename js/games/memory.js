// Memory: 8 pairs on a 4×4 board. Fewer turns is better.
(window.Games ||= {}).memory = {
  title: "Lật thẻ",
  start(stage) {
    const FACES = ["🍎", "🍌", "🍇", "🍉", "🍓", "🍒", "🥝", "🍍"];
    const turns = el("b", { textContent: "0" });
    const msg = el("div", { className: "msg" });
    const grid = el("div", { className: "memory" });
    const again = el("button", { className: "btn", type: "button", textContent: "Xếp lại" });
    stage.append(el("div", { className: "bar" }, ["Lượt: ", turns, again]), grid, msg);

    let cards, open, matched, count, locked, timeout;

    function shuffle(list) {
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }

    function reset() {
      clearTimeout(timeout);
      open = [];
      matched = 0;
      count = 0;
      locked = false;
      turns.textContent = "0";
      msg.textContent = "Lật hai thẻ, tìm cặp giống nhau";
      grid.replaceChildren();
      cards = shuffle([...FACES, ...FACES]).map((face) => {
        const button = el("button", { type: "button", ariaLabel: "Thẻ úp" });
        button.addEventListener("click", () => flip(card));
        const card = { face, button, done: false };
        grid.append(button);
        return card;
      });
    }

    function show(card, visible) {
      card.button.textContent = visible ? card.face : "";
      card.button.classList.toggle("open", visible);
    }

    function flip(card) {
      if (locked || card.done || open.includes(card)) return;
      show(card, true);
      open.push(card);
      if (open.length < 2) return;
      count += 1;
      turns.textContent = String(count);
      const [first, second] = open;
      if (first.face === second.face) {
        for (const c of open) {
          c.done = true;
          c.button.classList.add("done");
        }
        open = [];
        matched += 1;
        if (matched === FACES.length) {
          const record = Best.offer("memory", count, true);
          msg.textContent = record ? `Xong trong ${count} lượt — kỷ lục mới 🎉` : `Xong trong ${count} lượt`;
        }
        return;
      }
      locked = true;
      timeout = setTimeout(() => {
        open.forEach((c) => show(c, false));
        open = [];
        locked = false;
      }, 700);
    }

    again.addEventListener("click", reset);
    reset();
    return () => clearTimeout(timeout);
  },
};
