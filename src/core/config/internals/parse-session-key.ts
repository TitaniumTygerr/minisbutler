const KEY_BYTES = 32;

export const parseSessionKey = (value: string, onProblem: (message: string) => void): Buffer => {
  // Une clé vide est déjà signalée comme manquante : pas besoin d'un second message.
  if (value !== "" && !/^[0-9a-fA-F]{64}$/.test(value)) {
    onProblem(`SESSION_KEY doit faire ${KEY_BYTES} octets en hexadécimal (openssl rand -hex 32)`);
  }
  return Buffer.from(value, "hex");
};
