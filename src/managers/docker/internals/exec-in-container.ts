import { PassThrough } from "node:stream";
import type Dockerode from "dockerode";

const EXEC_TIMEOUT_MS = 10_000;

/**
 * Docker multiplexe stdout et stderr par trames : on accumule des Buffer pour
 * ne pas couper un caractère entre deux trames.
 */
export const execInContainer = async (docker: Dockerode, containerName: string, cmd: string[]): Promise<string> => {
  const exec = await docker.getContainer(containerName).exec({ Cmd: cmd, AttachStdout: true, AttachStderr: true });
  const stream = await exec.start({ hijack: true, stdin: false });

  const stdoutChunks: Buffer[] = [];
  const stderrChunks: Buffer[] = [];
  const stdout = new PassThrough().on("data", (chunk: Buffer) => stdoutChunks.push(chunk));
  const stderr = new PassThrough().on("data", (chunk: Buffer) => stderrChunks.push(chunk));
  docker.modem.demuxStream(stream, stdout, stderr);

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      stream.destroy();
      reject(new Error(`Commande trop longue dans ${containerName} : ${cmd.join(" ")}`));
    }, EXEC_TIMEOUT_MS);
    stream.on("end", () => {
      clearTimeout(timer);
      resolve();
    });
    stream.on("error", (err: Error) => {
      clearTimeout(timer);
      reject(err);
    });
  });

  const { ExitCode } = await exec.inspect();
  if (ExitCode !== 0 && ExitCode !== null) {
    const message = Buffer.concat(stderrChunks).toString("utf8").trim();
    throw new Error(`« ${cmd.join(" ")} » a échoué dans ${containerName} (code ${ExitCode})${message ? ` : ${message}` : ""}`);
  }

  return Buffer.concat(stdoutChunks).toString("utf8");
};
