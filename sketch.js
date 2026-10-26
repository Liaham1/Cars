
let eastbound = [];
let westbound = [];
let vehicles = [];

let green = true;
let xSpeed = 8;

// Consistent, canvas-relative dimensions
let roadHeight;
let roadTop;
let centerLine;
let carWidth;
let carHeight;
let lightSize;
let frame;
function setup() {
  createCanvas(windowWidth, windowHeight);
  calculateDimensions();

  let carCount = 30;

  for (let i = 0; i < carCount; i++) {
    let direction = round(random(1));

    // Spread cars across the canvas
    let slotWidth = width / carCount;
    let x = (i + random(0.15, 0.85)) * slotWidth;

    let y;

    if (direction === 1) {
      // Eastbound: top lane
      y = random(
        roadTop + 15,
        centerLine - carHeight - 10
      );
    } else {
      // Westbound: bottom lane
      y = random(
        centerLine + 10,
        roadTop + roadHeight - carHeight - 15
      );
    }

    let vehicle = new Vehicle(
      x,
      y,
      round(random(1)),
      color(random(255), random(255), random(255)),
      xSpeed,
      direction
    );

    vehicles.push(vehicle);

    if (direction === 1) {
      eastbound.push(vehicle);
    } else {
      westbound.push(vehicle);
    }
  }
}

function calculateDimensions() {
  // Scale the road with the canvas while keeping it centered
  roadHeight = min(height * 0.5, 300);
  roadTop = (height - roadHeight) / 2;
  centerLine = height / 2;

  // Keep cars and light proportional to the canvas
  let scaleFactor = min(width / 1000, height / 600);
  scaleFactor = max(0.5, min(scaleFactor, 1.5));

  carWidth = 60 * scaleFactor;
  carHeight = 30 * scaleFactor;
  lightSize = 50 * scaleFactor;
}

frame = 0;

function draw() {
  background(0);
  frameRate = 60;
  light();
  drawRoad();

  frame++;

  if (frame % 500 < 380) {
    green = true;
  }
  else {
    green = false;
  }

  for (let vehicle of vehicles) {
    vehicle.action();
  }
}


function drawRoad() {
  // Road surface
  fill(55);

  rect(0, roadTop, width, roadHeight);

  // Dashed center divider
  fill(255);
  let dashWidth = 25;
  let dashHeight = max(3, 5 * (carHeight / 30));

  for (let x = 0; x < width; x += 40 * (carWidth / 60)) {
    rect(
      x,
      centerLine - dashHeight / 2,
      dashWidth * (carWidth / 60),
      dashHeight
    );
  }
}

function mousePressed() {
  let direction;
  let y;

  if (keyIsDown(SHIFT)) {
    // Shift-click: westbound, bottom lane
    direction = 0;
    y = random(
      centerLine + 10,
      roadTop + roadHeight - carHeight - 15
    );
  } else {
    // Normal click: eastbound, top lane
    direction = 1;
    y = random(
      roadTop + 15,
      centerLine - carHeight - 10
    );
  }

  let newCar = new Vehicle(
    mouseX,
    y,
    round(random(1)),
    color(random(255), random(255), random(255)),
    xSpeed,
    direction
  );

  vehicles.push(newCar);

  if (direction === 1) {
    eastbound.push(newCar);
  } else {
    westbound.push(newCar);
  }
}

function keyPressed() {
  // Spacebar toggles the traffic light
  if (keyCode === 32) {
    green = !green;
    return false;
  }
}

function light() {
  // Draw the traffic light above the road
  if (green) {
    fill(0, 220, 0);
    xSpeed = 8;
  } else {
    fill(255, 0, 0);
    xSpeed = 0;
  }


  circle(width / 2, max(lightSize + 10, roadTop / 2), lightSize * 2);
}

function speedUp() {
  xSpeed = min(xSpeed + 1, 12);
}

function slowDown() {
  xSpeed = max(xSpeed - 1, 1);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calculateDimensions();

  // Keep existing cars within the new road lanes
  for (let vehicle of vehicles) {
    vehicle.y = constrain(
      vehicle.y,
      vehicle.direction === 1
        ? roadTop + 5
        : centerLine + 5,
      vehicle.direction === 1
        ? centerLine - carHeight - 5
        : roadTop + roadHeight - carHeight - 5
    );

    vehicle.x = constrain(vehicle.x, -carWidth, width);
  }
}

class Vehicle {
  constructor(x, y, type, c, xSpeed, direction) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.c = c;
    this.direction = direction;
    this.currentSpeed = xSpeed;
  }

  display() {
    fill(this.c);

    let w = carWidth;
    let h = carHeight;
    let s = w / 60;

    if (this.type === 0) {
      // Car body
      rect(this.x, this.y, w, h);

      // Wheels
      fill(35);
      rect(this.x + 10 * s, this.y - 5 * s, 15 * s, 10 * s);
      rect(this.x + 10 * s, this.y + h - 5 * s, 15 * s, 10 * s);
      rect(this.x + 40 * s, this.y - 5 * s, 15 * s, 10 * s);
      rect(this.x + 40 * s, this.y + h - 5 * s, 15 * s, 10 * s);
    } else {
      // Longer vehicle
      rect(this.x, this.y, w, h);
      rect(this.x - 10 * s, this.y, 10 * s, h);
    }
  }


  move() {
    // Stop immediately when the light is red
    if (green === false) {
      this.currentSpeed = 0;
      return;
    }

    let targetSpeed = xSpeed;

    // Check every other vehicle
    for (let other of vehicles) {
      if (other !== this && other.direction === this.direction) {
        let distance;

        if (this.direction === 1) {
          distance = other.x - this.x;
        } else {
          distance = this.x - other.x;
        }

        if (distance > 0 && distance < carWidth + 100) {
          targetSpeed = 2;
        }
      }
    }

    // Gradually change speed
    this.currentSpeed = lerp(this.currentSpeed, targetSpeed, 0.08);

    // Move in the correct direction
    if (this.direction === 1) {
      this.x += this.currentSpeed;

      if (this.x > width) {
        this.x = -carWidth;
      }
    } else {
      this.x -= this.currentSpeed;

      if (this.x < -carWidth) {
        this.x = width;
      }
    }
  }

  speedUp() {
    this.currentSpeed += 1;
    this.currentSpeed = min(this.currentSpeed, 12);
  }

  speedDown() {
    this.currentSpeed -= 1;
    this.currentSpeed = max(this.currentSpeed, 0);
  }

  action() {
    this.move();
    this.display();

    // 1% chance of a random action
    if (random(100) < 1) {
      this.randomAction();
    }
  }

  randomAction() {
    let choice = floor(random(3));

    if (choice === 0) {
      this.speedUp();
    }
    else if (choice === 1) {
      this.speedDown();
    }
    else {
      this.c = color(
        random(255),
        random(255),
        random(255)
      );
    }
  }

}
