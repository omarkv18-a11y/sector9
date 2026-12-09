(function() {
  if (window.__s9Worlds950) return;
  window.__s9Worlds950 = true;

  const EXTRA_PREFIXES = [
    "Неоновый", "Квантовый", "Кибер", "Кристальный", "Теневой",
    "Плазменный", "Орбитальный", "Магнитный", "Штормовой", "Астральный",
    "Титановый", "Гравитационный", "Лазерный", "Ультра", "Хроно"
  ];
  const EXTRA_BIOMES = [
    "Каньон", "Реактор", "Лабиринт", "Бастион", "Полигон",
    "Разлом", "Комплекс", "Купол", "Сектор", "Шпиль"
  ];

  function extendArrayIfFound(arr) {
    if (!Array.isArray(arr) || arr.length === 0 || arr.length >= 950) return false;
    if (arr.length >= 10 && arr.length <= 100) {
      const baseLen = arr.length;
      for (let i = baseLen; i < 950; i++) {
        const tpl = arr[i % baseLen];
        if (tpl && typeof tpl === "object") {
          const clone = Object.assign({}, tpl);
          const p = EXTRA_PREFIXES[i % EXTRA_PREFIXES.length];
          const b = EXTRA_BIOMES[Math.floor(i / 7) % EXTRA_BIOMES.length];
          const num = i + 1;
          if ("name" in clone) clone.name = `Мир ${num}: ${p} ${b}`;
          if ("title" in clone) clone.title = `Мир ${num}: ${p} ${b}`;
          if ("id" in clone) clone.id = num;
          if ("index" in clone) clone.index = i;
          if (typeof clone.size === "number") clone.size = Math.min(43, Math.max(23, 23 + (i % 21)));
          if (typeof clone.mazeSize === "number") clone.mazeSize = Math.min(43, Math.max(23, 23 + (i % 21)));
          if (typeof clone.hpMult === "number") clone.hpMult = +(clone.hpMult * (1 + i * 0.008)).toFixed(2);
          if (typeof clone.reward === "number") clone.reward = Math.round(clone.reward * (1 + i * 0.01));
          arr.push(clone);
        } else {
          arr.push(tpl);
        }
      }
      return true;
    }
    return false;
  }

  function tryExpandAll() {
    const candidates = ["WORLDS", "worlds", "LEVELS", "levels", "SECTORS", "sectors"];
    for (const key of candidates) {
      if (window[key]) extendArrayIfFound(window[key]);
    }
    // Обновляем счётчики 50 -> 950 в DOM, если остались
    document.querySelectorAll("span, div, button, option, h1, h2, p").forEach(el => {
      if (el.children.length === 0 && el.textContent && el.textContent.includes("50")) {
        el.textContent = el.textContent
          .replace(/\b50(\s*[Мм]ир)/g, "950$1")
          .replace(/(\/\s*)50\b/g, "$1950")
          .replace(/(\bиз\s+)50\b/g, "$1950");
      }
    });
  }

  setTimeout(tryExpandAll, 150);
  setTimeout(tryExpandAll, 1000);

  // Быстрый телепорт по мирам для теста (клавиша G -> ввести номер от 1 до 950)
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyG" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      const raw = prompt("Телепорт в мир (введи номер от 1 до 950):", "950");
      if (!raw) return;
      const target = Math.max(1, Math.min(950, parseInt(raw, 10) || 1));
      const fns = ["loadWorld", "startWorld", "initWorld", "generateWorld", "selectWorld", "goToWorld", "loadLevel", "startLevel"];
      for (const fn of fns) {
        if (typeof window[fn] === "function") {
          window[fn](target - 1);
          try { window[fn](target); } catch (_) {}
          return;
        }
      }
      if (typeof window.currentWorld === "number") window.currentWorld = target - 1;
      if (typeof window.worldIndex === "number") window.worldIndex = target - 1;
      alert(`Выбран Мир ${target} из 950! Если карта не обновилась сразу, нажми перезапуск уровня или выбери мир в меню.`);
    }
  });
})();
