// Particle class to handle individual particles
class Particle {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0); // Start with zero velocity, let gravity take effect
    this.acc = createVector(0, 0); // Start with zero acceleration
    this.mass = params.particleMass; // Equal mass for all particles based on parameter
    this.size = 8; // Constant visual size regardless of mass
    this._collisionRadius = params.collisionRadius; // Store initial collision radius from params
    // Color based on mass - higher mass particles will have different colors
    let colorValue = map(this.mass, 0.1, 5, 100, 255); // Map mass range to color range
    this.color = color(colorValue, colorValue/2, 255 - colorValue); // Color varies based on mass
    this.lifespan = 10000;
  }

  // Getter for collisionRadius that uses current parameter value
  get collisionRadius() {
    return params.collisionRadius;
  }

  applyForce(force) {
    // Apply force to the particle (F = ma, so acceleration = force/mass)
    let f = p5.Vector.div(force, this.mass);
    this.acc.add(f);
  }

  update() {
    // Apply gravity force (F = m * g, where g is gravity constant)
    let gravity = createVector(0, params.gravity); // Gravity constant from params
    let gravityForce = p5.Vector.mult(gravity, this.mass); // F = mg
    this.applyForce(gravityForce);

    // Apply friction to velocity
    this.vel.x *= (1 - params.friction); // Use parameter for friction

    // Update velocity with acceleration
    this.vel.add(this.acc);
    // Update position with velocity
    this.pos.add(this.vel);
    // Reset acceleration for next frame
    this.acc.mult(0);

    // Handle bouncing off screen boundaries with force-based physics
    // Bottom boundary
    if (this.pos.y + this.size/2 > height) {
      // Apply upward spring force based on how much the particle is overlapping
      let overlap = (this.pos.y + this.size/2) - height;
      let force = createVector(0, -params.springConstant * overlap * 10); // Strong upward force

      // Apply damping to reduce oscillations
      let damping = createVector(-this.vel.x * params.dampingFactor, -this.vel.y * params.dampingFactor);

      // Combine forces
      let totalForce = p5.Vector.add(force, damping);
      this.applyForce(totalForce);
    }
    // Top boundary
    else if (this.pos.y - this.size/2 < 0) {
      // Apply downward spring force based on how much the particle is overlapping
      let overlap = 0 - (this.pos.y - this.size/2);
      let force = createVector(0, params.springConstant * overlap * 10); // Strong downward force

      // Apply damping to reduce oscillations
      let damping = createVector(-this.vel.x * params.dampingFactor, -this.vel.y * params.dampingFactor);

      // Combine forces
      let totalForce = p5.Vector.add(force, damping);
      this.applyForce(totalForce);
    }

    // Right boundary
    if (this.pos.x + this.size/2 > width) {
      // Apply leftward spring force based on how much the particle is overlapping
      let overlap = (this.pos.x + this.size/2) - width;
      let force = createVector(-params.springConstant * overlap * 10, 0); // Strong leftward force

      // Apply damping to reduce oscillations
      let damping = createVector(-this.vel.x * params.dampingFactor, -this.vel.y * params.dampingFactor);

      // Combine forces
      let totalForce = p5.Vector.add(force, damping);
      this.applyForce(totalForce);
    }
    // Left boundary
    else if (this.pos.x - this.size/2 < 0) {
      // Apply rightward spring force based on how much the particle is overlapping
      let overlap = 0 - (this.pos.x - this.size/2);
      let force = createVector(params.springConstant * overlap * 10, 0); // Strong rightward force

      // Apply damping to reduce oscillations
      let damping = createVector(-this.vel.x * params.dampingFactor, -this.vel.y * params.dampingFactor);

      // Combine forces
      let totalForce = p5.Vector.add(force, damping);
      this.applyForce(totalForce);
    }

    // Reduce lifespan to create fade out effect
    this.lifespan -= 1;
  }

  display() {
    // Draw the particle
    noStroke();
    fill(red(this.color), green(this.color), blue(this.color), this.lifespan);
    ellipse(this.pos.x, this.pos.y, this.size);

    // Draw the collision circle (outline only)
    stroke(255, 255, 255, 100); // Semi-transparent white
    noFill();
    ellipse(this.pos.x, this.pos.y, this.collisionRadius * 2); // Diameter = 2 * radius
  }

  isDead() {
    // Check if particle is off-screen or lifespan is over
    return (this.lifespan <= 0);
  }

  // Method to check collision with another particle
  checkCollision(other) {
    // Calculate distance between particles
    let distance = p5.Vector.dist(this.pos, other.pos);

    // Check if particles are colliding
    if (distance < this.collisionRadius + other.collisionRadius) {
      // Normalize the collision vector
      let collisionNormal = p5.Vector.sub(other.pos, this.pos);
      collisionNormal.normalize();

      // Calculate overlap
      let overlap = (this.collisionRadius + other.collisionRadius) - distance;

      // Move particles apart to prevent overlap
      let moveVector = p5.Vector.mult(collisionNormal, overlap * params.collisionOverlapFactor);
      this.pos.sub(moveVector);
      other.pos.add(moveVector);

      // Calculate spring-based repulsion force based on overlap
      let springForceMagnitude = params.springConstant * overlap;
      let springForce = p5.Vector.mult(collisionNormal, springForceMagnitude);

      // Apply damping to reduce oscillations
      let relativeVelocity = p5.Vector.sub(other.vel, this.vel);
      let velocityAlongNormal = p5.Vector.dot(relativeVelocity, collisionNormal);
      let dampingForce = p5.Vector.mult(collisionNormal, -params.dampingFactor * velocityAlongNormal);

      // Combined force (spring + damping)
      let totalForce = p5.Vector.add(springForce, dampingForce);

      // Apply impulse based on the combined force
      let impulse = totalForce;

      // Apply impulse strength parameter
      impulse = p5.Vector.mult(impulse, params.impulseStrength);

      // Apply impulse
      this.vel.sub(p5.Vector.div(impulse, this.mass));
      other.vel.add(p5.Vector.div(impulse, other.mass));
    }
  }
}

