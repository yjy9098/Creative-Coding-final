const colors = [
  "#ec654e",
  "#4c9a8a",
  "#e7a83e",
  "#6d68b5",
  "#d66c9b",
  "#4c86b8"
];

const avatarChoices = [];

for (let i = 1; i <= 23; i++) {
  avatarChoices.push(`emoji_${i}.png`);
}

const players = [];

let selectedAvatar = "emoji_1.png";
let racing = false;

const nameInput = document.querySelector("#nameInput");
const avatarBox = document.querySelector("#avatarChoices");
const playersBox = document.querySelector("#players");
const startButton = document.querySelector("#startButton");
const addButton = document.querySelector("#addButton");


// Display all 23 avatar choices
function renderAvatarChoices() {
  avatarBox.innerHTML = "";

  avatarChoices.forEach((avatar, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "avatar-button";

    if (avatar === selectedAvatar) {
      button.classList.add("selected");
    }

    button.innerHTML = `
      <img
        src="/static/avatars/${avatar}"
        alt="Avatar ${index + 1}"
      >
    `;

    button.onclick = () => {
      selectedAvatar = avatar;

      document
        .querySelectorAll(".avatar-button")
        .forEach((item) => {
          item.classList.remove("selected");
        });

      button.classList.add("selected");
    };

    avatarBox.appendChild(button);
  });
}


// Display players that have already been added
function renderPlayers() {
  playersBox.innerHTML = "";

  players.forEach((player, index) => {
    const row = document.createElement("div");

    row.className = "player-row";

    row.innerHTML = `
      <img
        src="${player.image}"
        class="player-avatar"
        alt="${player.name}'s avatar"
      >

      <strong>${player.name}</strong>

      <button
        class="remove"
        type="button"
      >
        Remove
      </button>
    `;

    row.querySelector(".remove").onclick = () => {
      players.splice(index, 1);
      renderPlayers();
    };

    playersBox.appendChild(row);
  });

  document.querySelector("#count").textContent =
    `${players.length} player${players.length === 1 ? "" : "s"}`;

  startButton.disabled = players.length < 2;
}


// Add one new player
function addPlayer() {
  const name = nameInput.value.trim();

  if (!name) {
    return;
  }

  const alreadyExists = players.some(
    (player) => player.name.toLowerCase() === name.toLowerCase()
  );

  if (alreadyExists) {
    alert("This name has already been used.");
    return;
  }

  players.push({
    name: name,
    image: `/static/avatars/${selectedAvatar}`
  });

  nameInput.value = "";

  renderPlayers();
}


// Create race tracks
function makeTracks() {
  const tracksBox = document.querySelector("#tracks");

  tracksBox.innerHTML = "";

  return players.map((player, index) => {
    const lane = document.createElement("div");

    lane.className = "lane";

    const car = `
      <img
        class="car"
        src="${player.image}"
        alt="${player.name}'s car"
      >
    `;

    lane.innerHTML = `
      <div class="lane-name">
        ${player.name}
      </div>

      <div class="track">
        ${car}
      </div>
    `;

    tracksBox.appendChild(lane);

    return {
      name: player.name,
      image: player.image,
      distance: 0,
      track: lane.querySelector(".track"),
      car: lane.querySelector(".car")
    };
  });
}


// Start the race
async function startRace() {
  if (racing) {
    return;
  }

  racing = true;

  const response = await fetch("/api/race", {
    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      players: players.map((player) => player.name)
    })
  });

  const result = await response.json();

  if (!response.ok) {
    alert(result.error);
    racing = false;
    return;
  }

  document.querySelector("#setupCard").classList.add("hidden");
  document.querySelector("#resultCard").classList.add("hidden");
  document.querySelector("#raceCard").classList.remove("hidden");

  const racers = makeTracks();
  const finished = [];

  const timer = setInterval(() => {
    racers.forEach((racer) => {
      if (finished.includes(racer)) {
        return;
      }

      // The speed changes randomly every round
      const speedChange = Math.floor(Math.random() * 20) + 1;

      racer.distance += speedChange;

      const finishPosition = racer.track.clientWidth - 100;

      racer.car.style.left =
        `${Math.min(racer.distance, finishPosition)}px`;

      if (racer.distance >= finishPosition) {
        finished.push(racer);
      }
    });

    if (finished.length === racers.length) {
      clearInterval(timer);
      showResult(result);
    }
  }, 150);
}


// Display final result
function showResult(result) {
  document.querySelector("#resultTitle").textContent =
    `${result.loser} pays the bill.`;

  document.querySelector("#ranking").innerHTML =
    result.ranking
      .map((name, index) => {
        return `
          <div class="rank">
            <span>${index + 1}. ${name}</span>
            <strong>${result.scores[name]}</strong>
          </div>
        `;
      })
      .join("");

  document.querySelector("#resultCard").classList.remove("hidden");

  document
    .querySelector("#resultCard")
    .scrollIntoView({ behavior: "smooth" });

  racing = false;
}


// Reset the game
function resetGame() {
  racing = false;

  document.querySelector("#setupCard").classList.remove("hidden");
  document.querySelector("#raceCard").classList.add("hidden");
  document.querySelector("#resultCard").classList.add("hidden");
}


// Button events
addButton.onclick = addPlayer;

nameInput.onkeydown = (event) => {
  if (event.key === "Enter") {
    addPlayer();
  }
};

startButton.onclick = startRace;

document.querySelector("#resetButton").onclick = resetGame;

document.querySelector("#againButton").onclick = resetGame;


// Start displaying avatars
renderAvatarChoices();
renderPlayers();
