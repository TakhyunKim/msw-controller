/* eslint-disable @typescript-eslint/no-explicit-any */
import { HttpResponse, HttpHandler } from "msw";

import type {
  DefaultBodyType,
  JsonBodyType,
  Path,
  PathParams,
  RequestHandlerOptions,
  ResponseResolver,
  HttpMethods,
} from "msw";
import type { UserPreset } from "./types";
import type { PresetStorage } from "./presetStorage";

type HttpRequestResolverExtras<Params extends PathParams> = {
  params: Params;
  cookies: Record<string, string>;
};

export class HttpWithPresetHandler<
  T extends DefaultBodyType
> extends HttpHandler {
  #method: HttpMethods;
  #path: Path;
  #resolver: ResponseResolver<HttpRequestResolverExtras<any>, any, any>;
  #options?: RequestHandlerOptions;
  #presetStorage: PresetStorage;

  constructor(
    method: HttpMethods,
    path: Path,
    presetStorage: PresetStorage,
    resolver: ResponseResolver<HttpRequestResolverExtras<any>, any, any>,
    options?: RequestHandlerOptions
  ) {
    super(method, path, resolver, options);

    this.#method = method;
    this.#path = path;
    this.#resolver = resolver;
    this.#options = options;
    this.#presetStorage = presetStorage;
  }

  presets = (presets: UserPreset<T>[]) => {
    const originalHttpHandler = new HttpHandler(
      this.#method,
      this.#path,
      this.#resolver,
      this.#options
    );

    if (presets.length === 0) {
      return originalHttpHandler;
    }

    const presetsWithKey = presets.map((preset, index) => ({
      ...preset,
      key: `${this.#method}-${this.#path}-${index}`,
    }));

    this.#presetStorage.initialize({
      method: this.#method,
      path: this.#path,
      presets: presetsWithKey,
    });

    const presetResolver: ResponseResolver<
      HttpRequestResolverExtras<any>,
      any,
      any
    > = async (info) => {
      const methodKey = this.#method.toLowerCase() as Lowercase<HttpMethods>;
      const presetStorage = this.#presetStorage.getSnapshot();
      const selectedPreset = presetStorage[methodKey].get(
        this.#path.toString()
      )?.selectedPreset;

      if (selectedPreset) {
        return HttpResponse.json(selectedPreset.response as JsonBodyType, {
          status: selectedPreset.status,
        });
      }

      return this.#resolver(info);
    };

    return new HttpHandler(
      this.#method,
      this.#path,
      presetResolver,
      this.#options
    );
  };
}
