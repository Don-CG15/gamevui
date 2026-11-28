// Guess the number from 1 to 100 with "higher / lower" hints.
(window.Games ||= {}).guess = {
  title: "Đoán số",
  start(stage) {
    const input = el("input", { type: "number", min: 1, max: 100, inputMode: "numeric", placeholder: "1–100" });
    const submit = el("button", { className: "btn", type: "submit", textContent: "Đoán" });
    const form = el("form", { className: "guess" }, [input, submit]);
    const msg = el("div", { className: "msg" });
    const history = el("div", { className: "history" });
    const again = el("button", { className: "btn ghost", type: "button", textContent: "Số mới" });
    stage.append(form, msg, history, again);

    let secret, tries, guesses, solved;

    function reset() {
      secret = 1 + Math.floor(Math.random() * 100);
      tries = 0;
      guesses = [];
      solved = false;
      input.value = "";
      input.disabled = false;
      submit.disabled = false;
      msg.className = "msg";
      msg.textContent = "Mình đã nghĩ một số từ 1 đến 100";
      history.textContent = "";
      input.focus();
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (solved) return;
      const value = Number(input.value);
      if (!Number.isInteger(value) || value < 1 || value > 100) {
        msg.className = "msg warn";
        msg.textContent = "Nhập một số nguyên từ 1 đến 100";
        return;
      }
      tries += 1;
      guesses.push(value);
      history.textContent = `Đã đoán: ${guesses.join(", ")}`;
      msg.className = "msg";
      if (value === secret) {
        solved = true;
        input.disabled = true;
        submit.disabled = true;
        const record = Best.offer("guess", tries, true);
        msg.textContent = record ? `Đúng rồi! ${tries} lần — kỷ lục mới 🎉` : `Đúng rồi! ${tries} lần`;
        return;
      }
      msg.textContent = value < secret ? `${value} nhỏ quá, lớn hơn nữa ⬆️` : `${value} lớn quá, nhỏ hơn nữa ⬇️`;
      input.select();
    });

    again.addEventListener("click", reset);
    reset();
    return () => {};
  },
};
