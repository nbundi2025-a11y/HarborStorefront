import {createRequestHandler} from "react-router";
import * as build from "virtual:react-router/server-build";

const handleRequest = createRequestHandler(build, process.env.NODE_ENV);

export default {
  fetch(request: Request): Promise<Response> {
    return handleRequest(request);
  }
};
