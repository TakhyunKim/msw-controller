import { HttpMethods } from "msw";

import { PresetStorage } from "./presetStorage";
import { HttpWithPresetHandler } from "./HttpWithPresetHandler";

import type {
  PathParams,
  DefaultBodyType,
  Path,
  RequestHandlerOptions,
  HttpResponseResolver,
} from "msw";

export type HttpRequestHandler = <
  Params extends PathParams<keyof Params> = PathParams,
  RequestBodyType extends DefaultBodyType = DefaultBodyType,
  // Response body type MUST be undefined by default.
  // This is how we can distinguish between a handler that
  // returns plain "Response" and the one returning "HttpResponse"
  // to enforce a stricter response body type.
  ResponseBodyType extends DefaultBodyType = undefined,
  RequestPath extends Path = Path
>(
  path: RequestPath,
  resolver: HttpResponseResolver<Params, RequestBodyType, ResponseBodyType>,
  options?: RequestHandlerOptions
) => HttpWithPresetHandler<ResponseBodyType>;

export const presetStorage = new PresetStorage();

function createHttpHandler<Method extends HttpMethods>(
  method: Method
): HttpRequestHandler {
  return (path, resolver, options = {}) => {
    return new HttpWithPresetHandler(
      method,
      path,
      presetStorage,
      resolver,
      options
    );
  };
}

export const http = {
  head: createHttpHandler(HttpMethods.HEAD),
  get: createHttpHandler(HttpMethods.GET),
  post: createHttpHandler(HttpMethods.POST),
  put: createHttpHandler(HttpMethods.PUT),
  delete: createHttpHandler(HttpMethods.DELETE),
  patch: createHttpHandler(HttpMethods.PATCH),
  options: createHttpHandler(HttpMethods.OPTIONS),
};
