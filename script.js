const API_URL = "https://pokeapi.co/api/v2/pokemon/";

const form = document.querySelector("#battle-form");
const firstInput = document.querySelector("#first");
const secondInput = document.querySelector("#second");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const clearAllButton = document.querySelector("#clear-all");
const log = document.querySelector("#log");

function showMessage(text) {
  message.textContent = text;
}

function clearMessage() {
  message.textContent = "";
}

function updateCount() {
  const battles = log.children.length;
  count.textContent = `${battles} ${battles === 1 ? "battle" : "battles"}`;
}

function totalStats(pokemon) {
  return pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
}

function typeList(pokemon) {
  return pokemon.types.map((entry) => entry.type.name).join(", ");
}

// Returns the Pokemon's data, or null if the server says it doesn't exist.
async function lookUp(name) {
  const response = await fetch(API_URL + encodeURIComponent(name));
  if (!response.ok) {
    return null;
  }
  return response.json();
}

function buildFighter(pokemon, isWinner) {
  const fighter = document.createElement("div");
  fighter.className = "fighter";

  const sprite = document.createElement("img");
  sprite.setAttribute("src", pokemon.sprites.front_default);
  sprite.setAttribute("alt", pokemon.name);

  const name = document.createElement("h3");
  name.textContent = pokemon.name;
  if (isWinner) {
    name.style.color = "green";
  }

  const types = document.createElement("p");
  types.textContent = `Types: ${typeList(pokemon)}`;

  const total = document.createElement("p");
  total.textContent = `Total stats: ${totalStats(pokemon)}`;

  fighter.append(sprite, name, types, total);
  return fighter;
}

function buildBattle(first, second) {
  const firstTotal = totalStats(first);
  const secondTotal = totalStats(second);

  const battle = document.createElement("article");
  battle.className = "battle";

  const result = document.createElement("h2");
  if (firstTotal === secondTotal) {
    result.textContent = "It's a tie!";
  } else if (firstTotal > secondTotal) {
    result.textContent = `${first.name} wins!`;
  } else {
    result.textContent = `${second.name} wins!`;
  }

  const fighters = document.createElement("div");
  fighters.className = "fighters";
  fighters.append(
    buildFighter(first, firstTotal > secondTotal),
    buildFighter(second, secondTotal > firstTotal)
  );

  const removeButton = document.createElement("button");
  removeButton.setAttribute("type", "button");
  removeButton.className = "remove-button";
  removeButton.textContent = "Remove";

  battle.append(result, fighters, removeButton);
  return battle;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const firstName = firstInput.value.trim().toLowerCase();
  const secondName = secondInput.value.trim().toLowerCase();

  if (firstName === "" || secondName === "") {
    showMessage("Please enter two Pokemon names.");
    return;
  }

  if (firstName === secondName) {
    showMessage("Please enter two different Pokemon.");
    return;
  }

  firstInput.value = "";
  secondInput.value = "";

  try {
    const [first, second] = await Promise.all([lookUp(firstName), lookUp(secondName)]);

    const missing = [];
    if (first === null) missing.push(firstName);
    if (second === null) missing.push(secondName);

    if (missing.length > 0) {
      showMessage(`Couldn't find ${missing.join(" and ")}. Check the spelling and try again.`);
      return;
    }

    log.append(buildBattle(first, second));
    clearMessage();
    updateCount();
  } catch (error) {
    console.error(error);
    showMessage("PokeAPI couldn't be reached. Check your connection and try again.");
  }
});

log.addEventListener("click", (event) => {
  if (event.target.classList.contains("remove-button")) {
    event.target.parentElement.remove();
    updateCount();
  }
});

clearAllButton.addEventListener("click", () => {
  log.replaceChildren();
  clearMessage();
  updateCount();
});
