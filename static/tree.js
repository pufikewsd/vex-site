const tree = document.querySelector("#tree");
const board = tree.querySelector(".tree-board");
const tools = tree.querySelector(".tree-controls");
const storageNote = tree.querySelector(".tree-storage");
const statusLine = tree.querySelector('[role="status"]');
const prefix = "vex.tree.v1.";
const choices = new Map(Array.from(tools.querySelectorAll('[name="tree-toy"]'), input =>
  [input.value, input.labels[0].textContent.trim()]));
const branches = [
  [50, 23, "Верхняя ветка", "star"],
  [40, 40, "Верхний ярус слева", "empty"],
  [60, 40, "Верхний ярус справа", "empty"],
  [30, 55, "Средний ярус слева", "empty"],
  [50, 56, "Средний ярус по центру", "drop"],
  [70, 55, "Средний ярус справа", "empty"],
  [20, 73, "Нижний ярус слева", "bell"],
  [40, 74, "Нижний ярус ближе к центру слева", "empty"],
  [60, 74, "Нижний ярус ближе к центру справа", "empty"],
  [80, 73, "Нижний ярус справа", "empty"],
];

function showSessionNote() {
  storageNote.textContent = "Украшения сохранятся до закрытия страницы.";
}

function renderToy(button, toy, branchName) {
  button.replaceChildren();
  const label = toy === "empty" ? "свободно" : choices.get(toy);
  button.setAttribute("aria-label", branchName + ", " + label);
  if (toy === "empty") return;
  if (toy === "drop") {
    const image = document.createElement("img");
    image.src = board.dataset.drop;
    image.alt = "";
    button.append(image);
  } else {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 40 48");
    const use = document.createElementNS(svg.namespaceURI, "use");
    use.setAttribute("href", board.dataset.toys + "#" + toy);
    svg.append(use);
    button.append(svg);
  }
}

for (const [index, [x, y, name, initial]] of branches.entries()) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "branch-slot";
  button.style.left = x + "%";
  button.style.top = y + "%";
  const key = prefix + index;
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {
    showSessionNote();
  }
  renderToy(button, choices.has(saved) ? saved : initial, name);
  button.addEventListener("click", () => {
    const toy = tools.querySelector('[name="tree-toy"]:checked').value;
    renderToy(button, toy, name);
    try {
      localStorage.setItem(key, toy);
    } catch {
      showSessionNote();
    }
    statusLine.textContent = button.getAttribute("aria-label");
  });
  board.append(button);
}

const trims = Array.from(tools.querySelectorAll(".tree-trim input"));
function showTrim(input, saved) {
  input.checked = saved === null ? input.defaultChecked : saved === "on";
  board.classList.toggle("has-" + input.value, input.checked);
}

for (const input of trims) {
  const key = prefix + input.value;
  let saved = null;
  try {
    saved = localStorage.getItem(key);
  } catch {
    showSessionNote();
  }
  showTrim(input, saved);
  input.addEventListener("change", () => {
    const value = input.checked ? "on" : "off";
    showTrim(input, value);
    try {
      localStorage.setItem(key, value);
    } catch {
      showSessionNote();
    }
  });
}

window.addEventListener("storage", event => {
  for (const input of trims) {
    if (event.key === null || event.key === prefix + input.value) {
      showTrim(input, event.newValue);
    }
  }
  for (const [index, [, , name, initial]] of branches.entries()) {
    if (event.key === null || event.key === prefix + index) {
      renderToy(board.children[index], choices.has(event.newValue) ? event.newValue : initial, name);
    }
  }
});
tools.hidden = false;
