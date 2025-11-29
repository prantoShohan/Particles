// Wall class - subclass of Particle (though it has infinite mass so it doesn't move)
class Wall extends Particle {
  constructor(x, y) {
    // Call parent constructor with dummy values that will be overridden
    super(x, y);
    this.pos = createVector(x, y);
    // Use a circular wall with configurable radius
    this.radius = params.wallThickness; // Radius based on wall thickness parameter
    this.color = color(150, 150, 200); // Different color for walls
    // Walls have infinite mass to keep them anchored and non-moving
    this.mass = Infinity; // An infinite mass makes the wall completely static
  }

  display() {
    fill(this.color);
    noStroke();
    ellipse(this.pos.x, this.pos.y, this.radius * 2); // Diameter = 2 * radius
  }

  // Function to check collision with a particle using impulse-based physics for circular walls
  checkCollision(particle) {
    // Calculate distance between particle and wall centers
    let distance = p5.Vector.dist(this.pos, particle.pos);

    // Check if collision occurs (distance < sum of radii)
    if (distance < (this.radius + particle.collisionRadius)) {
      // Calculate collision normal (vector from wall center to particle)
      let collisionNormal = p5.Vector.sub(particle.pos, this.pos);
      collisionNormal.normalize(); // Normalize to unit vector

      // Calculate relative velocity (wall velocity is zero, so it's just particle velocity)
      let relativeVelocity = p5.Vector.sub(particle.vel, createVector(0, 0));
      let velAlongNormal = p5.Vector.dot(relativeVelocity, collisionNormal);

      // Don't resolve if velocities are separating (particles moving apart)
      if (velAlongNormal > 0) return false;

      // Calculate impulse magnitude using the standard collision formula
      // Since the wall has infinite mass, the formula simplifies
      // j = -(1 + e) * v_rel · n / (1/m1 + 1/m2), where m2 = Infinity, so 1/m2 = 0
      let e = params.restitution; // coefficient of restitution
      let j = -(1 + e) * velAlongNormal; // This becomes j = -(1 + e) * velAlongNormal * m1
      j *= particle.mass; // Multiply by particle mass

      // Apply impulse to change particle velocity
      let impulse = p5.Vector.mult(collisionNormal, j);
      particle.vel.add(p5.Vector.div(impulse, particle.mass)); // Add the velocity change

      // Position correction to prevent sticking - move particle outside the wall
      let minDistance = this.radius + particle.collisionRadius;
      let overlap = minDistance - distance;
      if (overlap > 0) {
        let correction = p5.Vector.mult(collisionNormal, overlap);
        particle.pos.add(correction);
      }

      return true;
    }
    return false;
  }
}