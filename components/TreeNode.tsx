import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Plus, Trash2, Check, X } from 'lucide-react';
import { JsonValue, JsonNodeType } from '../types';
import { getType } from '../utils/jsonUtils';

interface TreeNodeProps {
  name: string | number | null; // Key or Index
  value: JsonValue;
  path: (string | number)[];
  onUpdate: (path: (string | number)[], newValue: JsonValue) => void;
  onRename: (path: (string | number)[], newKey: string) => void;
  onDelete: (path: (string | number)[]) => void;
  onAdd: (path: (string | number)[], key: string, value: JsonValue) => void;
  isLast: boolean;
  depth?: number;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  name,
  value,
  path,
  onUpdate,
  onRename,
  onDelete,
  onAdd,
  isLast,
  depth = 0
}) => {
  const [expanded, setExpanded] = useState<boolean>(true);
  const [isEditingValue, setIsEditingValue] = useState(false);
  const [isEditingKey, setIsEditingKey] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [tempValue, setTempValue] = useState<string>(JSON.stringify(value));
  const [tempKey, setTempKey] = useState<string>(String(name));
  const [newKeyName, setNewKeyName] = useState('');
  const [newItemType, setNewItemType] = useState<JsonNodeType>(JsonNodeType.String);

  const type = getType(value);
  const isObject = type === 'object';
  const isArray = type === 'array';
  const isContainer = isObject || isArray;

  const handleToggle = () => setExpanded(!expanded);

  const handleSaveValue = () => {
    try {
      let parsed = tempValue;
      if (type === 'boolean') parsed = String(tempValue === 'true');
      if (type === 'number') parsed = String(Number(tempValue));
      // Attempt to parse string to see if it's valid JSON primitive, otherwise treat as string
      try {
          if(type !== 'string') parsed = JSON.parse(tempValue);
          else parsed = tempValue;
      } catch(e) {
          if(type !== 'string') {
              alert("Invalid format for this type");
              return;
          }
      }
      onUpdate(path, parsed as JsonValue);
      setIsEditingValue(false);
    } catch (e) {
      console.error("Update failed", e);
    }
  };

  const handleSaveKey = () => {
    if (tempKey && tempKey !== name) {
      onRename(path, tempKey);
    }
    setIsEditingKey(false);
  };

  const handleAddChild = () => {
    let defaultValue: JsonValue = "";
    if (newItemType === JsonNodeType.Object) defaultValue = {};
    if (newItemType === JsonNodeType.Array) defaultValue = [];
    if (newItemType === JsonNodeType.Number) defaultValue = 0;
    if (newItemType === JsonNodeType.Boolean) defaultValue = false;
    if (newItemType === JsonNodeType.Null) defaultValue = null;

    if (isObject && !newKeyName) {
        alert("Key name is required for objects");
        return;
    }
    
    const finalKey = isArray ? (value as any[]).length.toString() : newKeyName;

    onAdd(path, finalKey, defaultValue);
    setIsAdding(false);
    setNewKeyName('');
    setExpanded(true);
  };

  const renderValueInput = () => {
      if (type === 'boolean') {
          return (
              <select 
                  className="bg-white dark:bg-gray-800 text-slate-800 dark:text-blue-300 border border-slate-300 dark:border-gray-600 rounded px-1 py-0.5 text-xs"
                  value={tempValue}
                  onChange={(e) => setTempValue(e.target.value)}
              >
                  <option value="true">true</option>
                  <option value="false">false</option>
              </select>
          )
      }
      if (type === 'null') {
          return <span className="text-slate-400 dark:text-gray-500 italic">null</span>
      }
      return (
        <input 
            className="bg-white dark:bg-gray-800 text-slate-900 dark:text-white border border-slate-300 dark:border-gray-600 rounded px-1 py-0.5 text-xs min-w-[100px]"
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
        />
      )
  }

  return (
    <div className={`font-mono text-sm leading-6 ${depth > 0 ? 'ml-4' : ''}`}>
      <div className="group flex items-center hover:bg-slate-100 dark:hover:bg-gray-800/50 rounded px-1 -ml-1 py-0.5 transition-colors">
        {/* Expand/Collapse Icon */}
        <div className="w-5 h-5 flex items-center justify-center cursor-pointer mr-1 text-slate-400 dark:text-gray-500 hover:text-slate-900 dark:hover:text-white" onClick={handleToggle}>
          {isContainer && (
            expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          )}
        </div>

        {/* Key / Name */}
        <div className="mr-2 flex items-center">
          {name !== null && (
             isEditingKey ? (
                 <div className="flex items-center space-x-1">
                     <input 
                        className="bg-white dark:bg-gray-700 text-purple-600 dark:text-purple-300 border border-purple-500 rounded px-1 py-0.5 text-xs w-24"
                        value={tempKey}
                        onChange={(e) => setTempKey(e.target.value)}
                        autoFocus
                     />
                     <Check size={12} className="text-green-500 dark:text-green-400 cursor-pointer" onClick={handleSaveKey} />
                     <X size={12} className="text-red-500 dark:text-red-400 cursor-pointer" onClick={() => { setIsEditingKey(false); setTempKey(String(name)); }} />
                 </div>
             ) : (
                <span className="text-purple-600 dark:text-purple-400 font-semibold cursor-pointer hover:underline" onClick={() => typeof name === 'string' && setIsEditingKey(true)}>
                    {name}
                </span>
             )
          )}
          {name !== null && <span className="text-slate-400 dark:text-gray-400 mr-2">:</span>}
        </div>

        {/* Value */}
        <div className="flex-1 flex items-center">
          {isContainer ? (
            <span className="text-slate-500 dark:text-gray-500 text-xs">
              {isArray ? `Array[${(value as any[]).length}]` : 'Object'} 
              {!expanded && ' {...}'}
            </span>
          ) : (
            isEditingValue ? (
                <div className="flex items-center space-x-1">
                    {renderValueInput()}
                    <Check size={12} className="text-green-500 dark:text-green-400 cursor-pointer" onClick={handleSaveValue} />
                    <X size={12} className="text-red-500 dark:text-red-400 cursor-pointer" onClick={() => { setIsEditingValue(false); setTempValue(String(value)); }} />
                </div>
            ) : (
                <span 
                    className={`cursor-pointer hover:bg-slate-200 dark:hover:bg-gray-700/50 px-1 rounded ${
                        type === 'string' ? 'text-green-600 dark:text-green-300' :
                        type === 'number' ? 'text-blue-600 dark:text-blue-300' :
                        type === 'boolean' ? 'text-yellow-600 dark:text-yellow-300' :
                        'text-slate-500 dark:text-gray-400'
                    }`}
                    onClick={() => { setIsEditingValue(true); setTempValue(type === 'string' ? (value as string) : JSON.stringify(value)); }}
                >
                    {type === 'string' ? `"${value}"` : String(value)}
                </span>
            )
          )}
        </div>
        
        {/* Action Buttons (Hover) */}
        <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-2 ml-4 transition-opacity bg-slate-100 dark:bg-gray-900/80 rounded px-2 shadow-sm">
            {isContainer && (
                <button onClick={() => setIsAdding(true)} title="Add Item" className="text-slate-400 hover:text-green-500 dark:text-gray-400 dark:hover:text-green-400">
                    <Plus size={14} />
                </button>
            )}
            {name !== null && (
                <button onClick={() => onDelete(path)} title="Delete" className="text-slate-400 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400">
                    <Trash2 size={14} />
                </button>
            )}
        </div>
      </div>

      {/* Add New Item Modal/Inline */}
      {isAdding && (
          <div className="ml-8 my-2 p-2 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded flex items-center gap-2 text-xs animate-in fade-in slide-in-from-top-2 shadow-md">
              {isObject && (
                  <input 
                    placeholder="Key Name" 
                    className="bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-600 text-slate-900 dark:text-white px-2 py-1 rounded"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    autoFocus
                  />
              )}
              <select 
                className="bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-600 text-slate-700 dark:text-gray-300 px-2 py-1 rounded"
                value={newItemType}
                onChange={(e) => setNewItemType(e.target.value as JsonNodeType)}
              >
                  <option value="string">String</option>
                  <option value="number">Number</option>
                  <option value="boolean">Boolean</option>
                  <option value="object">Object</option>
                  <option value="array">Array</option>
                  <option value="null">Null</option>
              </select>
              <button onClick={handleAddChild} className="bg-green-600 hover:bg-green-500 text-white px-2 py-1 rounded">Add</button>
              <button onClick={() => setIsAdding(false)} className="bg-slate-200 dark:bg-gray-600 hover:bg-slate-300 dark:hover:bg-gray-500 text-slate-700 dark:text-white px-2 py-1 rounded">Cancel</button>
          </div>
      )}

      {/* Children */}
      {expanded && isContainer && (
        <div className="border-l border-slate-200 dark:border-gray-700 ml-2.5">
            {isArray ? (
                (value as JsonValue[]).map((item, idx) => (
                    <TreeNode 
                        key={idx}
                        name={idx}
                        value={item}
                        path={[...path, idx]}
                        onUpdate={onUpdate}
                        onRename={onRename}
                        onDelete={onDelete}
                        onAdd={onAdd}
                        isLast={idx === (value as any[]).length - 1}
                        depth={depth + 1}
                    />
                ))
            ) : (
                Object.entries(value as object).map(([key, val], idx, arr) => (
                    <TreeNode 
                        key={key}
                        name={key}
                        value={val}
                        path={[...path, key]}
                        onUpdate={onUpdate}
                        onRename={onRename}
                        onDelete={onDelete}
                        onAdd={onAdd}
                        isLast={idx === arr.length - 1}
                        depth={depth + 1}
                    />
                ))
            )}
        </div>
      )}
    </div>
  );
};

export default TreeNode;