class Wall {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.size = createVector(params.wallThickness, params.wallThickness);
    this.color = color(150, 150, 200); // Different color for walls
  }

  display() {
    fill(this.color);
    noStroke();
    rectMode(CENTER);
    rect(this.pos.x, this.pos.y, this.size.x, this.size.y);
  }

  // Function to check collision with a particle
  checkCollision(particle) {
    // Use particle's collision radius for collision detection
    let halfWallSize = this.size.x / 2;

    // Calculate distance between centers
    let distX = Math.abs(particle.pos.x - this.pos.x);
    let distY = Math.abs(particle.pos.y - this.pos.y);

    // Check if collision occurs using collision radius
    if (distX < (halfWallSize + particle.collisionRadius) && distY < (halfWallSize + particle.collisionRadius)) {
      // Calculate spring-based repulsion force based on overlap
      let overlapX = (halfWallSize + particle.collisionRadius) - distX;
      let overlapY = (halfWallSize + particle.collisionRadius) - distY;

      // Choose the smaller overlap to determine collision normal
      if (overlapX < overlapY) {
        // Collision in X direction
        let collisionNormal = createVector(1, 0);
        if (particle.pos.x < this.pos.x) {
          collisionNormal.x = -1; // Particle is on the left
        }

        // Calculate spring force based on overlap
        let springForceMagnitude = params.springConstant * overlapX * 5; // Extra factor to make wall repulsion stronger
        let springForce = p5.Vector.mult(collisionNormal, springForceMagnitude);

        // Apply damping to reduce oscillations
        let dampingForce = p5.Vector.mult(particle.vel, -params.dampingFactor * 2); // Extra damping for walls
        let totalForce = p5.Vector.add(springForce, dampingForce);

        // Apply impulse based on the combined force
        particle.applyForce(totalForce);
      } else {
        // Collision in Y direction
        let collisionNormal = createVector(0, 1);
        if (particle.pos.y < this.pos.y) {
          collisionNormal.y = -1; // Particle is on the top
        }

        // Calculate spring force based on overlap
        let springForceMagnitude = params.springConstant * overlapY * 5; // Extra factor to make wall repulsion stronger
        let springForce = p5.Vector.mult(collisionNormal, springForceMagnitude);

        // Apply damping to reduce oscillations
        let dampingForce = p5.Vector.mult(particle.vel, -params.dampingFactor * 2); // Extra damping for walls
        let totalForce = p5.Vector.add(springForce, dampingForce);

        // Apply impulse based on the combined force
        particle.applyForce(totalForce);
      }
      return true;
    }
    return false;
  }
}

