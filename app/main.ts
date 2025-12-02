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
const builtIns = new Map <string, (args: string[]) => void>([
  ["exit", exitCommand],
  ["echo", echoCommand],
  ["type", typeCommand]
]);

// Prepare to store any external command paths that were found
const externalCache = new Map<string, string>();

// TODO: Uncomment the code below to pass the first stage
(function prompt(){
  rl.question("$ ", (answer) => {
    const [command, ...rest] = answer.trim().split(/\s+/);
    const builtIn = builtIns.get(command.toLowerCase())
    if(builtIn){
      builtIn(rest);
      prompt();
    }else{
      // passing this program as a callback
      executeProgram([command, ...rest], prompt);
    }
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
  if(builtIns.has(command)){
    console.log(`${command} is a shell builtin`);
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
    rl.pause();
    execFile(command, commandArgs, (error, stdout, stderr) => {
      if (error) {
        process.stderr.write(stderr);
      }
      if (stderr) {
        process.stderr.write(stderr);
      }
      if (stdout) {
        process.stdout.write(stdout);
      }
      rl.resume();
      callback();
    });
  } else {
    console.log(`${command}: command not found`);
    callback();
  }
}

// -------- Helper functions ----------
// Search for executable in PATH, returns full path or null
function findExecutableInPath(command: string): string | undefined {
  if (externalCache.has(command)) {
    return externalCache.get(command);
  }
  // Search through PATH directories
  const pathDirs = process.env.PATH?.split(path.delimiter);
  if (pathDirs) {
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
  }
  // Not found in any dir
}
