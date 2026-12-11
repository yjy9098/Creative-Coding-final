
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



// 4. Get HTML elements


// Find the input field, buttons, and containers in the HTML
const nameInput = document.querySelector("#nameInput");
const avatarBox = document.querySelector("#avatarChoices");
const playersBox = document.querySelector("#players");
const startButton = document.querySelector("#startButton");
const addButton = document.querySelector("#addButton");


// Display all avatars

function renderAvatarChoices() {
  // Clear the avatar area first
  avatarBox.innerHTML = "";

  // Loop through every avatar
  avatarChoices.forEach((avatar, index) => {

    // Create a button
    const button = document.createElement("button");

    // Set the button type
    button.type = "button";

    // Add a CSS class
    button.className = "avatar-button";

    // Highlight the currently selected avatar
    if (avatar === selectedAvatar) {
      button.classList.add("selected");
    }

    // Put the avatar image inside the button
    button.innerHTML = `
      <img
        src="/static/avatars/${avatar}"
        alt="Avatar ${index + 1}"
      >
    `;

    // Run this code when the avatar is clicked
    button.onclick = () => {

      // Save the selected avatar
      selectedAvatar = avatar;

      // Find all avatar buttons
      document
        .querySelectorAll(".avatar-button")
        .forEach((item) => {

          // Remove the selected style from other avatars
          item.classList.remove("selected");
        });

      // Highlight the clicked avatar
      button.classList.add("selected");
    };

    // Add the avatar button to the webpage
    avatarBox.appendChild(button);
  });
}



// Display added players


function renderPlayers() {
  // Clear the player area
  playersBox.innerHTML = "";

  // Loop through all players
  players.forEach((player, index) => {

    // Create one row for the player
    const row = document.createElement("div");

    // Add a CSS class
    row.className = "player-row";

    // Display the avatar, name, and remove button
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

    // Find this player's remove button
    row.querySelector(".remove").onclick = () => {

      // Remove the player from the players array
      players.splice(index, 1);

      // Refresh the player list
      renderPlayers();
    };

    // Add the player row to the webpage
    playersBox.appendChild(row);
  });

  // Update the number of players
  document.querySelector("#count").textContent =
    `${players.length} player${players.length === 1 ? "" : "s"}`;

  // The race requires at least two players
  startButton.disabled = players.length < 2;
}


//  Add a player


function addPlayer() {

  // Get the name and remove extra spaces
  const name = nameInput.value.trim();

  // Stop if the input is empty
  if (!name) {
    return;
  }

  // Check whether the name already exists
  // toLowerCase() makes the comparison case-insensitive
  const alreadyExists = players.some(
    (player) => player.name.toLowerCase() === name.toLowerCase()
  );

  // Show an alert if the name is already used
  if (alreadyExists) {
    alert("This name has already been used.");
    return;
  }

  // Add the new player to the players array
  players.push({
    name: name,

    // Save the selected avatar path
    image: `/static/avatars/${selectedAvatar}`
  });

  // Clear the input field
  nameInput.value = "";

  // Refresh the player list
  renderPlayers();
}


//Create the race tracks

function makeTracks() {

  // Find the track container
  const tracksBox = document.querySelector("#tracks");

  // Clear any previous tracks
  tracksBox.innerHTML = "";

  // Create one track for each player
  return players.map((player, index) => {

    // Create one lane
    const lane = document.createElement("div");

    // Add a CSS class
    lane.className = "lane";

    // Create the car image
    const car = `
      <img
        class="car"
        src="${player.image}"
        alt="${player.name}'s car"
      >
    `;

    // Create the player name and track
    lane.innerHTML = `
      <div class="lane-name">
        ${player.name}
      </div>

      <div class="track">
        ${car}
      </div>
    `;

    // Add the lane to the webpage
    tracksBox.appendChild(lane);

    // Return the data needed for the race
    return {
      name: player.name,
      image: player.image,

      // The current distance traveled by the car
      distance: 0,

      // Save the track element
      track: lane.querySelector(".track"),

      // Save the car image element
      car: lane.querySelector(".car")
    };
  });
}


