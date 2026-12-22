import {createRequestHandler, RouterContextProvider} from "react-router";
import * as build from "virtual:react-router/server-build";
import {envContext} from "./app/lib/env";

const handleRequest = createRequestHandler(build, process.env.NODE_ENV);

export default {
  async fetch(
    request: Request,
    env: Env,
    executionContext: ExecutionContext,
  ): Promise<Response> {
    const routerContext = new RouterContextProvider();
    routerContext.set(envContext, env);
    routerContext.cache = await caches.open("hydrogen");
    routerContext.waitUntil = executionContext.waitUntil.bind(executionContext);
    return handleRequest(request, routerContext as never);
  },
};
