// Store all avatar filenames
const avatarChoices = [];

for (let i = 1; i <= 23; i++) {
  avatarChoices.push(`emoji_${i}.png`);
}


// Store all players
const players = [];

let selectedAvatar = "emoji_1.png";
let racing = false;


// Get HTML elements
const nameInput = document.querySelector("#nameInput");
const avatarBox = document.querySelector("#avatarChoices");
const playersBox = document.querySelector("#players");
const startButton = document.querySelector("#startButton");
const addButton = document.querySelector("#addButton");


// Display all avatars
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


// Display added players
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


// Add a player
function addPlayer() {
  const name = nameInput.value.trim();

  if (!name) {
    return;
  }

  const alreadyExists = players.some(
    (player) =>
      player.name.toLowerCase() === name.toLowerCase()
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

  return players.map((player) => {
    const lane = document.createElement("div");

    lane.className = "lane";

    lane.innerHTML = `
      <div class="lane-name">
        ${player.name}
      </div>

      <div class="track">
        <img
          class="car"
          src="${player.image}"
          alt="${player.name}'s car"
        >
      </div>
    `;

    tracksBox.appendChild(lane);

    return {
      name: player.name,
      image: player.image,

      // The current distance of the car
      distance: 0,

      // Every car starts with a different speed
      speed: Math.floor(Math.random() * 8) + 5,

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

  // Get the punishment entered by the players
  const punishment =
    punishmentInput.value.trim();

  // Do not start without a punishment
  if (!punishment) {
    alert("Please enter a punishment for the loser.");
    return;
  }

  racing = true;

  let response;

  try {
    response = await fetch("/api/race", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        players: players.map((player) => player.name)
      })
    });
  } catch (error) {
    alert("Could not connect to the server.");
    racing = false;
    return;
  }

  const backendResult = await response.json();

  if (!response.ok) {
    alert(backendResult.error || "Something went wrong.");
    racing = false;
    return;
  }

  document
    .querySelector("#setupCard")
    .classList.add("hidden");

  document
    .querySelector("#resultCard")
    .classList.add("hidden");

  document
    .querySelector("#raceCard")
    .classList.remove("hidden");

  const racers = makeTracks();
  const finished = [];

  // Run the race every 150 milliseconds
  const timer = setInterval(() => {
    racers.forEach((racer) => {
      if (finished.includes(racer)) {
        return;
      }


      // Gradually change the current speed
      const acceleration =
        Math.floor(Math.random() * 9) - 4;

      racer.speed += acceleration;


      // Generate a random event number
      const eventNumber =
        Math.floor(Math.random() * 100) + 1;


      // Sudden acceleration
      if (eventNumber <= 10) {
        racer.speed +=
          Math.floor(Math.random() * 18) + 12;
      }


      // Sudden slowdown
      else if (eventNumber >= 85) {
        racer.speed =
          Math.floor(Math.random() * 3) + 1;
      }


      // Leading cars have a higher chance of slowing down
      if (racer.distance >= 60) {
        const leadingCarEvent =
          Math.floor(Math.random() * 100) + 1;

        if (leadingCarEvent <= 35) {
          racer.speed =
            Math.floor(Math.random() * 4) + 1;
        }
      }


      // Keep the speed between 1 and 35
      racer.speed =
        Math.max(1, Math.min(racer.speed, 35));


      // Add the current speed to the distance
      racer.distance += racer.speed;


      // Calculate the exact finish position
      const finishPosition =
        racer.track.clientWidth -
        racer.car.offsetWidth -
        8;


      // Move the car
      racer.car.style.left =
        `${Math.min(racer.distance, finishPosition)}px`;


      // Check whether the car reaches the finish line
      if (racer.distance >= finishPosition) {
        racer.distance = finishPosition;
        racer.car.style.left = `${finishPosition}px`;
        finished.push(racer);
      }
    });


    // Wait until every car has finished
    if (finished.length === racers.length) {
      clearInterval(timer);


      // Use the actual visual finishing order
      const visualRanking = finished.map(
        (racer) => racer.name
      );


      // The last car to finish pays the bill
      const visualLoser =
        visualRanking[visualRanking.length - 1];


      // Give higher scores to earlier finishers
      const visualScores = {};

      visualRanking.forEach((name, index) => {
        visualScores[name] =
          visualRanking.length - index;
      });


      const visualResult = {
        loser: visualLoser,
        ranking: visualRanking,
        scores: visualScores,
        punishment: punishment
      };


      showResult(visualResult);
    }
  }, 150);
}


// Display the final result
function showResult(result) {
  document.querySelector("#resultTitle").textContent =
    `${result.loser} has to ${result.punishment}.`;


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


  document
    .querySelector("#resultCard")
    .classList.remove("hidden");


  document
    .querySelector("#resultCard")
    .scrollIntoView({
      behavior: "smooth"
    });


  racing = false;
}


// Reset the game
function resetGame() {
  racing = false;

  document
    .querySelector("#setupCard")
    .classList.remove("hidden");

  document
    .querySelector("#raceCard")
    .classList.add("hidden");

  document
    .querySelector("#resultCard")
    .classList.add("hidden");
}


// Button events
addButton.onclick = addPlayer;

nameInput.onkeydown = (event) => {
  if (event.key === "Enter") {
    addPlayer();
  }
};

startButton.onclick = startRace;

document
  .querySelector("#resetButton")
  .onclick = resetGame;

document
  .querySelector("#againButton")
  .onclick = resetGame;


// Initialize the page
renderAvatarChoices();
renderPlayers();
