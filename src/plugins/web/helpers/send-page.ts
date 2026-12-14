import type { FastifyReply } from "fastify";
import type { VNode } from "preact";
import { render } from "preact-render-to-string";

export const sendPage = (reply: FastifyReply, page: VNode): FastifyReply =>
  reply.type("text/html; charset=utf-8").send(`<!doctype html>${render(page)}`);
