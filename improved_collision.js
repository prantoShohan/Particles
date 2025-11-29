// Alternative implementation: Physics-consistent collision handling
// This would replace the current collision logic with impulse-based physics

// Modified Particle class with more consistent collision handling
class ImprovedParticle {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.mass = params.particleMass;
    this.size = 8;
    this._collisionRadius = params.collisionRadius;
    let colorValue = map(this.mass, 0.1, 5, 100, 255);
    this.color = color(colorValue, colorValue/2, 255 - colorValue);
    this.lifespan = 10000;
  }

  get collisionRadius() {
    return params.collisionRadius;
  }

  applyForce(force) {
    let f = p5.Vector.div(force, this.mass);
    this.acc.add(f);
  }

  update() {
    // Apply gravity force
    let gravity = createVector(0, params.gravity);
    let gravityForce = p5.Vector.mult(gravity, this.mass);
    this.applyForce(gravityForce);

    // Apply friction
    this.vel.x *= (1 - params.friction);

    // Update velocity and position
    this.vel.add(this.acc);
    this.pos.add(this.vel);
    this.acc.mult(0);

    // Handle boundary collisions using impulse-based physics
    this.handleBoundaryCollision();

    this.lifespan -= 1;
  }

  handleBoundaryCollision() {
    // For boundaries, we'll use a high mass "wall" approach
    // Top boundary
    if (this.pos.y - this.size/2 < 0) {
      // Treat the top boundary as a high-mass object at y=0
      let normal = createVector(0, 1); // Normal pointing down (into scene)
      let overlap = 0 - (this.pos.y - this.size/2);
      
      // Calculate impulse based on collision with "infinite mass" wall
      let relativeVelocity = p5.Vector.sub(createVector(0, 0), this.vel); // Wall is stationary
      let velAlongNormal = p5.Vector.dot(relativeVelocity, normal);
      
      if (velAlongNormal > 0) return; // Particles moving away, no collision
      
      // Calculate impulse magnitude
      let impulseMagnitude = -(1 + params.restitution) * velAlongNormal;
      let impulse = p5.Vector.mult(normal, impulseMagnitude);
      
      // Apply impulse to particle (wall doesn't move due to infinite mass)
      // For a wall with infinite mass, the impulse only affects the particle
      this.vel.sub(impulse);
      
      // Correct position to prevent overlap
      this.pos.y = this.size/2 + 0.1; // Add small offset to prevent sticking
    }
    
    // Bottom boundary
    if (this.pos.y + this.size/2 > height) {
      let normal = createVector(0, -1); // Normal pointing up (into scene)
      let overlap = (this.pos.y + this.size/2) - height;
      
      let relativeVelocity = p5.Vector.sub(createVector(0, 0), this.vel);
      let velAlongNormal = p5.Vector.dot(relativeVelocity, normal);
      
      if (velAlongNormal > 0) return; // Moving away
      
      let impulseMagnitude = -(1 + params.restitution) * velAlongNormal;
      let impulse = p5.Vector.mult(normal, impulseMagnitude);
      
      this.vel.sub(impulse);
      
      this.pos.y = height - this.size/2 - 0.1;
    }
    
    // Left boundary
    if (this.pos.x - this.size/2 < 0) {
      let normal = createVector(1, 0); // Normal pointing right (into scene)
      let overlap = 0 - (this.pos.x - this.size/2);
      
      let relativeVelocity = p5.Vector.sub(createVector(0, 0), this.vel);
      let velAlongNormal = p5.Vector.dot(relativeVelocity, normal);
      
      if (velAlongNormal > 0) return; // Moving away
      
      let impulseMagnitude = -(1 + params.restitution) * velAlongNormal;
      let impulse = p5.Vector.mult(normal, impulseMagnitude);
      
      this.vel.sub(impulse);
      
      this.pos.x = this.size/2 + 0.1;
    }
    
    // Right boundary
    if (this.pos.x + this.size/2 > width) {
      let normal = createVector(-1, 0); // Normal pointing left (into scene)
      let overlap = (this.pos.x + this.size/2) - width;
      
      let relativeVelocity = p5.Vector.sub(createVector(0, 0), this.vel);
      let velAlongNormal = p5.Vector.dot(relativeVelocity, normal);
      
      if (velAlongNormal > 0) return; // Moving away
      
      let impulseMagnitude = -(1 + params.restitution) * velAlongNormal;
      let impulse = p5.Vector.mult(normal, impulseMagnitude);
      
      this.vel.sub(impulse);
      
      this.pos.x = width - this.size/2 - 0.1;
    }
  }

  display() {
    noStroke();
    fill(red(this.color), green(this.color), blue(this.color), this.lifespan);
    ellipse(this.pos.x, this.pos.y, this.size);

    stroke(255, 255, 255, 100);
    noFill();
    ellipse(this.pos.x, this.pos.y, this.collisionRadius * 2);
  }

  isDead() {
    return (this.lifespan <= 0);
  }

  // Particle-to-particle collision with more consistent physics
  checkCollision(other) {
    let distance = p5.Vector.dist(this.pos, other.pos);

    if (distance < this.collisionRadius + other.collisionRadius) {
      // Calculate collision normal
      let collisionNormal = p5.Vector.sub(other.pos, this.pos);
      collisionNormal.normalize();

      // Calculate relative velocity
      let relativeVelocity = p5.Vector.sub(other.vel, this.vel);
      let velAlongNormal = p5.Vector.dot(relativeVelocity, collisionNormal);

      // Don't resolve if velocities are separating
      if (velAlongNormal > 0) return;

      // Calculate impulse scalar
      let e = params.restitution; // coefficient of restitution
      let j = -(1 + e) * velAlongNormal;
      j /= 1/this.mass + 1/other.mass;

      // Apply impulse
      let impulse = p5.Vector.mult(collisionNormal, j);
      this.vel.sub(p5.Vector.div(impulse, this.mass));
      other.vel.add(p5.Vector.div(impulse, other.mass));

      // Position correction to prevent sticking
      let percent = 0.2; // Penetration percentage to correct
      let slop = 0.01; // Small separation distance
      let correction = p5.Vector.mult(collisionNormal, (this.collisionRadius + other.collisionRadius - distance + slop) / (1/this.mass + 1/other.mass) * percent);
      
      this.pos.sub(p5.Vector.div(correction, this.mass));
      other.pos.add(p5.Vector.div(correction, other.mass));
    }
  }
}

