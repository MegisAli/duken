console.log("script.js подключен");

// ===== Данные: 12 товаров витрины — готовы =====
// цена — в тенге
const PRODUCTS = [
  { id: 1, name: "Тетрадь", category: "Канцелярия", price: 450 },
  { id: 2, name: "Сок", category: "Напитки", price: 690 },
  { id: 3, name: "Шоколад", category: "Сладости", price: 820 },
  { id: 4, name: "Ручка", category: "Канцелярия", price: 250 },
  { id: 5, name: "Вода", category: "Напитки", price: 300 },
  { id: 6, name: "Печенье", category: "Сладости", price: 540 },
  { id: 7, name: "Пенал", category: "Канцелярия", price: 1900 },
  { id: 8, name: "Чай", category: "Напитки", price: 1250 },
  { id: 9, name: "Зефир", category: "Сладости", price: 760 },
  { id: 10, name: "Маркер", category: "Канцелярия", price: 380 },
  { id: 11, name: "Кофе", category: "Напитки", price: 2400 },
  { id: 12, name: "Халва", category: "Сладости", price: 990 },
];

// ===== Случайные товары для замеров — готово =====
// одно и то же число seed — одни и те же «случайные» данные
function makeRandom(seed) {
  let x = seed;
  return () => {
    x = (x * 16807) % 2147483647;
    return x / 2147483647;
  };
}

function makeProducts(count, seed) {
  const random = makeRandom(seed);
  const list = [];
  for (let i = 1; i <= count; i++) {
    const price = 1400 + Math.floor(random() * 600);
    const name = `Товар ${i}`;
    list.push({ id: i, name: name, category: "Разное", price: price });
  }
  return list;
}

// ===== Состояние: порядок на витрине =====
const state = { list: [...PRODUCTS] };

// ===== Элементы =====
const statsEl = document.querySelector("#stats");
const methods = document.querySelector("#methods");
const resultEl = document.querySelector("#result");
const rowsEl = document.querySelector("#rows");
const logBody = document.querySelector("#log");
const toast = document.querySelector("#toast");
const bench = document.querySelector("#bench");
const benchOut = document.querySelector("#bench-out");
const compare = document.querySelector("#compare");
const compareOut = document.querySelector("#compare-out");

// ===== Способы сортировки: заполним по шагам =====
const METHOD_NAMES = {
  bubble: "Пузырьком",
  selection: "Выбором",
  insertion: "Вставками",
  builtin: "Встроенный sort",
};
const SORTERS = {};
const ORDER = ["bubble", "selection", "insertion", "builtin"];

// ===== Сортировка пузырьком =====
function bubbleSort(input) {
  const list = [...input];

  let comparisons = 0;
  let swaps = 0;
  for (let i = 0; i < list.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < list.length - 1 - i; j++) {
      comparisons++;

      if (list[j].price > list[j + 1].price) {
        swap(list, j, j + 1);
        swaps++;
        swapped = true;
      }
    }
    if (!swapped) {
      break;
    }
  }
  return {
    list: list,
    comparisons: comparisons,
    swaps: swaps,
  };
}

// Подключаем сортировку
SORTERS.bubble = bubbleSort;
function selectionSort(input) {
  const list = [...input];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 0; i < list.length - 1; i++) {
    let min = i;

    for (let j = i + 1; j < list.length; j++) {
      comparisons++;

      if (list[j].price < list[min].price) {
        min = j;
      }
    }
    if (min !== i) {
      swap(list, i, min);
      swaps++;
    }
  }
  return {
    list: list,
    comparisons: comparisons,
    swaps: swaps,
  };
}

SORTERS.selection = selectionSort;
function insertionSort(input) {
  const list = [...input];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 1; i < list.length; i++) {
    const current = list[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons++;

      if (list[j].price > current.price) {
        list[j + 1] = list[j];
        swaps++;
        j--;
      } else {
        break;
      }
    }
    list[j + 1] = current;
  }
  return {
    list: list,
    comparisons: comparisons,
    swaps: swaps,
  };
}

SORTERS.insertion = insertionSort;
function builtinSort(input) {
  const list = [...input];
  let comparisons = 0;
  list.sort((a, b) => {
    comparisons++;
    return a.price - b.price;
  });
  return {
    list: list,
    comparisons: comparisons,
    swaps: null,
  };
}

