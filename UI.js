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
  let dampingSlider = createSlider(0, 1.0, params.dampingFactor, 0.01); // Increased max value for more realistic ground behavior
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
  modeSelector.option('Create Edges', 3);
  modeSelector.value(params.drawingMode);
  modeSelector.changed(function() {
    params.drawingMode = parseInt(this.value());
  });
  let modeLabel = createP('Drawing Mode: ');
  modeLabel.child(modeSelector);
  panel.child(modeLabel);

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
    // Deselect any currently selected particle
    if (selectedParticle) {
      selectedParticle.isSelected = false;
      selectedParticle = null;
    }
    particles = [];
    walls = [];
    edges = [];
    // Add a few initial particles
    for (let i = 0; i < 5; i++) {
      particles.push(new Particle(random(width), random(100)));
    }
  });
  panel.child(resetAllButton);

  // Reset particles button
  let resetParticlesButton = createButton('Reset Particles');
  resetParticlesButton.mousePressed(function() {
    // Deselect any currently selected particle
    if (selectedParticle) {
      selectedParticle.isSelected = false;
      selectedParticle = null;
    }
    particles = [];
    edges = [];
    // Add a few initial particles
    for (let i = 0; i < 5; i++) {
      particles.push(new Particle(random(width), random(100)));
    }
  });
  panel.child(resetParticlesButton);
}