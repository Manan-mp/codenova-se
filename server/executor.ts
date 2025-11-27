import { spawn, ChildProcess } from "child_process";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

interface ExecutionResult {
  output: string;
  error: string;
  executionTime: number;
}

const TIMEOUT_MS = 10000; // 10 seconds max execution time

async function runWithTimeout(
  command: string,
  args: string[],
  timeout: number
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve, reject) => {
    let stdout = "";
    let stderr = "";
    let killed = false;

    const childProcess: ChildProcess = spawn(command, args, {
      timeout,
      env: { ...process.env, PATH: process.env.PATH },
    });

    childProcess.stdout?.on("data", (data: Buffer) => {
      stdout += data.toString();
      // Limit output size
      if (stdout.length > 50000) {
        stdout = stdout.substring(0, 50000) + "\n[Output truncated...]";
        childProcess.kill();
        killed = true;
      }
    });

    childProcess.stderr?.on("data", (data: Buffer) => {
      stderr += data.toString();
      if (stderr.length > 10000) {
        stderr = stderr.substring(0, 10000) + "\n[Error output truncated...]";
      }
    });

    childProcess.on("close", (code: number | null) => {
      resolve({
        stdout,
        stderr,
        exitCode: code || 0,
      });
    });

    childProcess.on("error", (err: Error) => {
      reject(err);
    });

    // Force kill after timeout
    setTimeout(() => {
      if (!killed) {
        childProcess.kill("SIGKILL");
        reject(new Error("Execution timed out"));
      }
    }, timeout);
  });
}

async function executeJavaScript(code: string): Promise<ExecutionResult> {
  const startTime = Date.now();
  const tempFile = path.join(os.tmpdir(), `codenova_${Date.now()}.js`);

  try {
    // Wrap code to capture console output
    const wrappedCode = `
const __originalLog = console.log;
const __output = [];
console.log = (...args) => {
  __output.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' '));
};
try {
  ${code}
} catch (e) {
  console.error(e.message);
}
__originalLog(__output.join('\\n'));
`;

    fs.writeFileSync(tempFile, wrappedCode);

    const result = await runWithTimeout("node", [tempFile], TIMEOUT_MS);
    const executionTime = Date.now() - startTime;

    return {
      output: result.stdout.trim(),
      error: result.stderr.trim(),
      executionTime,
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Execution failed";
    return {
      output: "",
      error: errorMessage,
      executionTime: Date.now() - startTime,
    };
  } finally {
    try {
      fs.unlinkSync(tempFile);
    } catch {}
  }
}

async function executePython(code: string): Promise<ExecutionResult> {
  const startTime = Date.now();
  const tempFile = path.join(os.tmpdir(), `codenova_${Date.now()}.py`);

  try {
    fs.writeFileSync(tempFile, code);

    const result = await runWithTimeout("python3", [tempFile], TIMEOUT_MS);
    const executionTime = Date.now() - startTime;

    return {
      output: result.stdout.trim(),
      error: result.stderr.trim(),
      executionTime,
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Execution failed";
    return {
      output: "",
      error: errorMessage,
      executionTime: Date.now() - startTime,
    };
  } finally {
    try {
      fs.unlinkSync(tempFile);
    } catch {}
  }
}

async function executeCpp(code: string): Promise<ExecutionResult> {
  const startTime = Date.now();
  const tempDir = os.tmpdir();
  const baseName = `codenova_${Date.now()}`;
  const sourceFile = path.join(tempDir, `${baseName}.cpp`);
  const outputFile = path.join(tempDir, baseName);

  try {
    fs.writeFileSync(sourceFile, code);

    // Compile
    const compileResult = await runWithTimeout(
      "g++",
      ["-o", outputFile, sourceFile, "-std=c++17"],
      TIMEOUT_MS
    );

    if (compileResult.stderr && compileResult.exitCode !== 0) {
      return {
        output: "",
        error: `Compilation Error:\n${compileResult.stderr}`,
        executionTime: Date.now() - startTime,
      };
    }

    // Execute
    const runResult = await runWithTimeout(outputFile, [], TIMEOUT_MS);
    const executionTime = Date.now() - startTime;

    return {
      output: runResult.stdout.trim(),
      error: runResult.stderr.trim(),
      executionTime,
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Execution failed";
    return {
      output: "",
      error: errorMessage,
      executionTime: Date.now() - startTime,
    };
  } finally {
    try {
      fs.unlinkSync(sourceFile);
      fs.unlinkSync(outputFile);
    } catch {}
  }
}

export async function executeCode(
  code: string,
  language: string
): Promise<ExecutionResult> {
  switch (language.toLowerCase()) {
    case "javascript":
    case "js":
      return executeJavaScript(code);
    case "python":
    case "py":
      return executePython(code);
    case "cpp":
    case "c++":
      return executeCpp(code);
    default:
      return {
        output: "",
        error: `Language "${language}" is not supported. Supported languages: JavaScript, Python, C++`,
        executionTime: 0,
      };
  }
}
