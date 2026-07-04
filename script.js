// Game Constants
const GAME_WIDTH = 600;
const GAME_HEIGHT = 400;
const PADDLE_HEIGHT = 80;
const PADDLE_WIDTH = 10;
const BALL_SIZE = 12;
const PADDLE_SPEED = 6;
const BALL_SPEED = 4;
const MAX_BALL_SPEED = 7;

// Game Objects
let gameBoard = document.getElementById('gameBoard');
let playerPaddle = document.getElementById('playerPaddle');
let computerPaddle = document.getElementById('computerPaddle');
let ball = document.getElementById('ball');
let playerScoreDisplay = document.getElementById('playerScore');
let computerScoreDisplay = document.getElementById('computerScore');
let startBtn = document.getElementById('startBtn');
let resetBtn = document.getElementById('resetBtn');

// Game State
let gameState = {
    isRunning: false,
    playerY: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    computerY: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    ballX: GAME_WIDTH / 2 - BALL_SIZE / 2,
    ballY: GAME_HEIGHT / 2 - BALL_SIZE / 2,
    ballSpeedX: BALL_SPEED,
    ballSpeedY: BALL_SPEED,
    playerScore: 0,
    computerScore: 0,
    keys: {
        arrowUp: false,
        arrowDown: false
    },
    mouseY: GAME_HEIGHT / 2
};

// Initialize Game
function init() {
    gameState.playerY = GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    gameState.computerY = GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    gameState.ballX = GAME_WIDTH / 2 - BALL_SIZE / 2;
    gameState.ballY = GAME_HEIGHT / 2 - BALL_SIZE / 2;
    gameState.ballSpeedX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
    gameState.ballSpeedY = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
    updateDisplay();
}

// Event Listeners
startBtn.addEventListener('click', () => {
    if (!gameState.isRunning) {
        gameState.isRunning = true;
        startBtn.textContent = 'Pause Game';
        gameLoop();
    } else {
        gameState.isRunning = false;
        startBtn.textContent = 'Resume Game';
    }
});

resetBtn.addEventListener('click', () => {
    gameState.isRunning = false;
    gameState.playerScore = 0;
    gameState.computerScore = 0;
    init();
    startBtn.textContent = 'Start Game';
    updateDisplay();
});

// Keyboard Controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') gameState.keys.arrowUp = true;
    if (e.key === 'ArrowDown') gameState.keys.arrowDown = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp') gameState.keys.arrowUp = false;
    if (e.key === 'ArrowDown') gameState.keys.arrowDown = false;
});

// Mouse Controls
gameBoard.addEventListener('mousemove', (e) => {
    const rect = gameBoard.getBoundingClientRect();
    gameState.mouseY = e.clientY - rect.top - PADDLE_HEIGHT / 2;
});

// Update Player Paddle Position
function updatePlayerPaddle() {
    let newY = gameState.playerY;

    // Keyboard controls (takes priority)
    if (gameState.keys.arrowUp) {
        newY -= PADDLE_SPEED;
    }
    if (gameState.keys.arrowDown) {
        newY += PADDLE_SPEED;
    }

    // Mouse controls (if no keyboard input)
    if (!gameState.keys.arrowUp && !gameState.keys.arrowDown) {
        newY = gameState.mouseY;
    }

    // Boundary collision
    newY = Math.max(0, Math.min(newY, GAME_HEIGHT - PADDLE_HEIGHT));
    gameState.playerY = newY;

    playerPaddle.style.top = gameState.playerY + 'px';
}

