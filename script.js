const board = document.querySelector(".board");
const clone = document.querySelector(".clone");
const overlay = document.querySelector(".overlay");
const reset = document.querySelector(".reset");
const tileOptions = ["erupt", "ptero", "tri", "ahahah", "egg", "dino"];

const state = {
  selections: [],
  boardLocked: false,
  matches: 0,
};

let timerStarted = false;
let startTime;

reset.addEventListener("click", () => {
  if (state.boardLocked) return;
  resetGame();
});

// Start the timer
function startGameTimer() {
  startTime = new Date().getTime();
}

// End the timer
function endGameTimer() {
  const endTime = new Date().getTime();
  const timeTaken = (endTime - startTime) / 1000; // in seconds
  const minutes = Math.floor(timeTaken / 60);
  const seconds = Math.floor(timeTaken % 60);
  return { minutes, seconds, timeTaken };
}

function resetGame() {
  state.boardLocked = true;
  state.selections = [];
  state.matches = 0;
  timerStarted = false;

  document.querySelectorAll(".cube").forEach((tile) => {
    tile.removeEventListener("click", () => selectTile(tile));
    tile.remove();
  });

  overlay.classList.add("hidden");
  createBoard();
}

function createBoard() {
  const tiles = shuffleArray([...tileOptions, ...tileOptions]);
  const length = tiles.length;

  for (let i = 0; i < length; i++) {
    window.setTimeout(() => {
      board.appendChild(buildTile(tiles.pop(), i));
    }, i * 100);
  }

  window.setTimeout(() => {
    document.querySelectorAll(".cube").forEach((tile) => {
      tile.addEventListener("click", () => selectTile(tile));
    });

    state.boardLocked = false;
  }, tiles.length * 100);
}

function buildTile(option, id) {
  const tile = clone.cloneNode(true);
  tile.classList.remove("clone");
  tile.classList.add("cube");
  tile.setAttribute("data-tile", option);
  tile.setAttribute("data-id", id);
  return tile;
}

function selectTile(selectedTile) {
  if (state.boardLocked || selectedTile.classList.contains("flipped")) return;

  // Start timer on first move
  if (!timerStarted) {
    startGameTimer();
    timerStarted = true;
  }

  state.boardLocked = true;

  if (state.selections.length <= 1) {
    selectedTile.classList.add("flipped");
    state.selections.push({
      id: selectedTile.dataset.id,
      tile: selectedTile.dataset.tile,
      el: selectedTile,
    });
  }

  if (state.selections.length === 2) {
    if (state.selections[0].tile === state.selections[1].tile) {
      window.setTimeout(() => {
        state.selections[0].el.classList.add("matched");
        state.selections[1].el.classList.add("matched");

        state.boardLocked = false;
        state.matches = state.matches + 1;

        if (state.matches === tileOptions.length) {
          window.setTimeout(() => {
            overlay.classList.remove("hidden");
            const { minutes, seconds, timeTaken } = endGameTimer();

            // Calculate score based on time taken
            let score;

            if (timeTaken <= 30) score = 10;
            else if (timeTaken <= 40) score = 9;
            else if (timeTaken <= 50) score = 8;
            else if (timeTaken <= 60) score = 7;
            else if (timeTaken <= 70) score = 6;
            else if (timeTaken <= 80) score = 5;
            else if (timeTaken <= 90) score = 4;
            else if (timeTaken <= 100) score = 3;
            else if (timeTaken <= 110) score = 2;
            else score = 1;

            const formattedTime = `${
              minutes > 0 ? minutes + "m " : ""
            }${seconds}s`;
            document.querySelector(
              ".time-taken"
            ).textContent = `Time Taken: ${formattedTime}`;
            document.querySelector(".score").textContent = `Score: ${score}/10`;

            document.querySelector(".audio-win").play();
          }, 600);
        }

        state.selections = [];
        document.querySelector(`.audio-${selectedTile.dataset.tile}`).play();
      }, 600);
    } else {
      setTimeout(() => {
        document.querySelectorAll(".cube").forEach((tile) => {
          tile.classList.remove("flipped");
        });
        state.boardLocked = false;
      }, 800);
      state.selections = [];
    }
  } else {
    state.boardLocked = false;
  }
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

createBoard();
