(() => {
  const deck = document.getElementById("deck");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const counterEl = document.getElementById("slideCounter");
  const selectEl = document.getElementById("slideSelect");
  const btnPresent = document.getElementById("btnPresent");
  const btnPdf = document.getElementById("btnPdf");
  const btnView = document.getElementById("btnView");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");

  let currentIndex = 0;
  let singleView = false;

  function initSlideMeta() {
    const total = String(slides.length).padStart(2, "0");
    slides.forEach((slide, idx) => {
      const numEl = slide.querySelector("[data-slide-num]");
      const num = String(idx + 1).padStart(2, "0");
      if (numEl) numEl.textContent = `${num} / ${total}`;

      const title = slide.dataset.title || `Diapositiva ${num}`;
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = `${num} · ${title}`;
      selectEl.appendChild(opt);
    });
  }

  function setActive(index) {
    currentIndex = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, idx) => {
      slide.classList.toggle("is-active", idx === currentIndex);
    });
    counterEl.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    selectEl.value = String(currentIndex);
  }

  function setViewMode(isSingle) {
    singleView = isSingle;
    deck.classList.toggle("is-single", singleView);
    btnView.textContent = singleView ? "Cuadrícula" : "Una vista";
    setActive(currentIndex);
  }

  async function togglePresentation() {
    const isPresenting = document.body.classList.contains("is-presenting");
    if (!isPresenting) {
      document.body.classList.add("is-presenting");
      setViewMode(true);
      btnPresent.textContent = "Salir (Esc)";
      if (document.documentElement.requestFullscreen) {
        try {
          await document.documentElement.requestFullscreen();
        } catch {
          // Fallback to in-page presentation mode
        }
      }
    } else {
      exitPresentation();
    }
  }

  function exitPresentation() {
    document.body.classList.remove("is-presenting");
    btnPresent.textContent = "Presentar";
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && document.body.classList.contains("is-presenting")) {
      document.body.classList.remove("is-presenting");
      btnPresent.textContent = "Presentar";
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "PageDown" || (event.key === " " && document.body.classList.contains("is-presenting"))) {
      event.preventDefault();
      if (!singleView) setViewMode(true);
      setActive(currentIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      if (!singleView) setViewMode(true);
      setActive(currentIndex - 1);
    } else if (event.key === "Home") {
      setActive(0);
    } else if (event.key === "End") {
      setActive(slides.length - 1);
    } else if (event.key === "Escape" && document.body.classList.contains("is-presenting")) {
      exitPresentation();
    }
  });

  selectEl.addEventListener("change", (event) => {
    const targetIdx = Number(event.target.value);
    setActive(targetIdx);
    if (!singleView) {
      slides[targetIdx].scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  btnPrev.addEventListener("click", () => {
    if (!singleView) setViewMode(true);
    setActive(currentIndex - 1);
  });

  btnNext.addEventListener("click", () => {
    if (!singleView) setViewMode(true);
    setActive(currentIndex + 1);
  });

  btnView.addEventListener("click", () => setViewMode(!singleView));
  btnPresent.addEventListener("click", togglePresentation);
  btnPdf.addEventListener("click", () => window.print());

  initSlideMeta();
  setActive(0);
})();
