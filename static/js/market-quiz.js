(function () {
  function getSelectedValue(group) {
    const active = group.querySelector(".btn-quiz.active");
    return active ? active.dataset.value : null;
  }

  function evaluate() {
    const tasks = document.querySelectorAll(".task-quiz");
    let correct = 0;
    let total = 0;

    tasks.forEach(function (task) {
      const sectionId = task.dataset.sectionId;
      const section = document.getElementById(sectionId);
      if (!section) return;

      const wantP = section.dataset.answerP;
      const wantQ = section.dataset.answerQ;

      const groups = task.querySelectorAll(".task-quiz__group");
      if (groups.length < 2) return;

      total += 2;
      const gotP = getSelectedValue(groups[0]);
      const gotQ = getSelectedValue(groups[1]);

      if (gotP === wantP) correct += 1;
      if (gotQ === wantQ) correct += 1;
    });

    return { correct: correct, total: total };
  }

  function messageForPct(pct) {
    if (pct >= 99.5) {
      return { text: "Отлично! Все ответы верны — так держать.", cls: "result-message--great" };
    }
    if (pct >= 75) {
      return { text: "Молодец! Очень хороший результат.", cls: "result-message--great" };
    }
    if (pct >= 50) {
      return {
        text: "Неплохо, но есть ошибки — загляни на график и вспомни, куда движется равновесие.",
        cls: "result-message--mid",
      };
    }
    if (pct > 0) {
      return {
        text: "Попробуй ещё раз: сравни старую и новую точку пересечения D и S.",
        cls: "result-message--mid",
      };
    }
    return {
      text: "Пока нет верных отметок — выбери для каждого пункта стрелки ↑ и ↓ для P и Q.",
      cls: "result-message--low",
    };
  }

  function setGauge(percent) {
    const path = document.getElementById("gauge-progress");
    const label = document.getElementById("gauge-percent");
    if (!path || !label) return;

    const pct = Math.max(0, Math.min(100, percent));
    const targetOffset = 100 - pct;
    const startOffset = parseFloat(path.style.strokeDashoffset || "100") || 100;

    label.textContent = Math.round(pct) + "%";

    const duration = 700;
    const t0 = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      path.style.strokeDashoffset = String(startOffset + (targetOffset - startOffset) * ease);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll(".task-quiz__group").forEach(function (group) {
    group.addEventListener("click", function (e) {
      const btn = e.target.closest(".btn-quiz");
      if (!btn || !group.contains(btn)) return;

      group.querySelectorAll(".btn-quiz").forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
    });
  });

  const btnResult = document.getElementById("btn-show-result");
  const out = document.getElementById("result-output");
  const statsEl = document.getElementById("result-stats");
  const msgEl = document.getElementById("result-message");

  if (btnResult && out && statsEl && msgEl) {
    btnResult.addEventListener("click", function () {
      const { correct, total } = evaluate();
      const pct = total > 0 ? (correct / total) * 100 : 0;
      const msg = messageForPct(pct);

      statsEl.textContent =
        total > 0
          ? "Правильно: " + correct + " из " + total + " (на каждый номер — две отметки: P и Q)."
          : "Нет заданий для проверки.";

      msgEl.textContent = msg.text;
      msgEl.className = "result-message h5 mb-0 " + msg.cls;

      out.classList.remove("d-none");
      setGauge(pct);

      out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }
})();