class Chain {
  constructor(p1, p2) {
    this.p1 = p1; // First particle
    this.p2 = p2; // Second particle
    this.length = params.chainLength; // Desired distance between particles
    this.strength = params.chainStrength; // Spring strength
    this.damping = params.chainDamping; // Damping factor
  }

  update() {
    // Calculate distance vector between particles
    let diff = p5.Vector.sub(this.p2.pos, this.p1.pos);
    let dist = diff.mag();

    // Calculate stretch amount
    let stretch = dist - this.length;

    // Calculate normalized direction
    if (dist > 0) {
      diff.normalize();
    }

    // Calculate spring force (Hooke's law: F = -kx)
    let forceMagnitude = -this.strength * stretch;
    let springForce = p5.Vector.mult(diff, forceMagnitude);

    // Calculate relative velocity for damping
    let relVel = p5.Vector.sub(this.p2.vel, this.p1.vel);
    let dampingForce = p5.Vector.mult(relVel, -this.damping);

    // Combine forces
    let totalForce = p5.Vector.add(springForce, dampingForce);

    // Apply forces (equal and opposite forces on both particles)
    this.p1.applyForce(totalForce);
    this.p2.applyForce(totalForce.mult(-1));
  }

  display() {
    // Draw the chain connection as a line
    stroke(200, 200, 255, 150); // Light blue line
    strokeWeight(1);
    line(this.p1.pos.x, this.p1.pos.y, this.p2.pos.x, this.p2.pos.y);
  }
}

let particles = [];
let walls = []; // Array to store walls
let chains = []; // Array to store chain connections
let mouseIsPressed = false;
let mouseCreationInterval;
let lastChainParticle = null; // Keep track of the last particle in chain mode

// Physics parameters
let params = {
  gravity: 0.1,
  bounceFactor: 0.9,
  friction: 0.01,
  particleMass: 1.0, // Mass for all particles
  creationInterval: 10, // ms
  maxParticles: 1000,
  collisionOverlapFactor: 0.15, // Factor for separating overlapping particles
  restitution: 0.9, // Bounciness of particle collisions
  collisionRadius: 15, // Collision radius for particles
  impulseStrength: 1.0, // Multiplier for collision impulse strength
  springConstant: 0.2, // Spring constant for overlap repulsion
  dampingFactor: 0.1, // Damping factor to reduce oscillations
  drawingMode: 0, // 0 = particles, 1 = walls, 2 = erase, 3 = chain
  wallThickness: 10, // Thickness of walls
  chainLength: 30, // Desired length of chain connections
  chainStrength: 0.5, // Spring strength of chain connections
  chainDamping: 0.1 // Damping factor for chain connections
};

function setup() {
  createCanvas(windowWidth, windowHeight);
  // Create initial particles for visual interest at the top of the screen
  for (let i = 0; i < 5; i++) {
    particles.push(new Particle(random(width), 50));
  }

  // Create the control panel
  createControlPanel();
}