// Improved Wall class using impulse-based collision
class ImprovedWall {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.size = createVector(params.wallThickness, params.wallThickness);
    this.color = color(150, 150, 200);
    this.mass = 1000000; // Very high mass to simulate static object
  }

  display() {
    fill(this.color);
    noStroke();
    rectMode(CENTER);
    rect(this.pos.x, this.pos.y, this.size.x, this.size.y);
  }

  checkCollision(particle) {
    let halfWallSize = this.size.x / 2;

    // Calculate distance between centers
    let distX = Math.abs(particle.pos.x - this.pos.x);
    let distY = Math.abs(particle.pos.y - this.pos.y);

    // Check if collision occurs using particle's collision radius
    if (distX < (halfWallSize + particle.collisionRadius) && distY < (halfWallSize + particle.collisionRadius)) {
      // Determine the collision normal based on the overlap axis
      let overlapX = (halfWallSize + particle.collisionRadius) - Math.abs(particle.pos.x - this.pos.x);
      let overlapY = (halfWallSize + particle.collisionRadius) - Math.abs(particle.pos.y - this.pos.y);

      let collisionNormal;
      if (overlapX < overlapY) {
        // Collision in X direction
        collisionNormal = createVector(1, 0);
        if (particle.pos.x < this.pos.x) collisionNormal.x = -1;
      } else {
        // Collision in Y direction
        collisionNormal = createVector(0, 1);
        if (particle.pos.y < this.pos.y) collisionNormal.y = -1;
      }

      // Calculate relative velocity (wall velocity is zero)
      let relativeVelocity = p5.Vector.sub(createVector(0, 0), particle.vel);
      let velAlongNormal = p5.Vector.dot(relativeVelocity, collisionNormal);

      // Don't resolve if moving apart
      if (velAlongNormal > 0) return false;

      // Calculate impulse (with wall having very high mass)
      let e = params.restitution;
      let j = -(1 + e) * velAlongNormal;
      // 1/mass_wall approaches 0 for very high mass
      j /= 1/particle.mass + 1/this.mass; 

      // Apply impulse (wall doesn't move significantly)
      let impulse = p5.Vector.mult(collisionNormal, j);
      particle.vel.sub(p5.Vector.div(impulse, particle.mass));

      return true;
    }
    return false;
  }
}