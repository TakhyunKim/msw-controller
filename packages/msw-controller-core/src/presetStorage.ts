import type { Path, HttpMethods } from "msw";

import {
  setValueToLocalStorage,
  deleteValueFromLocalStorage,
  getValueFromLocalStorage,
} from "./localStorage";

import type { Preset } from "./types";

export type PresetStateKeyOfHttpMethod = Lowercase<HttpMethods>;
export type PresetStateOfMethod = Map<
  string,
  {
    selectedPreset?: Preset<unknown>;
    options: Preset<unknown>[];
    method: HttpMethods;
    path: string;
  }
>;

export type PresetState = Record<
  PresetStateKeyOfHttpMethod,
  PresetStateOfMethod
> & {
  updatePreset: (
    method: HttpMethods,
    path: string,
    preset: Preset<unknown> | null
  ) => void;
};

export const DEFAULT_PRESET_STATE: PresetState = {
  head: new Map(),
  get: new Map(),
  post: new Map(),
  put: new Map(),
  delete: new Map(),
  patch: new Map(),
  options: new Map(),
  updatePreset: (
    method: HttpMethods,
    path: string,
    preset: Preset<unknown> | null
  ) => {
    console.log("updatePreset", method, path, preset);
    return;
  },
};

class PresetManager {
  private presets: PresetState;

  constructor() {
    this.presets = { ...DEFAULT_PRESET_STATE };
  }

  initialize = ({
    method,
    path,
    presets,
  }: {
    method: HttpMethods;
    path: Path;
    presets: Preset<unknown>[];
  }) => {
    const currentPath = path.toString();
    this.setPresets({ method, path: currentPath, presets });

    const selectedPreset = getValueFromLocalStorage({
      key: `${method}_${currentPath}`,
    });
    if (selectedPreset) {
      const preset =
        presets.find((preset) => preset.key === selectedPreset) ?? null;
      this.updatePreset({ method, path: currentPath, preset });
    }
  };

  getPresets = () => {
    return this.presets;
  };

  setPresets = ({
    method,
    path,
    presets,
  }: {
    method: HttpMethods;
    path: string;
    presets: Preset<unknown>[];
  }) => {
    const methodKey = method.toLowerCase() as PresetStateKeyOfHttpMethod;
    this.presets[methodKey].set(path, {
      options: presets,
      method,
      path,
    });
  };

  updatePreset = ({
    method,
    path,
    preset,
  }: {
    method: HttpMethods;
    path: string;
    preset: Preset<unknown> | null;
  }) => {
    const methodKey = method.toLowerCase() as PresetStateKeyOfHttpMethod;
    const prevPreset = this.presets[methodKey].get(path);

    if (!prevPreset) {
      return;
    }

    this.presets[methodKey].set(path, {
      ...prevPreset,
      selectedPreset: preset ?? undefined,
    });

    if (preset) {
      setValueToLocalStorage({ key: `${method}_${path}`, value: preset.key });
    } else {
      deleteValueFromLocalStorage({ key: `${method}_${path}` });
    }
  };

  cleanup = () => {
    Object.keys(this.presets).forEach((key) => {
      if (key === "updatePreset") {
        return;
      }

      this.presets[key as PresetStateKeyOfHttpMethod].clear();
    });
  };
}

export class PresetStorage {
  private manager: PresetManager;
  private listeners: Set<() => void>;

  snapshot: PresetState;

  constructor() {
    this.manager = new PresetManager();
    this.listeners = new Set();
    this.snapshot = { ...DEFAULT_PRESET_STATE };
  }

  initialize = ({
    method,
    path,
    presets,
  }: {
    method: HttpMethods;
    path: Path;
    presets: Preset<unknown>[];
  }) => {
    this.manager.initialize({ method, path, presets });
    this.snapshot = this.manager.getPresets();
    this.emitChange();
  };

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);

    return () => {
      this.manager.cleanup();
      this.snapshot = this.manager.getPresets();
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => {
    return this.snapshot;
  };

  getServerSnapshot = () => {
    return DEFAULT_PRESET_STATE;
  };

  private emitChange = () => {
    this.listeners.forEach((listener) => listener());
  };
}
