import { execFileSync } from "node:child_process";
import concurrently from "concurrently";
import { services } from "./services.js";
const mode = process.argv[2];
if (mode === "build") {
  for (const [dir] of services)
    execFileSync("vite", ["build", dir], { stdio: "inherit" });
} else {
  const { result } = concurrently(
    services.map(([dir]) => ({
      name: dir,
      command: "vite " + mode + " " + dir,
    })),
    { killOthersOn: ["failure", "success"] },
  );
  await result.catch(() => {
    process.exitCode = 1;
  });
}
