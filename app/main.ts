import { createInterface } from "readline";
// Necessary for path related needs like process.env.PATH and delimiter
import path from "path";
import fs from "fs";
import { execFile } from "child_process";

const rl= createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Built in Commands - commandname, function reference
const builtIn = new Map <string, (args: string[]) => void>([
  ["exit", exitCommand],
  ["echo", echoCommand],
  ["type", typeCommand]
]);

// Prepare to store any external command paths that were found
const externalCache = new Map<string,(args: string[]) => void>();

// TODO: Uncomment the code below to pass the first stage
(function prompt(){
  rl.question("$ ", (answer) => {
    const [command, ...rest] = answer.toLowerCase().trim().split(' ');
    if(builtIn.has(command)){
      builtIn.get(command)(rest);
    }else{
      // passing this program as a callback
      executeProgram([command, ...rest], prompt);
    }
    prompt();
  });
})();

// -------- Command Implementations  -------
// Command - EXIT
function exitCommand(args: string[]): void {
  rl.close();
  process.exit(0);
}

// Command - ECHO
function echoCommand(args: string[]): void {
  console.log(...args);
}

// Command that checks Commands - TYPE
function typeCommand(args: string[]): void {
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
  const fullPath = findExecutableInPath(command);
    if (fullPath) {
      console.log(`${command} is ${fullPath}`);
    } else {
      // Not found in any dir
      console.log(`${command}: not found`);
    }
}

// Run programs in shell
function executeProgram(args: string[], callback: () => void): void {
  const command = args[0];
  const commandArgs = args.slice(1);
  const fullPath = findExecutableInPath(command);
  if (fullPath) {
    execFile(fullPath, commandArgs, (error, stdout, stderr) => {
      if (error) {
        process.stderr.write(stderr);
      }
      if (stderr) {
        process.stderr.write(stderr);
      }
      if (stdout) {
        const needsDrain = !process.stdout.write(stdout);
        if (needsDrain) {
          process.stdout.once('drain', callback);
        } else {
          callback();
        }
      } else {
        callback();
      }
    });
  } else {
    console.log(`${command}: command not found`);
    callback();
  }
}

// -------- Helper functions ----------
// Search for executable in PATH, returns full path or null
function findExecutableInPath(command: string): string | null {
  if (externalCache.has(command)) {
    return externalCache.get(command);
  }
  // Search through PATH directories
  const pathDirs = process.env.PATH.split(path.delimiter);
  for (const dir of pathDirs) {
    const fullPath = path.join(dir, command);
    try {
      fs.accessSync(fullPath, fs.constants.X_OK);
      //Exists and executable
      externalCache.set(command, fullPath);
      return fullPath;
    } catch (err) {
      // File doesn't exist/not executable, continue to next dir
      continue;
    }
  }
  // Not found in any dir
  return null;
}
