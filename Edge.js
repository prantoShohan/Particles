// Edge class to connect particles
class Edge {
  constructor(p1, p2) {
    this.p1 = p1; // First particle
    this.p2 = p2; // Second particle
    this.restLength = p5.Vector.dist(p1.pos, p2.pos); // Initial distance as rest length
  }
  
  display() {
    // Draw the edge as a line connecting the two particles
    stroke(200, 200, 255, 150); // Light blue line
    strokeWeight(1);
    line(this.p1.pos.x, this.p1.pos.y, this.p2.pos.x, this.p2.pos.y);
  }
  
  // Apply spring force between connected particles
  applySpringForce() {
    // Calculate distance vector between particles
    let delta = p5.Vector.sub(this.p2.pos, this.p1.pos);
    let distance = delta.mag();
    
    // Avoid division by zero
    if (distance < 0.01) return;
    
    delta.normalize();
    
    // Calculate spring force: F = -k * (distance - restLength)
    let extension = distance - this.restLength;
    let k = 0.2; // Spring constant
    let forceMagnitude = -k * extension;
    let springForce = p5.Vector.mult(delta, forceMagnitude);
    
    // Apply forces to particles (equal and opposite)
    this.p1.applyForce(springForce);
    this.p2.applyForce(springForce.mult(-1));
  }
}