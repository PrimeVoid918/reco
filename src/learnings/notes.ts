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
