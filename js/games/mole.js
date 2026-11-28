// Whack-a-mole: 30 seconds, a mole pops up in one of 9 holes and gets faster over time.
(window.Games ||= {}).mole = {
  title: "Đập chuột",
  start(stage) {
    const ROUND_SECONDS = 30;
    const score = el("b", { textContent: "0" });
    const clock = el("b", { textContent: String(ROUND_SECONDS) });
    const msg = el("div", { className: "msg" });
    const holes = el("div", { className: "holes" });
    const go = el("button", { className: "btn", type: "button", textContent: "Bắt đầu" });
    stage.append(el("div", { className: "bar" }, ["Điểm: ", score, "Còn: ", clock, "s", go]), holes, msg);

    let points = 0, left = 0, current = -1, playing = false, tick, popTimer;
    const buttons = Array.from({ length: 9 }, (_, index) => {
      const button = el("button", { type: "button" });
      button.addEventListener("click", () => hit(index));
      holes.append(button);
      return button;
    });

    function pop() {
      if (!playing) return;
      if (current >= 0) buttons[current].textContent = "";
      let next;
      do next = Math.floor(Math.random() * 9); while (next === current);
      current = next;
      buttons[current].textContent = "🐹";
      const elapsed = ROUND_SECONDS - left;
      popTimer = setTimeout(pop, Math.max(380, 950 - elapsed * 20));
    }

    function hit(index) {
      if (!playing || index !== current) return;
      points += 1;
      score.textContent = String(points);
      buttons[index].textContent = "💥";
      current = -1;
      clearTimeout(popTimer);
      popTimer = setTimeout(pop, 250);
    }

    function stop() {
      playing = false;
      clearInterval(tick);
      clearTimeout(popTimer);
      buttons.forEach((button) => { button.textContent = ""; });
      current = -1;
    }

    function begin() {
      stop();
      points = 0;
      left = ROUND_SECONDS;
      score.textContent = "0";
      clock.textContent = String(left);
      msg.textContent = "";
      go.textContent = "Chơi lại";
      playing = true;
      tick = setInterval(() => {
        left -= 1;
        clock.textContent = String(left);
        if (left > 0) return;
        stop();
        const record = Best.offer("mole", points);
        msg.textContent = record ? `Hết giờ! ${points} điểm — kỷ lục mới 🎉` : `Hết giờ! ${points} điểm`;
      }, 1000);
      pop();
    }

    go.addEventListener("click", begin);
    msg.textContent = "Bấm Bắt đầu, rồi đập chuột khi nó ló lên";
    return stop;
  },
};
