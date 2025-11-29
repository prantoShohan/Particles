// Global variables
let particles = [];
let walls = []; // Array to store walls
let edges = []; // Array to store edges between particles
let mouseIsPressed = false;
let mouseCreationInterval;
let selectedParticle = null; // Track selected particle for edge creation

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
  dampingFactor: 0.3, // Damping factor to reduce oscillations - Increased for realistic ground behavior
  drawingMode: 0, // 0 = particles, 1 = walls, 2 = erase, 3 = create edges
  wallThickness: 10 // Thickness of walls
};

function setup() {
  createCanvas(windowWidth, windowHeight);
  // Create initial particles for visual interest at the top of the screen
  for (let i = 0; i < 5; i++) {
    particles.push(new Particle(random(width), 50));
  }

  // Create the control panel
  createControlPanel();

  // Add event listener for drawing mode changes to properly deselect particles
  select('#drawing-mode').changed(function() {
    // Deselect any currently selected particle when changing modes
    if (selectedParticle) {
      selectedParticle.isSelected = false;
      selectedParticle = null;
    }
    params.drawingMode = parseInt(this.value());
  });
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

  // Update and apply forces for edges
  for (let i = 0; i < edges.length; i++) {
    edges[i].applySpringForce();
  }
  
  // Display edges
  for (let i = 0; i < edges.length; i++) {
    edges[i].display();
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
      } else if (params.drawingMode === 3) { // Create Edges mode
        mouseIsPressed = true;
        // Find the closest particle to the mouse position
        let closestParticle = null;
        let minDist = Infinity;

        for (let i = 0; i < particles.length; i++) {
          let dist = dist(mouseX, mouseY, particles[i].pos.x, particles[i].pos.y);
          if (dist < minDist && dist < 20) { // Only if within 20 pixels
            minDist = dist;
            closestParticle = particles[i];
          }
        }

        if (closestParticle) {
          if (selectedParticle === null) {
            // First click - select this particle
            selectedParticle = closestParticle;
            selectedParticle.isSelected = true; // Set visual selection
          } else if (selectedParticle !== closestParticle) {
            // Second click on different particle - create edge
            // Check if an edge already exists between these particles
            let edgeExists = false;
            for (let i = 0; i < edges.length; i++) {
              if ((edges[i].p1 === selectedParticle && edges[i].p2 === closestParticle) ||
                  (edges[i].p1 === closestParticle && edges[i].p2 === selectedParticle)) {
                edgeExists = true;
                break;
              }
            }

            // Only create edge if it doesn't already exist
            if (!edgeExists) {
              edges.push(new Edge(selectedParticle, closestParticle));
            }

            // Deselect the previous particle and reset selection
            selectedParticle.isSelected = false;
            selectedParticle = null;
          } else {
            // Clicked same particle twice - deselect
            selectedParticle.isSelected = false;
            selectedParticle = null;
          }
        }
      }
    }
  }
}

// Stop creating particles or walls when mouse is released
function mouseReleased() {
  mouseIsPressed = false;
  clearInterval(mouseCreationInterval);

  // Clear selection when releasing mouse if not in edge mode
  if (params.drawingMode !== 3 && selectedParticle) {
    selectedParticle.isSelected = false;
    selectedParticle = null;
  }
}

// Handle window resizing
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  // Update the control panel max-height when window is resized
  select('#control-panel').style('max-height', (windowHeight/2) + 'px');
}