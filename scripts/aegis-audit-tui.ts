import readline from 'node:readline';
import { execSync } from 'node:child_process';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const MENU = `
==================================================
  WHITE CAVES — AEGIS V6.0 AUDIT & FIX TUI
==================================================
  [1] Run Deep Audit (aegis:scan + check:limits)
  [2] Run Typecheck (npm run typecheck)
  [3] Run Verification Gates (aegis:gates)
  [4] Run Production Build (npm run build)
  [5] Exit
==================================================
`;

function runCmd(cmd: string): void {
  console.log(`\n> Executing: ${cmd}\n`);
  try {
    execSync(cmd, { stdio: 'inherit' });
    console.log('\n[PASS] Command completed successfully.\n');
  } catch {
    console.error('\n[FAIL] Command exited with errors.\n');
  }
}

function promptUser(): void {
  console.log(MENU);
  rl.question('Select an option (1-5) and press Enter: ', answer => {
    const choice = answer.trim();
    switch (choice) {
      case '1':
        runCmd('npm --prefix .. run aegis:scan && npm run check:limits');
        promptUser();
        break;
      case '2':
        runCmd('npm run typecheck');
        promptUser();
        break;
      case '3':
        runCmd('npm --prefix .. run aegis:gates');
        promptUser();
        break;
      case '4':
        runCmd('npm run build');
        promptUser();
        break;
      case '5':
      case 'q':
      case 'exit':
        console.log('Exiting AEGIS Audit TUI.');
        rl.close();
        process.exit(0);
        break;
      default:
        console.log(`\nInvalid input "${choice}". Please enter 1-5 and press Enter.`);
        promptUser();
        break;
    }
  });
}

promptUser();
