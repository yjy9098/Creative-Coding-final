
// Store all avatar filenames
const avatarChoices = [];

// Generate emoji_1.png through emoji_23.png
for (let i = 1; i <= 23; i++) {
  avatarChoices.push(`emoji_${i}.png`);
}


// Game state variables

// Store all players who have been added
const players = [];

// Select the first avatar by default
let selectedAvatar = "emoji_1.png";

// Check whether the race is currently running
let racing = false;


// Get HTML elements

const nameInput = document.querySelector("#nameInput");
const avatarBox = document.querySelector("#avatarChoices");
const playersBox = document.querySelector("#players");
const startButton = document.querySelector("#startButton");
const addButton = document.querySelector("#addButton");


// Display all avatars

function renderAvatarChoices() {
  // Clear the avatar area
  avatarBox.innerHTML = "";

  // Loop through every avatar
  avatarChoices.forEach((avatar, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "avatar-button";

    // Highlight the selected avatar
    if (avatar === selectedAvatar) {
      button.classList.add("selected");
    }

    // Add the image to the button
    button.innerHTML = `
      <img
        src="/static/avatars/${avatar}"
        alt="Avatar ${index + 1}"
      >
    `;

    // Select an avatar when the button is clicked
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

  // Display every player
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

    // Remove a player
    row.querySelector(".remove").onclick = () => {
      players.splice(index, 1);
      renderPlayers();
    };

    playersBox.appendChild(row);
  });

  // Update the player count
  document.querySelector("#count").textContent =
    `${players.length} player${players.length === 1 ? "" : "s"}`;

  // At least two players are required
  startButton.disabled = players.length < 2;
}


// Add a player

function addPlayer() {
  // Get the name and remove extra spaces
  const name = nameInput.value.trim();

  // Do nothing if the input is empty
  if (!name) {
    return;
  }

  // Check for duplicate names
  const alreadyExists = players.some(
    (player) =>
      player.name.toLowerCase() === name.toLowerCase()
  );

  if (alreadyExists) {
    alert("This name has already been used.");
    return;
  }

  // Add the player
  players.push({
    name: name,
    image: `/static/avatars/${selectedAvatar}`
  });

  // Clear the input field
  nameInput.value = "";

  // Refresh the player list
  renderPlayers();
}


// Create the race tracks

function makeTracks() {
  const tracksBox = document.querySelector("#tracks");

  // Clear previous tracks
  tracksBox.innerHTML = "";

  // Create one track for every player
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

    // Return the information needed for the race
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
  // Prevent the race from starting twice
  if (racing) {
    return;
  }

  racing = true;

  // Send player names to the Flask backend
  const response = await fetch("/api/race", {
    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      players: players.map((player) => player.name)
    })
  });

  // Receive the backend response
  const backendResult = await response.json();

  // Handle errors
  if (!response.ok) {
    alert(backendResult.error);
    racing = false;
    return;
  }

  // Hide the setup area
  document
    .querySelector("#setupCard")
    .classList.add("hidden");

  // Hide previous results
  document
    .querySelector("#resultCard")
    .classList.add("hidden");

  // Show the race area
  document
    .querySelector("#raceCard")
    .classList.remove("hidden");

  // Create the tracks
  const racers = makeTracks();

  // Store racers that have reached the finish line
  const finished = [];

  // Move the cars every 150 milliseconds
  const timer = setInterval(() => {
    racers.forEach((racer) => {
      // Do not move cars that already finished
      if (finished.includes(racer)) {
        return;
      }

      // Generate a normal speed between 1 and 12
      let speedChange =
        Math.floor(Math.random() * 12) + 1;

      // Generate a random number for special events
      const luckyNumber =
        Math.floor(Math.random() * 100) + 1;

      // Sudden boost
      if (luckyNumber <= 12) {
        speedChange =
          Math.floor(Math.random() * 16) + 20;
      }

      // Sudden slowdown
      else if (luckyNumber >= 88) {
        speedChange =
          Math.floor(Math.random() * 3) + 1;
      }

      // A leading car may suddenly slow down
      if (racer.distance >= 60) {
        const slowDownNumber =
          Math.floor(Math.random() * 100) + 1;

        if (slowDownNumber <= 25) {
          speedChange =
            Math.floor(Math.random() * 2) + 1;
        }
      }

      // Move the car
      racer.distance += speedChange;

      /*
        Calculate the exact finish position.

        track.clientWidth:
        The total width of the track.

        racer.car.offsetWidth:
        The actual width of the car image.

        8:
        The width of the yellow finish line.
      */
      const finishPosition =
        racer.track.clientWidth -
        racer.car.offsetWidth -
        8;

      // Move the car toward the finish line
      racer.car.style.left =
        `${Math.min(racer.distance, finishPosition)}px`;

      // Check whether the car has reached the finish line
      if (racer.distance >= finishPosition) {
        racer.distance = finishPosition;
        racer.car.style.left = `${finishPosition}px`;
        finished.push(racer);
      }
    });

    // Check whether every car has finished
    if (finished.length === racers.length) {
      clearInterval(timer);

      // Use the actual visual finishing order
      const visualRanking = finished.map(
        (racer) => racer.name
      );

      // The last car to finish pays the bill
      const visualLoser =
        visualRanking[visualRanking.length - 1];

      // Create scores based on finishing order
      const visualScores = {};

      visualRanking.forEach((name, index) => {
        visualScores[name] =
          visualRanking.length - index;
      });

      const visualResult = {
        loser: visualLoser,
        ranking: visualRanking,
        scores: visualScores
      };

      showResult(visualResult);
    }
  }, 150);
}


// Display the final result

function showResult(result) {
  // Display the person who pays
  document.querySelector("#resultTitle").textContent =
    `${result.loser} pays the bill.`;

  // Display the ranking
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

  // Show the result card
  document
    .querySelector("#resultCard")
    .classList.remove("hidden");

  // Scroll to the result
  document
    .querySelector("#resultCard")
    .scrollIntoView({
      behavior: "smooth"
    });

  // Mark the race as finished
  racing = false;
}


// Reset the game

function resetGame() {
  racing = false;

  // Show the setup area
  document
    .querySelector("#setupCard")
    .classList.remove("hidden");

  // Hide the race area
  document
    .querySelector("#raceCard")
    .classList.add("hidden");

  // Hide the result area
  document
    .querySelector("#resultCard")
    .classList.add("hidden");
}


// Button events

// Add a player
addButton.onclick = addPlayer;

// Press Enter to add a player
nameInput.onkeydown = (event) => {
  if (event.key === "Enter") {
    addPlayer();
  }
};

// Start the race
startButton.onclick = startRace;

// Start a new race
document
  .querySelector("#resetButton")
  .onclick = resetGame;

// Play again
document
  .querySelector("#againButton")
  .onclick = resetGame;


// Initialize the page

renderAvatarChoices();
renderPlayers();
