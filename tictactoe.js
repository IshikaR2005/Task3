// ===================================
// THEME TOGGLE
// ===================================
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

// Check for saved theme preference or default to 'dark'
const currentTheme = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', currentTheme);

themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    // Add a subtle animation to the button
    themeToggle.style.transform = 'rotate(360deg)';
    setTimeout(() => {
        themeToggle.style.transform = '';
    }, 300);
});

// ===================================
// GAME STATE
// ===================================
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameMode = null; // 'pvp' or 'pva'
let gameActive = false;
let scores = {
    X: 0,
    O: 0,
    draws: 0
};

// Winning combinations
const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// DOM Elements
const modeSelection = document.getElementById('modeSelection');
const gameInfo = document.getElementById('gameInfo');
const gameBoard = document.getElementById('gameBoard');
const gameStatus = document.getElementById('gameStatus');
const gameControls = document.getElementById('gameControls');
const modeDisplay = document.getElementById('modeDisplay');
const currentPlayerDisplay = document.getElementById('currentPlayer');
const scoreDisplay = document.getElementById('scoreDisplay');
const statusMessage = document.getElementById('statusMessage');
const cells = document.querySelectorAll('.cell');
const pvpBtn = document.getElementById('pvpBtn');
const pvaBtn = document.getElementById('pvaBtn');
const restartBtn = document.getElementById('restartBtn');
const changeModeBtn = document.getElementById('changeModeBtn');

// ===================================
// GAME INITIALIZATION
// ===================================
function initGame(mode) {
    gameMode = mode;
    gameActive = true;
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';

    // Update UI
    modeSelection.style.display = 'none';
    gameInfo.style.display = 'flex';
    gameBoard.style.display = 'grid';
    gameStatus.style.display = 'block';
    gameControls.style.display = 'grid';

    modeDisplay.textContent = mode === 'pvp' ? 'Player vs Player' : 'Player vs AI';
    updateDisplay();
    resetBoard();
}

function resetBoard() {
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'winner', 'disabled');
    });
    statusMessage.textContent = gameMode === 'pva' && currentPlayer === 'O'
        ? 'AI is thinking...'
        : `Player ${currentPlayer}'s turn`;
    statusMessage.classList.remove('winner', 'draw');
}

function updateDisplay() {
    currentPlayerDisplay.textContent = currentPlayer;
    scoreDisplay.textContent = `X: ${scores.X} | O: ${scores.O} | Draws: ${scores.draws}`;
}

// ===================================
// GAME LOGIC
// ===================================
function handleCellClick(e) {
    const index = parseInt(e.target.dataset.index);

    // Validate move
    if (!gameActive || board[index] !== '' || (gameMode === 'pva' && currentPlayer === 'O')) {
        return;
    }

    makeMove(index, currentPlayer);
}

function makeMove(index, player) {
    // Update board state
    board[index] = player;

    // Update UI
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add(player.toLowerCase());
    cell.classList.add('disabled');

    // Check for winner or draw
    if (checkWinner(player)) {
        endGame(player);
        return;
    }

    if (checkDraw()) {
        endGame(null);
        return;
    }

    // Switch player
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateDisplay();

    // AI move if in PvA mode
    if (gameMode === 'pva' && currentPlayer === 'O' && gameActive) {
        statusMessage.textContent = 'AI is thinking...';
        setTimeout(() => {
            makeAIMove();
        }, 500);
    } else {
        statusMessage.textContent = `Player ${currentPlayer}'s turn`;
    }
}

function checkWinner(player) {
    return winningCombinations.some(combination => {
        const isWinner = combination.every(index => board[index] === player);
        if (isWinner) {
            // Highlight winning cells
            combination.forEach(index => {
                cells[index].classList.add('winner');
            });
        }
        return isWinner;
    });
}

function checkDraw() {
    return board.every(cell => cell !== '');
}

function endGame(winner) {
    gameActive = false;

    if (winner) {
        scores[winner]++;
        const winnerName = gameMode === 'pva' && winner === 'O' ? 'AI' : `Player ${winner}`;
        statusMessage.textContent = `🎉 ${winnerName} wins!`;
        statusMessage.classList.add('winner');
    } else {
        scores.draws++;
        statusMessage.textContent = "It's a draw!";
        statusMessage.classList.add('draw');
    }

    updateDisplay();

    // Disable all cells
    cells.forEach(cell => cell.classList.add('disabled'));
}

// ===================================
// AI LOGIC (Minimax Algorithm)
// ===================================
function makeAIMove() {
    if (!gameActive) return;

    const bestMove = findBestMove();
    makeMove(bestMove, 'O');
}

function findBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
            board[i] = 'O';
            const score = minimax(board, 0, false);
            board[i] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}

function minimax(board, depth, isMaximizing) {
    // Check terminal states
    if (checkWinner('O')) return 10 - depth;
    if (checkWinner('X')) return depth - 10;
    if (checkDraw()) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                const score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                const score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// ===================================
// GAME CONTROLS
// ===================================
function restartGame() {
    gameActive = true;
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    resetBoard();
    updateDisplay();

    // If AI goes first in PvA mode
    if (gameMode === 'pva' && currentPlayer === 'O') {
        setTimeout(() => makeAIMove(), 500);
    }
}

function changeMode() {
    // Reset everything
    gameMode = null;
    gameActive = false;
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';

    // Show mode selection
    modeSelection.style.display = 'block';
    gameInfo.style.display = 'none';
    gameBoard.style.display = 'none';
    gameStatus.style.display = 'none';
    gameControls.style.display = 'none';

    resetBoard();
}

// ===================================
// EVENT LISTENERS
// ===================================
pvpBtn.addEventListener('click', () => initGame('pvp'));
pvaBtn.addEventListener('click', () => initGame('pva'));
restartBtn.addEventListener('click', restartGame);
changeModeBtn.addEventListener('click', changeMode);

cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (!gameActive) return;

    // Number keys 1-9 for cell selection
    if (e.key >= '1' && e.key <= '9') {
        const index = parseInt(e.key) - 1;
        if (board[index] === '' && (gameMode === 'pvp' || currentPlayer === 'X')) {
            makeMove(index, currentPlayer);
        }
    }

    // R for restart
    if (e.key.toLowerCase() === 'r') {
        restartGame();
    }
});
