import Dockerode from "dockerode";

const REQUEST_TIMEOUT_MS = 15_000;

export const createDockerClient = (dockerHost: string): Dockerode => {
  const url = new URL(dockerHost);
  if (url.protocol === "unix:") return new Dockerode({ socketPath: url.pathname, timeout: REQUEST_TIMEOUT_MS });

  return new Dockerode({
    host: url.hostname,
    port: Number(url.port) || 2375,
    protocol: url.protocol === "https:" ? "https" : "http",
    timeout: REQUEST_TIMEOUT_MS,
  });
};
