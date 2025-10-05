/**
 * @example(localStorage structure)
 *
 * - root key: mswGuiActivePreset
 * - internal key: method_path
 * - internal value: preset specific key
 *
 *
 * 'mswGuiActivePreset': {
 *   'GET_/api/users': 'GET_/api/users_0',
 *   'POST_/api/users': 'POST_/api/users',
 *   // ... more presets
 * }
 */

const LOCAL_STORAGE_KEY = "mswGuiActivePreset";

export const getMSWLocalStorageValue = () => {
  const value = localStorage.getItem(LOCAL_STORAGE_KEY) as string | null;

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as Record<string, string>;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const setMSWLocalStorageValue = (value: Record<string, string>) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(value));
};

export const getValueFromLocalStorage = ({ key }: { key: string }) => {
  const currentValue = getMSWLocalStorageValue();

  if (!currentValue) return;

  return currentValue[key] as string | undefined;
};

export const setValueToLocalStorage = ({
  key,
  value,
}: {
  key: string;
  value: string;
}) => {
  let currentValue = getMSWLocalStorageValue();

  if (currentValue) {
    currentValue[key] = value;
  } else {
    currentValue = { [key]: value };
  }

  setMSWLocalStorageValue(currentValue);
};

export const deleteValueFromLocalStorage = ({ key }: { key: string }) => {
  const currentValue = getMSWLocalStorageValue();

  if (!currentValue) return;

  delete currentValue[key];

  setMSWLocalStorageValue(currentValue);
};
