import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

function readHiddenPassword() {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) return reject(new Error("Run this command in an interactive terminal."));
    process.stdout.write("Admin password (12+ characters): ");
    process.stdin.setRawMode(true);
    process.stdin.resume();
    let password = "";
    const onData = (key) => {
      if (key === "\u0003") { process.stdin.setRawMode(false); process.stdin.removeListener("data", onData); reject(new Error("Cancelled.")); return; }
      if (key === "\r" || key === "\n") { process.stdin.setRawMode(false); process.stdin.removeListener("data", onData); process.stdout.write("\n"); resolve(password); return; }
      if (key === "\u007f" || key === "\b") { password = password.slice(0, -1); return; }
      password += key;
    };
    process.stdin.on("data", onData);
  });
}

try {
  const password = await readHiddenPassword();
  if (password.length < 12) throw new Error("Use a password with at least 12 characters.");
  const salt = randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 32);
  console.log(`ADMIN_PASSWORD_HASH=${salt}:${hash.toString("hex")}`);
  console.log(`SESSION_SECRET=${randomBytes(48).toString("base64url")}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Could not generate credentials.");
  process.exitCode = 1;
}
