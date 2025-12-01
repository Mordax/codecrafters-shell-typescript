import { createInterface } from "readline";

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Built in Commands - commandname, function reference
const builtIn = new Map([
  ["exit", exitCommand],
  ["echo", echoCommand],
  ["type", typeCommand]
]);

// TODO: Uncomment the code below to pass the first stage
(function prompt(){
  rl.question("$ ", (answer) => {
    const [command, ...rest] = answer.toLowerCase().trim().split(' ');
    if(builtIn.has(command)){
      builtIn.get(command)(rest);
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

// Command - ECHO
function echoCommand(args) {
  console.log(...args);
}

// Command that checks Commands - TYPE
function typeCommand(args) {
  const command = args[0];
  if(builtIn.has(command)){
    console.log(`${command} is a shell builtin`);
  } else {
    console.log(`${command}: not found`);
  }
}
