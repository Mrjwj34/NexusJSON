import { JsonValue } from '../types';

export const getType = (value: JsonValue): string => {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
};

// Deeply set a value in a JSON object/array given a path of keys
export const setDeep = (
  obj: JsonValue,
  path: (string | number)[],
  value: JsonValue
): JsonValue => {
  if (path.length === 0) {
    return value;
  }

  const [head, ...tail] = path;

  if (Array.isArray(obj)) {
    const index = typeof head === 'number' ? head : parseInt(head as string, 10);
    const newArr = [...obj];
    // If it's a new item in array
    if (index === newArr.length && tail.length === 0) {
         newArr.push(value);
         return newArr;
    }
    newArr[index] = setDeep(newArr[index], tail, value);
    return newArr;
  } else if (typeof obj === 'object' && obj !== null) {
    const newObj = { ...obj };
    newObj[head as string] = setDeep((newObj as any)[head as string], tail, value);
    return newObj;
  }

  return obj;
};

// Delete a key/index from a JSON object/array
export const deleteDeep = (
  obj: JsonValue,
  path: (string | number)[]
): JsonValue => {
  if (path.length === 0) return obj;

  const [head, ...tail] = path;

  if (Array.isArray(obj)) {
    const index = typeof head === 'number' ? head : parseInt(head as string, 10);
    if (tail.length === 0) {
      return obj.filter((_, i) => i !== index);
    }
    const newArr = [...obj];
    newArr[index] = deleteDeep(newArr[index], tail);
    return newArr;
  } else if (typeof obj === 'object' && obj !== null) {
    if (tail.length === 0) {
      const newObj = { ...obj };
      delete newObj[head as string];
      return newObj;
    }
    const newObj = { ...obj };
    newObj[head as string] = deleteDeep((newObj as any)[head as string], tail);
    return newObj;
  }

  return obj;
};

// Rename a key in an object
export const renameKeyDeep = (
  obj: JsonValue,
  path: (string | number)[],
  newKey: string
): JsonValue => {
  // path points to the PARENT of the key we want to rename, plus the old key as the last element
  if (path.length === 0) return obj; // Can't rename root
  
  const oldKey = path[path.length - 1];
  const parentPath = path.slice(0, -1);

  const parent = getDeep(obj, parentPath);

  if (typeof parent === 'object' && parent !== null && !Array.isArray(parent)) {
     const value = (parent as any)[oldKey];
     let newParent = { ...parent };
     delete newParent[oldKey as string];
     newParent = { ...newParent, [newKey]: value };
     
     // If parent was root
     if (parentPath.length === 0) return newParent;

     // Otherwise update global structure
     return setDeep(obj, parentPath, newParent);
  }
  return obj;
}

export const getDeep = (obj: JsonValue, path: (string | number)[]): JsonValue | undefined => {
    let current: any = obj;
    for (const key of path) {
        if (current === null || typeof current !== 'object') return undefined;
        current = current[key];
    }
    return current;
};
