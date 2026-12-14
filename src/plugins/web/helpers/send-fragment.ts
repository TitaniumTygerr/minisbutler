import type { FastifyReply } from "fastify";
import type { VNode } from "preact";
import { render } from "preact-render-to-string";

export const sendFragment = (reply: FastifyReply, fragment: VNode): FastifyReply =>
  reply.type("text/html; charset=utf-8").send(render(fragment));
