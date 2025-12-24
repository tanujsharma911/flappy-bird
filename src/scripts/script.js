const WIDTH = 360;
const HEIGHT = 640;

const BIRD_HEIGHT = 24;
const BIRD_WIDTH = 34;

const PIPE_HEIGHT = 512;
const PIPE_WIDTH = 64;

const PIPE_VELOCITY = -2;
const PIPE_Y_GAP = 150;
const PIPE_X_GAP = 2000;

let gameOver = false;
let score = 0;

let bird_x = WIDTH / 8;
let bird_y = HEIGHT / 2;
let bird_image;
let bird_velocity_y = 0;
let bird_angle = 0;

let board;
let context;

let bird = {
    x: bird_x,
    y: bird_y,
    width: BIRD_WIDTH,
    height: BIRD_HEIGHT
};

let pipes = [];
let pipe_x = WIDTH;
let pipe_y = 0;

let top_pipe_image;
let bottom_pipe_image;

let die_audio = new Audio('../../public/sfx_die.wav');
die_audio.volume = 0.5;

let wing_audio = new Audio('../../public/sfx_wing.wav');
wing_audio.volume = 0.02;

let game_audio = new Audio('../../public/bgm_mario.mp3');
game_audio.volume = 0.02;

window.onload = () => {
    board = document.getElementById("board");
    board.width = WIDTH;
    board.height = HEIGHT;
    context = board.getContext("2d");

    bird_image = new Image();
    bird_image.src = "../../public/flappybird.png";
    bird_image.onload = () => {
        context.drawImage(bird_image, bird.x, bird.y, bird.width, bird.height);
    }

    top_pipe_image = new Image();
    top_pipe_image.src = "../../public/toppipe.png";

    bottom_pipe_image = new Image();
    bottom_pipe_image.src = "../../public/bottompipe.png";

    game_audio.play();

    requestAnimationFrame(update);
    setInterval(placePipes, PIPE_X_GAP);

    window.addEventListener("keydown", movebird);
}

function update() {
    requestAnimationFrame(update);
    if (gameOver) return;

    context.clearRect(0, 0, WIDTH, HEIGHT);

    // Draw bird
    bird_velocity_y += 0.3;
    bird.y = Math.max(bird.y + bird_velocity_y, 0);
    bird_angle = Math.max(
        Math.min(bird_velocity_y * 0.07, Math.PI / 2),   // max down (90°)
        -Math.PI / 4                                    // max up (-45°)
    );
    // bird_angle = max(bird_velocity_y * 0.1, Math.PI / 2);
    // context.drawImage(bird_image, bird.x, bird.y, bird.width, bird.height);
    context.save();
    const cx = bird.x + bird.width / 2;
    const cy = bird.y + bird.height / 2;
    context.translate(cx, cy);
    context.rotate(bird_angle);
    context.drawImage(
        bird_image,
        -bird.width / 2,
        -bird.height / 2,
        bird.width,
        bird.height
    );

    context.restore();

    if (bird.y + bird.height >= HEIGHT) {
        gameOver = true;
        die_audio.play();
    }

    // Place pipes
    for (let i = 0; i < pipes.length; i++) {
        let pipe = pipes[i];
        pipe.x += PIPE_VELOCITY;
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

        if (!pipe.passed && pipe.x + pipe.width < bird.x && pipe.type === "top") {
            pipe.passed = true;

            score++;
        }

        if (detectCollision(bird, pipe)) {
            gameOver = true;
            die_audio.play();
        }
    }

    while (pipes.length > 0 && pipes[0].x + pipes[0].width <= 0) {
        pipes.shift();
    }

    // Score
    context.fillStyle = "white";
    context.font = "45px sans-serif";
    context.fillText(score, 30, 50);
}

function placePipes() {
    if (gameOver) return;

    let random_y = -1 * PIPE_HEIGHT / 4 - Math.random() * PIPE_HEIGHT / 2;

    let top_pipe = {
        type: "top",
        img: top_pipe_image,
        x: pipe_x,
        y: random_y,
        width: PIPE_WIDTH,
        height: PIPE_HEIGHT,
        passed: false
    };

    let bottom_pipe = {
        type: "bottom",
        img: bottom_pipe_image,
        x: pipe_x,
        y: random_y + PIPE_HEIGHT + PIPE_Y_GAP,
        width: PIPE_WIDTH,
        height: PIPE_HEIGHT,
        passed: false
    };

    pipes.push(top_pipe);
    pipes.push(bottom_pipe);
}

function movebird(e) {
    if (e.code === "Enter") {
        if (gameOver) {
            gameOver = false;
            bird_velocity_y = 0;
            pipes = [];
            bird.x = bird_x;
            bird.y = bird_y;
            return;
        }
    }
    if (gameOver) return;

    if (e.code === "Space" || e.code === "ArrowUp") {
        bird_velocity_y = -6;

        bird_image.src = "../../public/flappybird2.png";
        wing_audio.play();

        setTimeout(() => {
            bird_image.src = "../../public/flappybird.png";
        }, 100);
    }
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
}