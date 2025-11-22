export enum JsonNodeType {
  Object = 'object',
  Array = 'array',
  String = 'string',
  Number = 'number',
  Boolean = 'boolean',
  Null = 'null'
}

export type JsonValue = 
  | string 
  | number 
  | boolean 
  | null 
  | JsonValue[] 
  | { [key: string]: JsonValue };

export interface TreePath {
  keys: (string | number)[];
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  errorLine?: number;
}

export enum ViewMode {
  Text = 'TEXT',
  Tree = 'TREE'
}

export type Language = 'en' | 'zh';
export type Theme = 'light' | 'dark';