function draw() {
  // Add a semi-transparent overlay to create a motion blur effect
  background(25, 25, 35, 100);

  // Draw a visual ground line
  stroke(200);
  strokeWeight(.5);
  line(0, height, width, height);

  // Display all walls
  for (let i = 0; i < walls.length; i++) {
    walls[i].display();
  }

  // Update and display all particles
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].display();

    // Remove dead particles
    if (particles[i].isDead()) {
      particles.splice(i, 1);
    }
  }

  // Check for collisions between particles
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      particles[i].checkCollision(particles[j]);
    }
  }

  // Check for collisions between particles and walls
  for (let i = 0; i < particles.length; i++) {
    for (let j = 0; j < walls.length; j++) {
      walls[j].checkCollision(particles[i]);
    }
  }

  // Update and display chains
  for (let i = 0; i < chains.length; i++) {
    chains[i].update();
    chains[i].display();
  }
}

// Handle mouse press based on current drawing mode
function mousePressed() {
  // Check if the mouse is over the canvas and not on the control panel
  // The control panel is positioned at top-right, roughly 200+px wide and 400+px tall
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    // Check if mouse is NOT in the control panel area (roughly top right 220x400 area)
    if (!(mouseX > width - 220 && mouseY < 400)) {
      if (params.drawingMode === 0) { // Particle mode
        mouseIsPressed = true;
        // Create a particle immediately on mouse press
        if (particles.length < params.maxParticles) {
          particles.push(new Particle(mouseX, mouseY));
        }
        // Start creating particles at intervals while mouse is held
        mouseCreationInterval = setInterval(function() {
          if (mouseIsPressed && particles.length < params.maxParticles) {
            particles.push(new Particle(mouseX, mouseY));
          }
        }, params.creationInterval); // Create a new particle at interval specified in params
      } else if (params.drawingMode === 1) { // Wall mode
        mouseIsPressed = true;
        // Create a wall at the mouse position
        walls.push(new Wall(mouseX, mouseY));
        // Start creating walls at intervals while mouse is held
        mouseCreationInterval = setInterval(function() {
          if (mouseIsPressed) {
            walls.push(new Wall(mouseX, mouseY));
          }
        }, 50); // Create a new wall every 50ms while mouse is held
      } else if (params.drawingMode === 2) { // Erase mode
        mouseIsPressed = true;
        // Start the erase process
        mouseCreationInterval = setInterval(function() {
          if (mouseIsPressed) {
            // Remove walls near the mouse position
            for (let i = walls.length - 1; i >= 0; i--) {
              let distance = dist(mouseX, mouseY, walls[i].pos.x, walls[i].pos.y);
              // If wall is within erase range (1.5 * wall size), remove it
              if (distance < params.wallThickness * 1.5) {
                walls.splice(i, 1);
              }
            }
          }
        }, 50); // Check for walls to erase every 50ms while mouse is held
      } else if (params.drawingMode === 3) { // Chain mode
        mouseIsPressed = true;
        // Create the first particle if no particles exist in the chain
        if (!lastChainParticle) {
          let newParticle = new Particle(mouseX, mouseY);
          particles.push(newParticle);
          lastChainParticle = newParticle;
        }
        // Start creating a chain of particles while mouse is held
        mouseCreationInterval = setInterval(function() {
          if (mouseIsPressed) {
            let newParticle = new Particle(mouseX, mouseY);
            particles.push(newParticle);

            // Connect this particle to the previous one in the chain
            if (lastChainParticle) {
              chains.push(new Chain(lastChainParticle, newParticle));
            }
            lastChainParticle = newParticle;
          }
        }, params.creationInterval); // Create a new particle at interval specified in params
      }
    }
  }
}

// Stop creating particles or walls when mouse is released
function mouseReleased() {
  mouseIsPressed = false;
  clearInterval(mouseCreationInterval);

  // Reset chain tracking when releasing mouse in chain mode
  if (params.drawingMode === 3) {
    lastChainParticle = null;
  }
}

