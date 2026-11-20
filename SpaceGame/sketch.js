// Global variables for the ship, background, and key track etc
let ship;
let shipImg;
let bg;
let bgY = 0;
let bgSpeed = 3;
let pressedKeys = {};

const btn = {width: 200, height: 50, x: 0, y: 0};

// Preload images for the background and the ship
function preload() {
  bg = loadImage('assets/space-placeholder.png');
  shipImg = loadImage('assets/spacecraft-placeholder.png');
}

// Setup the canvas and initialize the game
function setup() {
  createCanvas(800, 800);
  ship = new Ship(width / 2, height / 2);
}

// Track pressed keys for ship movement
function keyPressed() {
  pressedKeys[key] = true;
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
    image(img, this.x, this.y, 50, 50);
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

function draw() {
  drawBackground();
    ship.update();
    ship.display(shipImg);
  }
