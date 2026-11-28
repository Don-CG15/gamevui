// Snake: arrow keys / WASD / on-screen pad / swipe. Speeds up every 5 points.
(window.Games ||= {}).snake = {
  title: "Rắn săn mồi",
  start(stage) {
    const SIZE = 20;
    const CELL = 18;
    const canvas = el("canvas", { width: SIZE * CELL, height: SIZE * CELL });
    const ctx = canvas.getContext("2d");
    const score = el("b", { textContent: "0" });
    const msg = el("div", { className: "msg" });
    const again = el("button", { className: "btn", type: "button", textContent: "Chơi lại" });
    const pad = el("div", { className: "pad" });
    const arrows = [null, ["↑", 0, -1], null, ["←", -1, 0], null, ["→", 1, 0], null, ["↓", 0, 1], null];
    for (const arrow of arrows) {
      if (!arrow) {
        pad.append(el("button", { className: "blank", type: "button", tabIndex: -1 }));
        continue;
      }
      const [label, dx, dy] = arrow;
      const button = el("button", { type: "button", textContent: label });
      button.addEventListener("click", () => turn(dx, dy));
      pad.append(button);
    }
    stage.append(el("div", { className: "bar" }, ["Điểm: ", score, again]), canvas, msg, pad);

    let snake, dir, next, food, points, timer, over;

    function reset() {
      snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
      dir = { x: 1, y: 0 };
      next = dir;
      points = 0;
      over = false;
      score.textContent = "0";
      msg.textContent = "Dùng phím mũi tên, WASD hoặc vuốt để điều khiển";
      placeFood();
      schedule();
      draw();
    }

    function speed() {
      return Math.max(60, 140 - Math.floor(points / 5) * 12);
    }

    function schedule() {
      clearInterval(timer);
      timer = setInterval(step, speed());
    }

    function placeFood() {
      do {
        food = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) };
      } while (snake.some((part) => part.x === food.x && part.y === food.y));
    }

    function turn(dx, dy) {
      if (over) return;
      // No reversing into the neck.
      if (dx === -dir.x && dy === -dir.y) return;
      next = { x: dx, y: dy };
    }

    function step() {
      dir = next;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const hitWall = head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE;
      const hitSelf = snake.slice(0, -1).some((part) => part.x === head.x && part.y === head.y);
      if (hitWall || hitSelf) return finish();
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        points += 1;
        score.textContent = String(points);
        msg.textContent = "";
        placeFood();
        if (points % 5 === 0) schedule();
      } else {
        snake.pop();
      }
      draw();
    }

    function finish() {
      over = true;
      clearInterval(timer);
      const record = Best.offer("snake", points);
      msg.textContent = record ? `Hết! ${points} điểm — kỷ lục mới 🎉` : `Hết! ${points} điểm`;
      draw();
    }

    function draw() {
      const styles = getComputedStyle(document.documentElement);
      ctx.fillStyle = styles.getPropertyValue("--panel");
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = styles.getPropertyValue("--warn");
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = styles.getPropertyValue("--accent");
      snake.forEach((part, index) => {
        ctx.globalAlpha = index === 0 ? 1 : 0.75;
        ctx.fillRect(part.x * CELL + 1, part.y * CELL + 1, CELL - 2, CELL - 2);
      });
      ctx.globalAlpha = 1;
    }

    const keys = {
      ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
      w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
    };
    function onKey(event) {
      const move = keys[event.key];
      if (!move) return;
      event.preventDefault();
      turn(...move);
    }

    let touch = null;
    canvas.addEventListener("pointerdown", (event) => { touch = { x: event.clientX, y: event.clientY }; });
    canvas.addEventListener("pointerup", (event) => {
      if (!touch) return;
      const dx = event.clientX - touch.x;
      const dy = event.clientY - touch.y;
      touch = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0);
      else turn(0, Math.sign(dy));
    });

    again.addEventListener("click", reset);
    document.addEventListener("keydown", onKey);
    reset();
    return () => {
      clearInterval(timer);
      document.removeEventListener("keydown", onKey);
    };
  },
};