// Create the control panel
function createControlPanel() {
  // Create container div for the control panel
  let panel = createDiv('');
  panel.id('control-panel');
  panel.style('position', 'absolute');
  panel.style('top', '10px');
  panel.style('right', '10px');
  panel.style('padding', '15px');
  panel.style('background-color', 'rgba(50, 50, 50, 0.8)');
  panel.style('border', '1px solid #777');
  panel.style('border-radius', '5px');
  panel.style('color', 'white');
  panel.style('font-family', 'Arial, sans-serif');
  panel.style('z-index', '100');
  panel.style('min-width', '220px');
  panel.style('max-height', (windowHeight/2) + 'px');
  panel.style('overflow-y', 'auto');
  panel.style('overflow-x', 'hidden');

  // Prevent mouse events from propagating to canvas
  let panelElement = panel.elt;
  panelElement.addEventListener('mousedown', function(e) {
    e.stopPropagation();
  });
  panelElement.addEventListener('mouseup', function(e) {
    e.stopPropagation();
  });
  panelElement.addEventListener('click', function(e) {
    e.stopPropagation();
  });
  panelElement.addEventListener('wheel', function(e) {
    e.stopPropagation();
  });
  panelElement.addEventListener('scroll', function(e) {
    e.stopPropagation();
  });

  // Create title
  let title = createP('Physics Parameters');
  title.style('margin', '0 0 10px 0');
  title.style('font-weight', 'bold');
  title.style('text-align', 'center');
  panel.child(title);

  // Gravity slider
  let gravityLabel = createP('Gravity: ' + params.gravity);
  gravityLabel.id('gravity-label');
  let gravitySlider = createSlider(0, 1, params.gravity, 0.01);
  gravitySlider.id('gravity-slider');
  gravitySlider.input(function() {
    params.gravity = parseFloat(this.value());
    select('#gravity-label').html('Gravity: ' + params.gravity.toFixed(2));
  });
  panel.child(gravityLabel);
  panel.child(gravitySlider);

  // Bounce factor slider
  let bounceLabel = createP('Bounce: ' + params.bounceFactor);
  bounceLabel.id('bounce-label');
  let bounceSlider = createSlider(0, 1, params.bounceFactor, 0.01);
  bounceSlider.id('bounce-slider');
  bounceSlider.input(function() {
    params.bounceFactor = parseFloat(this.value());
    select('#bounce-label').html('Bounce: ' + params.bounceFactor.toFixed(2));
  });
  panel.child(bounceLabel);
  panel.child(bounceSlider);

  // Friction slider
  let frictionLabel = createP('Friction: ' + params.friction);
  frictionLabel.id('friction-label');
  let frictionSlider = createSlider(0, 0.1, params.friction, 0.001);
  frictionSlider.id('friction-slider');
  frictionSlider.input(function() {
    params.friction = parseFloat(this.value());
    select('#friction-label').html('Friction: ' + params.friction.toFixed(3));
  });
  panel.child(frictionLabel);
  panel.child(frictionSlider);

  // Collision radius slider
  let collisionRadiusLabel = createP('Collision Radius: ' + params.collisionRadius);
  collisionRadiusLabel.id('collisionradius-label');
  let collisionRadiusSlider = createSlider(1, 30, params.collisionRadius, 1);
  collisionRadiusSlider.id('collisionradius-slider');
  collisionRadiusSlider.input(function() {
    params.collisionRadius = parseFloat(this.value());
    select('#collisionradius-label').html('Collision Radius: ' + params.collisionRadius);
  });
  panel.child(collisionRadiusLabel);
  panel.child(collisionRadiusSlider);

  // Impulse strength slider
  let impulseLabel = createP('Impulse Strength: ' + params.impulseStrength);
  impulseLabel.id('impulse-label');
  let impulseSlider = createSlider(0, 2, params.impulseStrength, 0.01);
  impulseSlider.id('impulse-slider');
  impulseSlider.input(function() {
    params.impulseStrength = parseFloat(this.value());
    select('#impulse-label').html('Impulse Strength: ' + params.impulseStrength.toFixed(2));
  });
  panel.child(impulseLabel);
  panel.child(impulseSlider);

  // Spring constant slider
  let springLabel = createP('Spring Constant: ' + params.springConstant);
  springLabel.id('spring-label');
  let springSlider = createSlider(0, 1, params.springConstant, 0.01);
  springSlider.id('spring-slider');
  springSlider.input(function() {
    params.springConstant = parseFloat(this.value());
    select('#spring-label').html('Spring Constant: ' + params.springConstant.toFixed(2));
  });
  panel.child(springLabel);
  panel.child(springSlider);

  // Damping factor slider
  let dampingLabel = createP('Damping Factor: ' + params.dampingFactor);
  dampingLabel.id('damping-label');
  let dampingSlider = createSlider(0, 0.5, params.dampingFactor, 0.01);
  dampingSlider.id('damping-slider');
  dampingSlider.input(function() {
    params.dampingFactor = parseFloat(this.value());
    select('#damping-label').html('Damping Factor: ' + params.dampingFactor.toFixed(2));
  });
  panel.child(dampingLabel);
  panel.child(dampingSlider);

  // Particle mass slider
  let massLabel = createP('Mass: ' + params.particleMass);
  massLabel.id('mass-label');
  let massSlider = createSlider(0.1, 20, params.particleMass, 0.1);
  massSlider.id('mass-slider');
  massSlider.input(function() {
    params.particleMass = parseFloat(this.value());
    select('#mass-label').html('Mass: ' + params.particleMass.toFixed(1));
  });
  panel.child(massLabel);
  panel.child(massSlider);

  // Creation interval slider
  let intervalLabel = createP('Creation Interval (ms): ' + params.creationInterval);
  intervalLabel.id('interval-label');
  let intervalSlider = createSlider(10, 500, params.creationInterval, 1);
  intervalSlider.id('interval-slider');
  intervalSlider.input(function() {
    params.creationInterval = parseFloat(this.value());
    select('#interval-label').html('Creation Interval (ms): ' + params.creationInterval);
  });
  panel.child(intervalLabel);
  panel.child(intervalSlider);

  // Max particles slider
  let maxParticlesLabel = createP('Max Particles: ' + params.maxParticles);
  maxParticlesLabel.id('maxparticles-label');
  let maxParticlesSlider = createSlider(10, 1000, params.maxParticles, 1);
  maxParticlesSlider.id('maxparticles-slider');
  maxParticlesSlider.input(function() {
    params.maxParticles = parseFloat(this.value());
    select('#maxparticles-label').html('Max Particles: ' + params.maxParticles);
  });
  panel.child(maxParticlesLabel);
  panel.child(maxParticlesSlider);

  // Drawing mode selector
  let modeSelector = createSelect();
  modeSelector.id('drawing-mode');
  modeSelector.option('Add Particles', 0);
  modeSelector.option('Add Walls', 1);
  modeSelector.option('Erase Walls', 2);
  modeSelector.option('Chain Mode', 3);
  modeSelector.value(params.drawingMode);
  modeSelector.changed(function() {
    params.drawingMode = parseInt(this.value());
  });
  let modeLabel = createP('Drawing Mode: ');
  modeLabel.child(modeSelector);
  panel.child(modeLabel);

  // Chain length slider (visible only in chain mode)
  let chainLengthLabel = createP('Chain Length: ' + params.chainLength);
  chainLengthLabel.id('chainLength-label');
  let chainLengthSlider = createSlider(10, 100, params.chainLength, 1);
  chainLengthSlider.id('chainLength-slider');
  chainLengthSlider.input(function() {
    params.chainLength = parseFloat(this.value());
    select('#chainLength-label').html('Chain Length: ' + params.chainLength);
  });
  panel.child(chainLengthLabel);
  panel.child(chainLengthSlider);

  // Chain strength slider (visible only in chain mode)
  let chainStrengthLabel = createP('Chain Strength: ' + params.chainStrength);
  chainStrengthLabel.id('chainStrength-label');
  let chainStrengthSlider = createSlider(0.01, 2, params.chainStrength, 0.01);
  chainStrengthSlider.id('chainStrength-slider');
  chainStrengthSlider.input(function() {
    params.chainStrength = parseFloat(this.value());
    select('#chainStrength-label').html('Chain Strength: ' + params.chainStrength.toFixed(2));
  });
  panel.child(chainStrengthLabel);
  panel.child(chainStrengthSlider);

  // Chain damping slider (visible only in chain mode)
  let chainDampingLabel = createP('Chain Damping: ' + params.chainDamping);
  chainDampingLabel.id('chainDamping-label');
  let chainDampingSlider = createSlider(0, 0.5, params.chainDamping, 0.01);
  chainDampingSlider.id('chainDamping-slider');
  chainDampingSlider.input(function() {
    params.chainDamping = parseFloat(this.value());
    select('#chainDamping-label').html('Chain Damping: ' + params.chainDamping.toFixed(2));
  });
  panel.child(chainDampingLabel);
  panel.child(chainDampingSlider);

  // Wall thickness slider
  let wallThicknessLabel = createP('Wall Thickness: ' + params.wallThickness);
  wallThicknessLabel.id('wallthickness-label');
  let wallThicknessSlider = createSlider(5, 30, params.wallThickness, 1);
  wallThicknessSlider.id('wallthickness-slider');
  wallThicknessSlider.input(function() {
    params.wallThickness = parseFloat(this.value());
    select('#wallthickness-label').html('Wall Thickness: ' + params.wallThickness);
  });
  panel.child(wallThicknessLabel);
  panel.child(wallThicknessSlider);

  // Collision overlap factor slider
  let overlapLabel = createP('Collision Overlap: ' + params.collisionOverlapFactor);
  overlapLabel.id('overlap-label');
  let overlapSlider = createSlider(0.1, 1.0, params.collisionOverlapFactor, 0.01);
  overlapSlider.id('overlap-slider');
  overlapSlider.input(function() {
    params.collisionOverlapFactor = parseFloat(this.value());
    select('#overlap-label').html('Collision Overlap: ' + params.collisionOverlapFactor.toFixed(2));
  });
  panel.child(overlapLabel);
  panel.child(overlapSlider);

  // Restitution (bounciness) slider
  let restitutionLabel = createP('Restitution: ' + params.restitution);
  restitutionLabel.id('restitution-label');
  let restitutionSlider = createSlider(0, 1, params.restitution, 0.01);
  restitutionSlider.id('restitution-slider');
  restitutionSlider.input(function() {
    params.restitution = parseFloat(this.value());
    select('#restitution-label').html('Restitution: ' + params.restitution.toFixed(2));
  });
  panel.child(restitutionLabel);
  panel.child(restitutionSlider);

  // Reset button for particles and walls
  let resetAllButton = createButton('Reset All');
  resetAllButton.mousePressed(function() {
    particles = [];
    walls = [];
    chains = [];
    lastChainParticle = null;
    // Add a few initial particles
    for (let i = 0; i < 5; i++) {
      particles.push(new Particle(random(width), random(100)));
    }
  });
  panel.child(resetAllButton);

  // Reset particles button
  let resetParticlesButton = createButton('Reset Particles');
  resetParticlesButton.mousePressed(function() {
    particles = [];
    chains = [];
    lastChainParticle = null;
    // Add a few initial particles
    for (let i = 0; i < 5; i++) {
      particles.push(new Particle(random(width), random(100)));
    }
  });
  panel.child(resetParticlesButton);
}

// Handle window resizing
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  // Update the control panel max-height when window is resized
  select('#control-panel').style('max-height', (windowHeight/2) + 'px');
}