//Start the race


async function startRace() {

  // Prevent the race from starting twice
  if (racing) {
    return;
  }

  // Mark the race as active
  racing = true;

  // Send the player names to the Python Flask backend
  const response = await fetch("/api/race", {
    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    // Send all player names to Python
    body: JSON.stringify({
      players: players.map((player) => player.name)
    })
  });

  // Receive the result from Python
  const result = await response.json();

  // Handle server errors
  if (!response.ok) {
    alert(result.error);
    racing = false;
    return;
  }

  // Hide the setup section
  document.querySelector("#setupCard").classList.add("hidden");

  // Hide any previous result
  document.querySelector("#resultCard").classList.add("hidden");

  // Show the race section
  document.querySelector("#raceCard").classList.remove("hidden");

  // Create all race tracks
  const racers = makeTracks();

  // Store cars that have reached the finish line
  const finished = [];

  // Run the animation every 150 milliseconds
  const timer = setInterval(() => {

    // Move each racer
    racers.forEach((racer) => {

      // Do not move a racer that has already finished
      if (finished.includes(racer)) {
        return;
      }

      // Generate a random speed from 1 to 20
      const speedChange = Math.floor(Math.random() * 20) + 1;

      // Increase the car's distance
      racer.distance += speedChange;

      // Calculate the finish position
      const finishPosition = racer.track.clientWidth - 100;

      // Move the car horizontally
      // Math.min() prevents the car from passing the finish line
      racer.car.style.left =
        `${Math.min(racer.distance, finishPosition)}px`;

      // Check whether the racer has finished
      if (racer.distance >= finishPosition) {
        finished.push(racer);
      }
    });

    // Check whether every racer has finished
    if (finished.length === racers.length) {
  clearInterval(timer);

  // Create the ranking based on the actual visual race order
  const visualRanking = finished.map((racer) => racer.name);

  // The last car to reach the finish line pays the bill
  const visualLoser = visualRanking[visualRanking.length - 1];

  // Create scores based on the visual finishing order
  const visualScores = {};

  visualRanking.forEach((name, index) => {
    visualScores[name] = visualRanking.length - index;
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



//Display the result


function showResult(result) {

  // Display the player who has to pay
  document.querySelector("#resultTitle").textContent =
    `${result.loser} pays the bill.`;

  // Create the ranking list
  document.querySelector("#ranking").innerHTML =
    result.ranking
      .map((name, index) => {

        // Create one ranking item
        return `
          <div class="rank">
            <span>${index + 1}. ${name}</span>
            <strong>${result.scores[name]}</strong>
          </div>
        `;
      })
      .join("");

  // Show the result section
  document.querySelector("#resultCard").classList.remove("hidden");

  // Scroll smoothly to the result
  document
    .querySelector("#resultCard")
    .scrollIntoView({ behavior: "smooth" });

  // Mark the race as finished
  racing = false;
}



//Reset the game


function resetGame() {

  // Mark the race as inactive
  racing = false;

  // Show the setup section
  document.querySelector("#setupCard").classList.remove("hidden");

  // Hide the race section
  document.querySelector("#raceCard").classList.add("hidden");

  // Hide the result section
  document.querySelector("#resultCard").classList.add("hidden");
}



//Button events


// Add a player when the Add Player button is clicked
addButton.onclick = addPlayer;

// Pressing Enter also adds a player
nameInput.onkeydown = (event) => {
  if (event.key === "Enter") {
    addPlayer();
  }
};

// Start the race
startButton.onclick = startRace;

// Start a new race
document.querySelector("#resetButton").onclick = resetGame;

// Play again
document.querySelector("#againButton").onclick = resetGame;


// Initialize the page


// Display the avatar choices when the page loads
renderAvatarChoices();

// Display the player list when the page loads
renderPlayers();