// Update Computer Paddle (AI)
function updateComputerPaddle() {
    const computerCenter = gameState.computerY + PADDLE_HEIGHT / 2;
    const ballCenter = gameState.ballY + BALL_SIZE / 2;
    const difficulty = 2.5; // AI difficulty (1-3, higher = harder)

    // AI follows the ball with some lag
    if (computerCenter < ballCenter - 10) {
        gameState.computerY += PADDLE_SPEED * difficulty;
    } else if (computerCenter > ballCenter + 10) {
        gameState.computerY -= PADDLE_SPEED * difficulty;
    }

    // Boundary collision
    gameState.computerY = Math.max(0, Math.min(gameState.computerY, GAME_HEIGHT - PADDLE_HEIGHT));

    computerPaddle.style.top = gameState.computerY + 'px';
}

// Update Ball Position
function updateBall() {
    gameState.ballX += gameState.ballSpeedX;
    gameState.ballY += gameState.ballSpeedY;

    // Top and Bottom Collision
    if (gameState.ballY <= 0 || gameState.ballY + BALL_SIZE >= GAME_HEIGHT) {
        gameState.ballSpeedY = -gameState.ballSpeedY;
        gameState.ballY = Math.max(0, Math.min(gameState.ballY, GAME_HEIGHT - BALL_SIZE));
    }

    // Paddle Collision (Left - Player)
    if (
        gameState.ballX <= PADDLE_WIDTH + 10 &&
        gameState.ballY + BALL_SIZE >= gameState.playerY &&
        gameState.ballY <= gameState.playerY + PADDLE_HEIGHT
    ) {
        gameState.ballSpeedX = -gameState.ballSpeedX;
        gameState.ballX = PADDLE_WIDTH + 10;
        
        // Add spin based on where ball hits paddle
        const hitPos = (gameState.ballY - gameState.playerY) / PADDLE_HEIGHT;
        gameState.ballSpeedY += (hitPos - 0.5) * 2;
        gameState.ballSpeedY = Math.max(-MAX_BALL_SPEED, Math.min(gameState.ballSpeedY, MAX_BALL_SPEED));
    }

    // Paddle Collision (Right - Computer)
    if (
        gameState.ballX + BALL_SIZE >= GAME_WIDTH - PADDLE_WIDTH - 10 &&
        gameState.ballY + BALL_SIZE >= gameState.computerY &&
        gameState.ballY <= gameState.computerY + PADDLE_HEIGHT
    ) {
        gameState.ballSpeedX = -gameState.ballSpeedX;
        gameState.ballX = GAME_WIDTH - PADDLE_WIDTH - 10 - BALL_SIZE;
        
        // Add spin based on where ball hits paddle
        const hitPos = (gameState.ballY - gameState.computerY) / PADDLE_HEIGHT;
        gameState.ballSpeedY += (hitPos - 0.5) * 2;
        gameState.ballSpeedY = Math.max(-MAX_BALL_SPEED, Math.min(gameState.ballSpeedY, MAX_BALL_SPEED));
    }

    // Out of Bounds (Left Side - Computer Scores)
    if (gameState.ballX < 0) {
        gameState.computerScore++;
        resetBall();
    }

    // Out of Bounds (Right Side - Player Scores)
    if (gameState.ballX > GAME_WIDTH) {
        gameState.playerScore++;
        resetBall();
    }

    ball.style.left = gameState.ballX + 'px';
    ball.style.top = gameState.ballY + 'px';
}

// Reset Ball to Center
function resetBall() {
    gameState.ballX = GAME_WIDTH / 2 - BALL_SIZE / 2;
    gameState.ballY = GAME_HEIGHT / 2 - BALL_SIZE / 2;
    gameState.ballSpeedX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
    gameState.ballSpeedY = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
    updateDisplay();
}

// Update Score Display
function updateDisplay() {
    playerScoreDisplay.textContent = gameState.playerScore;
    computerScoreDisplay.textContent = gameState.computerScore;
}

// Main Game Loop
function gameLoop() {
    if (gameState.isRunning) {
        updatePlayerPaddle();
        updateComputerPaddle();
        updateBall();
        updateDisplay();
    }
    requestAnimationFrame(gameLoop);
}

// Initialize the game
init();
gameLoop();