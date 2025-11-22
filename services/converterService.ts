import jsYaml from 'js-yaml';

export const detectAndConvert = (input: string): string => {
  const trimmed = input.trim();
  
  if (!trimmed) return "{}";

  // Try JSON first
  try {
    const json = JSON.parse(trimmed);
    return JSON.stringify(json, null, 2);
  } catch (e) {
    // Not JSON, continue
  }

  // Try XML
  if (trimmed.startsWith('<')) {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(trimmed, "text/xml");
      const errorNode = xmlDoc.querySelector("parsererror");
      if (errorNode) throw new Error("Invalid XML");
      
      // Start from documentElement to avoid #document wrapper
      const json = xmlToJson(xmlDoc.documentElement);
      return JSON.stringify(json, null, 2);
    } catch (e) {
      console.warn("XML conversion failed", e);
    }
  }

  // Try YAML
  try {
    const yaml = jsYaml.load(trimmed);
    if (typeof yaml === 'object' && yaml !== null) {
      return JSON.stringify(yaml, null, 2);
    }
  } catch (e) {
    console.warn("YAML conversion failed", e);
  }

  // Try CSV (Simple detection: multiple lines, commas)
  if (trimmed.includes(',') && trimmed.includes('\n')) {
    try {
      const json = csvToJson(trimmed);
      return JSON.stringify(json, null, 2);
    } catch (e) {
       console.warn("CSV conversion failed", e);
    }
  }

  throw new Error("Could not detect format or convert input.");
};

export const jsonToYaml = (json: any): string => {
    try {
        return jsYaml.dump(json);
    } catch (e) {
        return "Error converting to YAML";
    }
}

export const jsonToXml = (json: any): string => {
  const TAB = "  ";
  
  const escape = (str: string) => {
      return str.replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&apos;');
  };

  const toXml = (v: any, name: string, ind: string): string => {
     let xml = "";
     if (Array.isArray(v)) {
        for (let i = 0; i < v.length; i++) {
            const item = v[i];
            xml += toXml(item, name, ind);
        }
     } else if (typeof v === 'object' && v !== null) {
        xml += ind + "<" + name + ">\n";
        for (const key of Object.keys(v)) {
           xml += toXml(v[key], key, ind + TAB);
        }
        xml += ind + "</" + name + ">\n";
     } else {
        xml += ind + "<" + name + ">" + escape(String(v)) + "</" + name + ">\n";
     }
     return xml;
  }

  let result = "";
  if (typeof json === 'object' && json !== null && !Array.isArray(json)) {
      // Root object: Treat keys as root elements
      for (const key of Object.keys(json)) {
          result += toXml(json[key], key, "");
      }
  } else {
      // Primitive or Array root
      result = "<root>\n" + toXml(json, "item", TAB) + "</root>";
  }
  return result.trimEnd();
};

// Improved XML to JSON
function xmlToJson(xml: Node): any {
  // Create the return object
  let obj: any = {};

  if (xml.nodeType === 1) { // element
    // do attributes
    if ((xml as Element).attributes.length > 0) {
        obj["@attributes"] = {};
        for (let j = 0; j < (xml as Element).attributes.length; j++) {
            const attribute = (xml as Element).attributes.item(j);
            if(attribute) obj["@attributes"][attribute.nodeName] = attribute.nodeValue;
        }
    }
  } else if (xml.nodeType === 3) { // text
    return xml.nodeValue?.trim();
  }

  // do children
  let hasChildren = false;
  if (xml.hasChildNodes()) {
    for(let i = 0; i < xml.childNodes.length; i++) {
      const item = xml.childNodes.item(i);
      const nodeName = item.nodeName;
      
      // Ignore whitespace text nodes between tags
      if(nodeName === '#text') {
          const content = item.nodeValue?.trim();
          if(!content) continue;
      }

      hasChildren = true;
      const childJson = xmlToJson(item);

      if (typeof(obj[nodeName]) === "undefined") {
        obj[nodeName] = childJson;
      } else {
        if (typeof(obj[nodeName].push) === "undefined") {
          const old = obj[nodeName];
          obj[nodeName] = [];
          obj[nodeName].push(old);
        }
        obj[nodeName].push(childJson);
      }
    }
  }
  
  // Refine:
  // If an element has ONLY one child and it is a text node, convert structure to simple value (unless attributes exist).
  
  // Check if obj has only "#text" key
  if (obj["#text"] && Object.keys(obj).length === 1) {
      return obj["#text"];
  }
  // Check if obj has "#text" and "@attributes" and nothing else
  if (obj["#text"] && obj["@attributes"] && Object.keys(obj).length === 2) {
      return obj;
  }
  
  return obj;
}

// Helper: Basic CSV to JSON
function csvToJson(csv: string): any[] {
    const lines = csv.split('\n');
    const result = [];
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  
    for(let i = 1; i < lines.length; i++) {
        if(!lines[i].trim()) continue;
        const obj: any = {};
        const currentline = lines[i].split(','); // Simple split
  
        for(let j = 0; j < headers.length; j++){
            let val = currentline[j]?.trim();
            if(val) val = val.replace(/^"|"$/g, '');
            // Try convert number/bool
            if(val === 'true') obj[headers[j]] = true;
            else if(val === 'false') obj[headers[j]] = false;
            else if(!isNaN(Number(val)) && val !== '') obj[headers[j]] = Number(val);
            else obj[headers[j]] = val;
        }
        result.push(obj);
    }
    return result; 
}

// Remove Gemini Service references entirely
export const convertSmartlyToJson = async () => { throw new Error("AI Removed"); }
export const fixInvalidJson = async () => { throw new Error("AI Removed"); }