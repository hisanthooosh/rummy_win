let players = [];
let totals = {};
let roundScores = {};
let eliminated = [];
let round = 1;
let gameId = Date.now();
const API_URL =
    "https://script.google.com/macros/s/AKfycbyItkPt5ZJgl6eOzzDqwSVQszWB-qWEUOEb_EiSZA3bGYLwVbpV6NHsp_7CH4x79kWs/exec";
function createPlayers() {

    const count =
        Number(
            document.getElementById("playerCount").value
        );
    players = [];
    roundScores = {};
    totals = {};
    eliminated = [];
    round = 1;
    gameId = Date.now();
    for (let i = 0; i < count; i++) {

        const name =
            prompt(`Enter Player ${i + 1} Name`);

        players.push(name);

        totals[name] = 0;
        roundScores[name] = [];
    }

    createInputs();

    updateLeaderboard();
    saveGame();
}

function createInputs() {

    let html = "";

    players.forEach(player => {

        if (!eliminated.includes(player)) {

            html += `

<div class="player-input-box">

  <label>
    🎮 ${player}
  </label>

  <input
    type="number"
    id="${player}"
    placeholder="Enter Score"
  >

</div>

`;
        }
    });

    document.getElementById("scoreInputs")
        .innerHTML = html;
}

function submitRound() {

    const target =
        Number(
            document.getElementById("targetScore").value
        );

    let eliminatedPlayers = [];

    players.forEach(player => {

        if (!eliminated.includes(player)) {

            const score =
                Number(
                    document.getElementById(player).value
                );
            if (isNaN(score) || score < 0) {

                alert("Please enter valid score");

                return;
            }
            totals[player] += score;
            roundScores[player].push(score);
            let status = "Playing";

            if (totals[player] >= target) {

                status = "Eliminated";
            }

            saveToSheet(
                player,
                score,
                totals[player],
                status
            );

            if (totals[player] >= target) {

                eliminated.push(player);

                eliminatedPlayers.push(player);
            }
        }
    });

    if (eliminatedPlayers.length > 0) {

        showEliminationMessage(eliminatedPlayers);
    }

    round++;

    document.getElementById("roundNumber")
        .innerText = round;

    updateLeaderboard();

    createInputs();
    saveGame();

    checkWinner();
}

function updateLeaderboard() {

    const target =
        Number(
            document.getElementById("targetScore").value
        );

    let html = "<h2>🏆 Leaderboard</h2>";
    players.sort((a, b) => totals[a] - totals[b]);
    const medals = ["🥇", "🥈", "🥉"];

    players.forEach((player, index) => {

        let cardClass = "player-card";

        let statusText = "Playing";

        let remaining =
            target - totals[player];

        if (eliminated.includes(player)) {

            cardClass += " eliminated";

            statusText = "Eliminated ❌";

            remaining = 0;
        }

        html += `
      <div class="${cardClass}">

        <div class="player-top">

          <div class="player-name">
   ${medals[index] || "🏅"} ${player}
</div>

          <div class="total-score">
            ${totals[player]}
          </div>

        </div>

        <div class="status">
          Status: ${statusText}
        </div>
<div class="round-history">

   <div class="round-title">
      🎯 Round Scores
   </div>

  ${(roundScores[player] || [])
      .map((score, i) => `
         <div class="round-item">
            Round ${i + 1}
            <span>${score}</span>
         </div>
      `)
      .join("")
   }

</div>
        <div class="remaining">
          ${remaining > 0 ?
                remaining + " points left to elimination"
                :
                ""
            }
        </div>

      </div>
    `;
    });

    document.getElementById("leaderboard")
        .innerHTML = html;

    updateStats();
}

function showEliminationMessage(players) {

    document.getElementById("message")
        .innerHTML = `
      <div class="message-box eliminate-message">
        ❌ Eliminated:
        ${players.join(", ")}
      </div>
    `;
}

function checkWinner() {

    const activePlayers =
        players.filter(
            p => !eliminated.includes(p)
        );

    if (activePlayers.length === 1) {

        document.getElementById("message")
            .innerHTML = `
        <div class="message-box winner-message">
          🎉 ${activePlayers[0]} Wins The Game!
        </div>
      `;

        updateWinnerCard(activePlayers[0]);
    }
}

function updateWinnerCard(winner) {

    const cards =
        document.querySelectorAll(".player-card");

    cards.forEach(card => {

        if (
            card.innerText.includes(winner)
        ) {

            card.classList.add("winner");
        }
    });
}

function saveToSheet(

    player,
    score,
    total,
    status

) {

    fetch(API_URL, {

        method: "POST",

        body: JSON.stringify({

            gameId: gameId,

            player: player,

            round: round,

            score: score,

            total: total,

            status: status

        })

    })
        .then(res => res.json())
        .then(data => {

            console.log("Saved", data);

        })
        .catch(err => {

            console.log(err);

        });

}
function updateStats() {

    document.getElementById(
        "activePlayers"
    ).innerText =

        players.length - eliminated.length;

    document.getElementById(
        "eliminatedPlayers"
    ).innerText =

        eliminated.length;

    document.getElementById(
        "currentRound"
    ).innerText = round;
}

function saveGame() {

    const gameData = {

        players: players,

        totals: totals,

        eliminated: eliminated,

        round: round,
        roundScores: roundScores,

        target:
            document.getElementById(
                "targetScore"
            ).value

    };

    localStorage.setItem(

        "rummyGame",

        JSON.stringify(gameData)

    );
}

function loadGame() {

    const savedGame =

        localStorage.getItem(
            "rummyGame"
        );

    if (savedGame) {

        const data =
            JSON.parse(savedGame);

        players = data.players;

        totals = data.totals;

        eliminated = data.eliminated;

        round = data.round;
        roundScores = data.roundScores || {};

        document.getElementById(
            "targetScore"
        ).value = data.target;

        document.getElementById(
            "roundNumber"
        ).innerText = round;

        createInputs();

        updateLeaderboard();

        updateStats();
    }
}

loadGame();

function resetGame() {

    localStorage.removeItem(
        "rummyGame"
    );

    location.reload();
}