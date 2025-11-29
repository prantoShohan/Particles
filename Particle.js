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
    this.isSelected = false; // Track if this particle is selected for edge creation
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

      // Apply damping to reduce oscillations - INCREASED for realistic ground behavior
      let damping = createVector(-this.vel.x * params.dampingFactor * 2, -this.vel.y * params.dampingFactor * 3); // Extra damping for Y direction

      // Combine forces
      let totalForce = p5.Vector.add(force, damping);
      this.applyForce(totalForce);
    }
    // Top boundary
    else if (this.pos.y - this.size/2 < 0) {
      // Apply downward spring force based on how much the particle is overlapping
      let overlap = 0 - (this.pos.y - this.size/2);
      let force = createVector(0, params.springConstant * overlap * 10); // Strong downward force

      // Apply damping to reduce oscillations - INCREASED for realistic ground behavior
      let damping = createVector(-this.vel.x * params.dampingFactor * 2, -this.vel.y * params.dampingFactor * 3); // Extra damping for Y direction

      // Combine forces
      let totalForce = p5.Vector.add(force, damping);
      this.applyForce(totalForce);
    }

    // Right boundary
    if (this.pos.x + this.size/2 > width) {
      // Apply leftward spring force based on how much the particle is overlapping
      let overlap = (this.pos.x + this.size/2) - width;
      let force = createVector(-params.springConstant * overlap * 10, 0); // Strong leftward force

      // Apply damping to reduce oscillations - INCREASED for realistic ground behavior
      let damping = createVector(-this.vel.x * params.dampingFactor * 3, -this.vel.y * params.dampingFactor * 2); // Extra damping for X direction

      // Combine forces
      let totalForce = p5.Vector.add(force, damping);
      this.applyForce(totalForce);
    }
    // Left boundary
    else if (this.pos.x - this.size/2 < 0) {
      // Apply rightward spring force based on how much the particle is overlapping
      let overlap = 0 - (this.pos.x - this.size/2);
      let force = createVector(params.springConstant * overlap * 10, 0); // Strong rightward force

      // Apply damping to reduce oscillations - INCREASED for realistic ground behavior
      let damping = createVector(-this.vel.x * params.dampingFactor * 3, -this.vel.y * params.dampingFactor * 2); // Extra damping for X direction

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

    // Highlight selected particle
    if (this.isSelected) {
      stroke(255, 255, 0, 200); // Yellow highlight for selected particles
      strokeWeight(2);
      noFill();
      ellipse(this.pos.x, this.pos.y, this.size * 1.5); // Slightly larger circle for highlight
    }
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