SORTERS.builtin = builtinSort;
function sortByCategory(input) {
  const list = [...input];
  let comparisons = 0;

  list.sort((a, b) => {
    comparisons++;
    const categoryCompare = a.category.localeCompare(b.category);

    if (categoryCompare !== 0) {
      return categoryCompare;
    }

    return a.price - b.price;
  });
  return {
    list: list,
    comparisons: comparisons,
    swaps: null,
  };
}

SORTERS.category = sortByCategory;

function dataKinds() {
  const random = makeProducts(200, 3);

  const ordered = [...random].sort((a, b) => a.price - b.price);

  const reversed = [...ordered].reverse();

  return [
    { name: "случайные", list: random },
    { name: "по порядку", list: ordered },
    { name: "наоборот", list: reversed },
  ];
}

// ===== Вывод: витрина, строка замера, сообщение — готово =====
function formatPrice(price) {
  return `${price} ₸`;
}

function makeRow(cells) {
  const tr = document.createElement("tr");
  cells.forEach((text) => {
    const td = document.createElement("td");
    td.textContent = text;
    tr.append(td);
  });
  return tr;
}

function render() {
  rowsEl.innerHTML = "";
  state.list.forEach((r, i) => {
    const cells = [i + 1, r.name, r.category, formatPrice(r.price)];
    rowsEl.append(makeRow(cells));
  });
}

// ===== Обмен двух товаров =====
function swap(list, i, j) {
  const temp = list[i];
  list[i] = list[j];
  list[j] = temp;
}

// ===== Наоборот =====
document.querySelector("#reverse").addEventListener("click", () => {
  const list = [...state.list];
  let swaps = 0;

  for (let i = 0; i < list.length / 2; i++) {
    swap(list, i, list.length - 1 - i);
    swaps++;
  }

  state.list = list;

  resultEl.textContent = `Наоборот: перестановок ${swaps}`;

  console.log(`Наоборот, перестановок: ${swaps}`);

  render();
});

function showResult(method, label, res) {
  const swaps = res.swaps === null ? "—" : res.swaps;
  resultEl.textContent =
    `${METHOD_NAMES[method]}: сравнений ` + `${res.comparisons} · перестановок ${swaps}`;
  logBody.append(makeRow([METHOD_NAMES[method], label, res.comparisons, swaps]));
  console.log(
    `${METHOD_NAMES[method]} (${label}):`,
    `сравнений ${res.comparisons}, перестановок ${swaps}`,
  );
}

let toastTimer = 0;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("is-visible");
  console.log("Сообщение:", text);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2500);
}

// ===== Кнопки способов: способ — в data-sort =====
methods.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-sort]");
  if (btn === null) {
    return;
  }
  const method = btn.dataset.sort;
  const sorter = SORTERS[method];
  if (sorter === undefined) {
    showToast(`«${METHOD_NAMES[method]}» пока не написан`);
    return;
  }
  const res = sorter(state.list);
  state.list = res.list;
  showResult(method, `${res.list.length} товаров`, res);
  render();
});

// ===== Сбросить: исходный порядок =====
document.querySelector("#reset").addEventListener("click", () => {
  state.list = [...PRODUCTS];
  resultEl.textContent = "Исходный порядок";
  render();
});

bench.addEventListener("click", () => {
  console.log("нажали «1000 случайных»");

  const big = makeProducts(1000, 7);
  const parts = [];

  ORDER.forEach((method) => {
    const res = SORTERS[method](big);

    showResult(method, "1000 случайных", res);
    parts.push(resultEl.textContent);
  });

  benchOut.textContent = parts.join("\n");
});

compare.addEventListener("click", () => {
  console.log("нажали «Сравнить все»");

  const kinds = dataKinds();
  const methodsToCompare = ["insertion", "selection", "bubble"];
  const parts = [];

  kinds.forEach((kind) => {
    let best = null;

    methodsToCompare.forEach((method) => {
      const res = SORTERS[method](kind.list);

      showResult(method, kind.name, res);

      const work = res.comparisons + res.swaps;

      if (best === null || work < best.work) {
        best = {
          method: method,
          work: work,
        };
      }
    });

    parts.push(`${kind.name} — ${METHOD_NAMES[best.method]}`);
  });

  compareOut.textContent = `Меньше работы: ${parts.join(", ")}`;
});

// ===== Запуск =====
statsEl.textContent = `Товаров: ${PRODUCTS.length}`;
render();
