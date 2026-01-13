//* type EventKeys = `on${Capitalize<string>}`; //inforces naming practices
//* tuple
//* type NonNullish<T> = T extends null | undefined ? never : T; //returns never(which will be erased) or the type

//* Rescursive Types
//* type Tree<T> = {
//*   value?: T;
//*   children?: Tree<T>[];
//* };
//*
//* type LeafValues<T> = T extends { children: infer C }
//*   ? C extends Tree<infer _>[]
//*     ? C[number] extends infer Child
//*       ? LeafValues<Child>
//*       : never
//*     : never
//*   : T extends { value: infer Leaf }
//*   ? Leaf
//*   : never;

//* nestjs comparison
//* Game objects = domain models
//* Physics engine = business logic
//* Environment = external input / infrastructure
//* Main loop = orchestrator / controller

/** JS Lables like in assembly
   outerLoop: for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (i === 1 && j === 1) {
        console.log("Breaking all the way out");
        break outerLoop; // Exits both loops
      }
      console.log(`i: ${i}, j: ${j}`);
    }
  }
 */

// use generators to yeild system process
// example: function* functionName(){}

// gpt
function handleObjectCollisions(bodies: RigidBody2D<Circle>[]) {
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const A = bodies[i];
      const B = bodies[j];

      const dx = B.shape.x - A.shape.x;
      const dy = B.shape.y - A.shape.y;

      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = A.shape.radius + B.shape.radius;

      // --- No collision ---
      if (dist >= minDist) continue;

      // --- Normalize collision normal ---
      const nx = dx / dist;
      const ny = dy / dist;

      // --- Push circles apart to remove overlap ---
      const overlap = minDist - dist;

      A.shape.x -= nx * overlap * 0.5;
      A.shape.y -= ny * overlap * 0.5;

      B.shape.x += nx * overlap * 0.5;
      B.shape.y += ny * overlap * 0.5;

      // --- Bounce velocities (simple elastic collision) ---
      const rvx = B.velocity.x - A.velocity.x;
      const rvy = B.velocity.y - A.velocity.y;

      const impactSpeed = rvx * nx + rvy * ny;
      if (impactSpeed > 0) continue; // moving apart already

      const bounce = 1.0; // restitution (1 = full bounce)

      const impulse = (-(1 + bounce) * impactSpeed) / 2;

      // Apply impulse
      A.velocity.x -= impulse * nx;
      A.velocity.y -= impulse * ny;

      B.velocity.x += impulse * nx;
      B.velocity.y += impulse * ny;
    }
  }
}
