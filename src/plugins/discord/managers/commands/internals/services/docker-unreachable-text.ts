import { toErrorMessage } from "../../../../../../commons/helpers/to-error-message.ts";

export const dockerUnreachableText = (err: unknown): string =>
  `❌ Docker injoignable : ${toErrorMessage(err)}`;
