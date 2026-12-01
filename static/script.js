const colors = ['#ec654e', '#4c9a8a', '#e7a83e', '#6d68b5', '#d66c9b', '#4c86b8'];
const players = [];
let racing = false;

const nameInput = document.querySelector('#nameInput');
const playersBox = document.querySelector('#players');
const startButton = document.querySelector('#startButton');

function renderPlayers() {
  playersBox.innerHTML = '';
  players.forEach((player, index) => {
    const row = document.createElement('div');
    row.className = 'player-row';
    row.innerHTML = `<strong>${player.name}</strong><input type="file" accept="image/*"><button class="remove" type="button">Remove</button>`;
    row.querySelector('input').onchange = (event) => {
      const file = event.target.files[0];
      if (file) player.image = URL.createObjectURL(file);
    };
    row.querySelector('.remove').onclick = () => { players.splice(index, 1); renderPlayers(); };
    playersBox.appendChild(row);
  });
  document.querySelector('#count').textContent = `${players.length} player${players.length === 1 ? '' : 's'}`;
  startButton.disabled = players.length < 2;
}

function addPlayer() {
  const name = nameInput.value.trim();
  if (!name || players.some((player) => player.name.toLowerCase() === name.toLowerCase())) return;
  players.push({ name, image: null });
  nameInput.value = '';
  renderPlayers();
}

function makeTracks() {
  const box = document.querySelector('#tracks');
  box.innerHTML = '';
  return players.map((player, index) => {
    const lane = document.createElement('div');
    lane.className = 'lane';
    const car = player.image ? `<img class="car" src="${player.image}" alt="${player.name}'s car">` : `<div class="fallback-car" style="--car:${colors[index % colors.length]}"></div>`;
    lane.innerHTML = `<div class="lane-name">${player.name}</div><div class="track">${car}</div>`;
    box.appendChild(lane);
    return { ...player, distance: 0, track: lane.querySelector('.track'), car: lane.querySelector('.car, .fallback-car') };
  });
}

async function startRace() {
  if (racing) return;
  racing = true;
  const response = await fetch('/api/race', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ players: players.map((player) => player.name) }) });
  const result = await response.json();
  if (!response.ok) { alert(result.error); racing = false; return; }

  document.querySelector('#setupCard').classList.add('hidden');
  document.querySelector('#resultCard').classList.add('hidden');
  document.querySelector('#raceCard').classList.remove('hidden');
  const racers = makeTracks();
  const finished = [];
  const timer = setInterval(() => {
    racers.forEach((racer) => {
      if (finished.includes(racer)) return;
      racer.distance += Math.floor(Math.random() * 8) + 1;
      const finish = racer.track.clientWidth - 112;
      racer.car.style.left = `${Math.min(racer.distance, finish)}px`;
      if (racer.distance >= finish) finished.push(racer);
    });
    if (finished.length === racers.length) { clearInterval(timer); showResult(result); }
  }, 130);
}

function showResult(result) {
  document.querySelector('#resultTitle').textContent = `${result.loser} pays the bill.`;
  document.querySelector('#ranking').innerHTML = result.ranking.map((name, index) => `<div class="rank"><span>${index + 1}. ${name}</span><strong>${result.scores[name]}</strong></div>`).join('');
  document.querySelector('#resultCard').classList.remove('hidden');
  document.querySelector('#resultCard').scrollIntoView({ behavior: 'smooth' });
  racing = false;
}

function resetGame() {
  racing = false;
  document.querySelector('#setupCard').classList.remove('hidden');
  document.querySelector('#raceCard').classList.add('hidden');
  document.querySelector('#resultCard').classList.add('hidden');
}

document.querySelector('#addButton').onclick = addPlayer;
nameInput.onkeydown = (event) => { if (event.key === 'Enter') addPlayer(); };
startButton.onclick = startRace;
document.querySelector('#resetButton').onclick = resetGame;
document.querySelector('#againButton').onclick = resetGame;
renderPlayers();
