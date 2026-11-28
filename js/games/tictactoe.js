// Tic-tac-toe against the computer. The player is X and moves first; the computer
// plays perfectly on "Khó" and makes random moves half the time on "Dễ".
(window.Games ||= {}).tictactoe = {
  title: "Cờ ca-rô 3×3",
  start(stage) {
    const LINES = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    const tally = { win: 0, lose: 0, draw: 0 };
    let board, done, hard = true;

    const msg = el("div", { className: "msg" });
    const grid = el("div", { className: "ttt" });
    const record = el("div", { className: "history" });
    const level = el("button", { className: "btn ghost", type: "button" });
    const again = el("button", { className: "btn", type: "button", textContent: "Ván mới" });
    const cells = Array.from({ length: 9 }, (_, index) => {
      const cell = el("button", { type: "button" });
      cell.addEventListener("click", () => play(index));
      grid.append(cell);
      return cell;
    });
    stage.append(el("div", { className: "bar" }, [level, again]), grid, msg, record);

    function winner(b) {
      for (const line of LINES) {
        const [a, c, d] = line;
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return { mark: b[a], line };
      }
      return b.every(Boolean) ? { mark: "draw", line: [] } : null;
    }

    // Minimax score from O's side: +10 win, -10 loss, prefer quicker wins.
    function minimax(b, turn, depth) {
      const result = winner(b);
      if (result) return result.mark === "O" ? 10 - depth : result.mark === "X" ? depth - 10 : 0;
      const scores = [];
      b.forEach((value, index) => {
        if (value) return;
        b[index] = turn;
        scores.push(minimax(b, turn === "O" ? "X" : "O", depth + 1));
        b[index] = null;
      });
      return turn === "O" ? Math.max(...scores) : Math.min(...scores);
    }

    function computerMove() {
      const free = board.map((value, index) => (value ? null : index)).filter((index) => index !== null);
      if (!hard && Math.random() < 0.5) return free[Math.floor(Math.random() * free.length)];
      let best = free[0];
      let bestScore = -Infinity;
      for (const index of free) {
        board[index] = "O";
        const score = minimax(board, "X", 1);
        board[index] = null;
        if (score > bestScore) {
          bestScore = score;
          best = index;
        }
      }
      return best;
    }

    function render() {
      cells.forEach((cell, index) => { cell.textContent = board[index] === "X" ? "❌" : board[index] === "O" ? "⭕" : ""; });
      level.textContent = hard ? "Mức: Khó" : "Mức: Dễ";
      record.textContent = `Thắng ${tally.win} · Thua ${tally.lose} · Hoà ${tally.draw}`;
    }

    function settle() {
      const result = winner(board);
      if (!result) return false;
      done = true;
      result.line.forEach((index) => cells[index].classList.add("win"));
      if (result.mark === "X") { tally.win += 1; msg.textContent = "Bạn thắng! 🎉"; }
      else if (result.mark === "O") { tally.lose += 1; msg.textContent = "Máy thắng"; }
      else { tally.draw += 1; msg.textContent = "Hoà"; }
      return true;
    }

    function play(index) {
      if (done || board[index]) return;
      board[index] = "X";
      if (!settle()) {
        board[computerMove()] = "O";
        settle();
      }
      render();
    }

    function reset() {
      board = Array(9).fill(null);
      done = false;
      msg.textContent = "Bạn đi trước (❌)";
      cells.forEach((cell) => cell.classList.remove("win"));
      render();
    }

    level.addEventListener("click", () => { hard = !hard; reset(); });
    again.addEventListener("click", reset);
    reset();
    return () => {};
  },
};
