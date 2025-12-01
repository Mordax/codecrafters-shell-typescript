import { createInterface } from "readline";

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Built in Commands - commandname, function reference
const builtIn = new Map([
  ["exit", exitCommand],
]);

// TODO: Uncomment the code below to pass the first stage
(function prompt(){
  rl.question("$ ", (answer) => {
    const command = answer.toLowerCase();
    if(builtIn.has(command)){
      builtIn.get(command)();
    }else{
      console.log(`${answer}: command not found`);
    }
    prompt();
  });
})();

// Command - EXIT
function exitCommand(){
  rl.close();
  process.exit(0);
}