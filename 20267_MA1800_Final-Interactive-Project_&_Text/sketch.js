// Global variables for the ship, background, etc
let ship;
let shipImg;
let bg;
let bgY = 0;
let bgSpeed = 3;
let pressedKeys = {};
let meteors = [];
let meteorImg;
let gameOver = false;
let energy;
let energyImgs = [];
let paused = false;
let score = 0;
let highScore = 0;

const ship_size = 75; // change this number to resize the ship
const meteor_size = 100; // change this number to resize the meteor
const meteor_speed = 5; // starting speed of the meteors
const meteor_count = 3; // how many meteors are falling
const speed_increase = 0.2; // extra speed for each point scored
const max_speed = 15; // meteors never go faster than this
const hitbox_scale = 0.8; // change this number to adjust the size of the hitbox
const max_energy = 3; // needs one energy image for each number from 0 to this
const energy_width = 150;
const energy_height = 50;

// Preload images for the background and the ship
function preload() {
  bg = loadImage('assets/space2.gif');
  shipImg = loadImage('assets/space-craft.gif');
  meteorImg = loadImage('assets/Meteor1.gif');
  energyImgs[0] = loadImage('assets/energy0.png'); // empty
  energyImgs[1] = loadImage('assets/energy1.png');
  energyImgs[2] = loadImage('assets/energy2.png');
  energyImgs[3] = loadImage('assets/energy3.png'); // full
}

// Setup the canvas and initialize the game
function setup() {
  createCanvas(800, 800);
  ship = new Ship(width / 2, height / 2);
  highScore = getItem('highScore') || 0;
  resetGame();
}

// Reset the game state
function resetGame() {
  ship = new Ship(width / 2, height / 2);
    meteors = [];

  for (let i = 0; i < meteor_count; i++) {
    let m = new Meteor();
    m.y -= i * (height / meteor_count); // space them out
    meteors.push(m);
  }

  energy = max_energy;
  pressedKeys = {};
  bgY = 0;
  gameOver = false;
  paused = false;
  score = 0;
}

// Track pressed keys for ship movement
function keyPressed() {
  pressedKeys[key] = true;

  if (gameOver && (key === 'r' || key === 'R')) {
    resetGame();
  }

  if (keyCode === ESCAPE && !gameOver) {
    paused = !paused; // flip between paused and playing
    if (paused) {
      drawPause();
    }
  }
}

function keyReleased() {
  pressedKeys[key] = false;
}

// Ship class to handle ship properties and movement
class Ship {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speed = 5;
  }

  // Movement of the ship based on pressed keys
  update() {
    let movement = createVector(0, 0);
    if (pressedKeys['ArrowUp'] || pressedKeys['w']) {
      movement.y -= this.speed;
    }
    if (pressedKeys['ArrowDown'] || pressedKeys['s']) {
      movement.y += this.speed;
    }
    if (pressedKeys['ArrowLeft'] || pressedKeys['a']) {
      movement.x -= this.speed;
    }
    if (pressedKeys['ArrowRight'] || pressedKeys['d']) {
      movement.x += this.speed;
    }

    // Normalize the movement vector to ensure consistent speed in diagonal movement
    movement.setMag(this.speed);

    this.x += movement.x;
    this.y += movement.y;

    this.x = constrain(this.x, 0, width);
    this.y = constrain(this.y, 0, height);
  }
      display(img) {
    imageMode(CENTER);
    image(img, this.x, this.y, ship_size, ship_size);
      }
  }

//Meteor class to handle meteor properties and movement
class Meteor {
  constructor() {
    this.respawn();
  }

  respawn() {
    this.x = random(meteor_size / 2, width - meteor_size / 2);
    this.y = -meteor_size / 2;
  }

  update() {
    this.y += min(meteor_speed + score * speed_increase, max_speed);
    if (this.y > height + meteor_size ) {
      score += 1;
      this.respawn();
    }
  }

  display(img) {
    imageMode(CENTER);
    image(img, this.x, this.y, meteor_size, meteor_size);
  }

  hits(target) {
    let hitDistance = ((ship_size + meteor_size) / 2) * hitbox_scale;
    return dist(this.x, this.y, target.x, target.y) < hitDistance;
  }
}

function dimScreen() {
 noStroke();
  fill(0, 150);
  rect(0, 0, width, height);

  fill(255);
  textSize(32);
  textAlign(CENTER, CENTER);
}

//show the restart message.
function drawGameOver() {
  dimScreen();
  textSize(48);
  text('Game Over!', width / 2, height / 2 - 80);
  textSize(32);
  text('Score: ' + score, width / 2, height / 2 - 10);
  text('High Score: ' + highScore, width / 2, height / 2 + 35);
  textSize(24);
  text('Game Over! Press R to Restart', width / 2, height / 2 + 100);
}

// Dim the screen and show the pause message
function drawPause() {
  dimScreen();
  text('Paused. Press Esc to Resume', width / 2, height / 2);
}

// show the current score in the top-right corner
function drawScore() {
  noStroke();
  fill(255);
  textSize(24);
  textAlign(RIGHT, TOP);
  text('Score: ' + score, width - 20, 20);
}

// Save the score if it beats the high score, mines 100, goodluck!
function saveHighScore() {  
  if (score > highScore) {
    highScore = score;
    storeItem('highScore', highScore);
  }
}

// Draw the scrolling background
function drawBackground() {
  bgY += bgSpeed;
  if (bgY > height) {
    bgY = 0;
  }
  imageMode(CORNER); 
  image(bg, 0, bgY - height, width, height);
  image(bg, 0, bgY, width, height);
}

// Show the energy image that matches the energy left
function drawEnergy() {
  let img = energyImgs[energy];
  let w = img.width * (energy_height / img.height); // maintain aspect ratio

  imageMode(CORNER);
  image(img, 20, 20, w, energy_height);
}

function draw() {
  // freezes the game on death or pause
  if (gameOver || paused) {
    return;
  }

  drawBackground();

  ship.update();
  ship.display(shipImg);

  // move, draw and check every meteor
  for (let m of meteors) {
    m.update();
    m.display(meteorImg);

    if (m.hits(ship)) {
      energy -= 1;
      m.respawn();

      if (energy <= 0) {
        gameOver = true;
        saveHighScore();
        break; // stop checking once the game has ended
      }
    }
  }

  drawEnergy();
  drawScore();

  if (gameOver) {
    drawGameOver();
  }
}