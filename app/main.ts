import { createInterface } from "readline";
// Necessary for path related needs like process.env.PATH and delimiter
import path from "path";
import fs from "fs";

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

// Prepare to store any external command paths that were found
const externalCache = new Map();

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
  if(!args[0]) {
    console.log("type: missing argument");
    return;
  }
  if(builtIn.has(command)){
    console.log(`${command} is a shell builtin`);
    return;
  }
  // Bypass checking directories again by checking the cache
  if(externalCache.has(command)){
    const ex = externalCache.get(command);
    console.log(`${command} is ${ex}`);
    return;
  }
  // Start checking if theres an executable program like ls in path
  const pathDirs = process.env.PATH.split(path.delimiter);
  for (const dir of pathDirs){
    const fullPath = path.join(dir, command);
    try {
      fs.accessSync(fullPath, fs.constants.X_OK);
      //Exists and executable
      externalCache.set(command, fullPath);
      console.log(`${command} is ${fullPath}`);
      return;
    } catch (err) {
      // File doesn't exist/not executable, continue to next dir
      continue;
    }
  }
  // Not found in any dir
  console.log(`${command}: not found`);
}
