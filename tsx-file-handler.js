import { execSync } from "child_process";

export default function (source) {
  const callback = this.async();

  // Define the TypeScript command with desired options
  //   const tscCommand = `tsc --jsx preserve -t es2020 --outDir dist --noEmit false ${this.resourcePath}`;
  const tscCommand = `tsc`;

  try {
    // Execute the command synchronously
    execSync(tscCommand, { stdio: "inherit" });

    // Since `tsc` emits files directly, return the original source without modifying it
    callback(null, source);
  } catch (error) {
    callback(error);
  }
}
