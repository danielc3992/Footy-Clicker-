let money = 0;
let clickPower = 1;
let currentMode = 'freeplay';
let timeLeft = 120;
let seasonClicks = 0;
let timerInterval = null;
let seasonActive = false;

// Roster of players you can recruit
const players = [
  { id: 1, name: "Rookie Forward", rating: 65, cost: 25, bonus: 2, owned: 0 },
  { id: 2, name: "Midfield Engine", rating: 78, cost: 150, bonus: 10, owned: 0 },
  { id: 3, name: "All-Australian Ruck", rating: 88, cost: 600, bonus: 35, owned: 0 },
  { id: 4, name: "Brownlow Medallist", rating: 96, cost: 2500, bonus: 120, owned: 0 }
];

function kickSherrin() {
  if (currentMode === 'season' && !seasonActive) {
    startSeasonTimer();
  }

  if (currentMode === 'season' && timeLeft <= 0) {
    return; // Stop clicking when time runs out
  }

  money += clickPower;

  if (currentMode === 'season') {
    seasonClicks++;
    document.getElementById('season-clicks').innerText = seasonClicks;
  }

  updateUI();
}

function setMode(mode) {
  currentMode = mode;
  clearInterval(timerInterval);
  seasonActive = false;

  document.getElementById('btn-freeplay').classList.toggle('active', mode === 'freeplay');
  document.getElementById('btn-season').classList.toggle('active', mode === 'season');

  const banner = document.getElementById('season-banner');
  const feedback = document.getElementById('feedback-text');

  if (mode === 'season') {
    timeLeft = 120;
    seasonClicks = 0;
    banner.classList.remove('hidden');
    document.getElementById('timer').innerText = timeLeft;
    document.getElementById('season-clicks').innerText = seasonClicks;
    feedback.innerText = "Click the Sherrin to start the 2-minute Season!";
  } else {
    banner.classList.add('hidden');
    feedback.innerText = "Free Play: Tap the Sherrin to earn club funds!";
  }
}

function startSeasonTimer() {
  seasonActive = true;
  document.getElementById('feedback-text').innerText = "GO! Click as fast as you can!";
  
  timerInterval = setInterval(() => {
    timeLeft--;
    document.getElementById('timer').innerText = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      seasonActive = false;
      const bonusPrize = seasonClicks * 2; // End of season reward
      money += bonusPrize;
      document.getElementById('feedback-text').innerText = 
        `Full Time! You got ${seasonClicks} disposals and earned a $${bonusPrize} Season Bonus!`;
      updateUI();
    }
  }, 1000);
}

function buyPlayer(id) {
  const player = players.find(p => p.id === id);
  if (money >= player.cost) {
    money -= player.cost;
    player.owned++;
    clickPower += player.bonus;
    player.cost = Math.floor(player.cost * 1.4); // Price scales up
    updateUI();
  }
}

function calculateTeamRating() {
  let totalRating = 0;
  let totalPlayers = 0;
  players.forEach(p => {
    totalRating += p.rating * p.owned;
    totalPlayers += p.owned;
  });
  return totalPlayers === 0 ? 0 : Math.round(totalRating / totalPlayers);
}

function updateUI() {
  document.getElementById('money').innerText = money;
  document.getElementById('click-power').innerText = clickPower;
  document.getElementById('team-rating').innerText = calculateTeamRating();

  const playerList = document.getElementById('player-list');
  playerList.innerHTML = '';

  players.forEach(player => {
    const card = document.createElement('div');
    card.className = 'player-card';
    card.innerHTML = `
      <h3>${player.name}</h3>
      <p>Rating: <strong>${player.rating} OVR</strong></p>
      <p>Bonus: +$${player.bonus}/click</p>
      <p>Signed: ${player.owned}</p>
      <button onclick="buyPlayer(${player.id})" ${money < player.cost ? 'disabled' : ''}>
        Sign ($${player.cost})
      </button>
    `;
    playerList.appendChild(card);
  });
}

// Initialize shop on page load
updateUI();
