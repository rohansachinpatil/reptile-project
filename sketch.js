let spine = [];
let segLength = 12;      // Length between spine segments
let spineCount = 50;     // Total spine segments
let t = 0;               // Time for animation
let lastMouseX, lastMouseY;
let speed = 0;           // Movement speed for animation adjustments

function setup() {
  createCanvas(windowWidth, windowHeight);
  stroke(255);
  strokeWeight(1);
  noFill();
  
  // Initialize with a straight spine at the center
  for (let i = 0; i < spineCount; i++) {
    spine.push(createVector(width / 2 - i * segLength, height / 2));
  }
  
  lastMouseX = mouseX;
  lastMouseY = mouseY;
}

function draw() {
  background(0);
  
  // Calculate movement speed
  let dx = mouseX - lastMouseX;
  let dy = mouseY - lastMouseY;
  speed = constrain(sqrt(dx*dx + dy*dy) * 0.1, 0, 5);
  lastMouseX = mouseX;
  lastMouseY = mouseY;
  
  // Animation timers
  t += 0.05 + speed * 0.01; // Speed up animation when moving faster
  
  updateSpine();
  drawSkeleton();
}

function updateSpine() {
  // Smooth follow for head
  let head = spine[0];
  head.x = lerp(head.x, mouseX, 0.1);
  head.y = lerp(head.y, mouseY, 0.1);
  
  // Follow-the-leader segment behavior with subtle sine wave influence
  for (let i = 1; i < spine.length; i++) {
    let target = spine[i - 1];
    let current = spine[i];
    
    // Add lateral sine wave motion based on position in spine and speed
    let waveOffset = sin(t * 2 + i * 0.1) * map(speed, 0, 5, 0.5, 2);
    
    // Calculate direction vector
    let dir = p5.Vector.sub(target, current);
    let angle = dir.heading();
    
    // Apply sine wave to perpendicular direction (reduced effect)
    let perpAngle = angle + HALF_PI;
    let waveX = cos(perpAngle) * waveOffset;
    let waveY = sin(perpAngle) * waveOffset;
    
    // Set segment to proper distance with wave influence
    dir.setMag(segLength);
    let newPos = p5.Vector.sub(target, dir);
    newPos.x += waveX;
    newPos.y += waveY;
    
    spine[i] = newPos;
  }
}

function drawSkeleton() {
  // Main spine
  drawSpine();
  
  // Ribs
  for (let i = 2; i < spine.length - 10; i += 2) {
    drawRib(i);
  }
  
  // Limbs (legs)
  let limbPositions = [
    Math.floor(spine.length * 0.15),  // Front legs
    Math.floor(spine.length * 0.65)   // Back legs
  ];
  
  for (let pos of limbPositions) {
    if (pos < spine.length) {
      drawLimbs(pos);
    }
  }
  
  // Head
  drawHead();
  
  // Tail
  drawTail();
}

function drawSpine() {
  stroke(255);
  strokeWeight(1);
  
  // Draw spine segments
  for (let i = 0; i < spine.length - 1; i++) {
    line(spine[i].x, spine[i].y, spine[i+1].x, spine[i+1].y);
  }
}

function drawRib(index) {
  let base = spine[index];
  let angle = 0;
  
  // Calculate angle perpendicular to spine
  if (index > 0 && index < spine.length - 1) {
    angle = atan2(
      spine[index-1].y - spine[index+1].y,
      spine[index-1].x - spine[index+1].x
    );
  }
  
  stroke(255);
  strokeWeight(1);
  
  // Draw simple straight ribs on both sides
  for (let side of [-1, 1]) {
    let ribLength = 14;
    
    push();
    translate(base.x, base.y);
    rotate(angle + side * HALF_PI);
    line(0, 0, ribLength, 0);
    pop();
  }
}

function drawLimbs(position) {
  let base = spine[position];
  let dirAngle = 0;
  
  // Calculate angle along spine
  if (position > 0 && position < spine.length - 1) {
    dirAngle = atan2(
      spine[position-1].y - spine[position+1].y,
      spine[position-1].x - spine[position+1].x
    );
  }
  
  stroke(255);
  strokeWeight(1);
  
  // Draw left and right limbs
  for (let side of [-1, 1]) {
    // Animation cycle offset by position and side
    let cycleOffset = position * 0.3 + (side > 0 ? PI : 0);
    let walkCycle = sin(t * 3 + cycleOffset) * map(speed, 0, 5, 0.2, 1);
    
    // Limb segments with zigzag pattern as in the reference image
    let upperAngle = dirAngle + side * (PI/2) + walkCycle * 0.3;
    let upperLen = 25;
    
    let x1 = base.x + cos(upperAngle) * upperLen;
    let y1 = base.y + sin(upperAngle) * upperLen;
    
    // Middle segment with sharp angle
    let middleAngle = upperAngle + (side * PI/4);
    let middleLen = 20;
    
    let x2 = x1 + cos(middleAngle) * middleLen;
    let y2 = y1 + sin(middleAngle) * middleLen;
    
    // Draw limb segments
    line(base.x, base.y, x1, y1);
    line(x1, y1, x2, y2);
    
    // Draw claws (fingers)
    drawClaws(x2, y2, middleAngle);
  }
}

function drawClaws(x, y, angle) {
  stroke(255);
  
  // Draw three finger bones radiating outward
  for (let i = -1; i <= 1; i++) {
    let fingerAngle = angle + (i * PI/6);
    let fingerLen = 8;
    
    let fx = x + cos(fingerAngle) * fingerLen;
    let fy = y + sin(fingerAngle) * fingerLen;
    
    line(x, y, fx, fy);
  }
}

function drawHead() {
  if (spine.length < 2) return;
  
  let head = spine[0];
  let neck = spine[1];
  
  // Calculate head direction
  let headAngle = atan2(head.y - neck.y, head.x - neck.x);
  
  stroke(255);
  strokeWeight(1);
  
  push();
  translate(head.x, head.y);
  rotate(headAngle);
  
  // Simple elongated skull shape
  line(0, 0, 12, -3);
  line(12, -3, 16, 0);
  line(16, 0, 12, 3);
  line(12, 3, 0, 0);
  
  // Small details for eye sockets
  line(6, -2, 8, -2);
  line(6, 2, 8, 2);
  
  pop();
}

function drawTail() {
  if (spine.length < 10) return;
  
  // Get the tail segment
  let tailStart = Math.floor(spine.length * 0.8);
  
  stroke(255);
  strokeWeight(1);
  
  // Draw tail backbone
  for (let i = tailStart; i < spine.length - 1; i++) {
    line(spine[i].x, spine[i].y, spine[i+1].x, spine[i+1].y);
    
    // Draw small spikes perpendicular to tail
    if (i % 2 === 0) {
      let angle = atan2(
        spine[i+1].y - spine[i].y,
        spine[i+1].x - spine[i].x
      ) + HALF_PI;
      
      let spikeSize = 5;
      
      push();
      translate(spine[i].x, spine[i].y);
      rotate(angle);
      line(0, 0, 0, -spikeSize);
      pop();
    }
  }
  
  // Tail tip
  let tail = spine[spine.length - 1];
  let tailDir = createVector(
    spine[spine.length - 1].x - spine[spine.length - 2].x,
    spine[spine.length - 1].y - spine[spine.length - 2].y
  ).normalize();
  
  // Simple small spikes at the end of tail
  push();
  translate(tail.x, tail.y);
  rotate(atan2(tailDir.y, tailDir.x));
  
  for (let i = 1; i <= 3; i++) {
    line(0, 0, i * 3, -3);
  }
  
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}