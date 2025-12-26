"use client";

import { A2UIViewer } from "@copilotkit/a2ui-renderer";
import { v0_8 } from "@a2ui/lit";

/**
 * Processes A2UI messages and extracts surface, components, and data
 */
function processA2UIMessages(messages: any[]): {
  root: string | null;
  components: v0_8.Types.ComponentInstance[];
  data: Record<string, unknown>;
  styles: Record<string, string>;
} {
  const processor = new v0_8.Data.A2uiMessageProcessor();
  let root: string | null = null;
  let styles: Record<string, string> = {};

  // Process all messages
  processor.processMessages(messages);

  // Get the first surface (or default surface)
  const surfaces = processor.getSurfaces();
  if (surfaces.size > 0) {
    const [firstSurfaceId, surface] = surfaces.entries().next().value || [];
    
    if (surface?.componentTree) {
      root = surface.componentTree.id;
    }
  }

  // Extract styles from beginRendering
  const beginRendering = messages.find((msg) => msg.beginRendering);
  if (beginRendering?.beginRendering?.styles) {
    styles = beginRendering.beginRendering.styles;
  }

  // Extract components from surfaceUpdate
  const surfaceUpdate = messages.find((msg) => msg.surfaceUpdate);
  const components: v0_8.Types.ComponentInstance[] = 
    surfaceUpdate?.surfaceUpdate?.components || [];

  // Extract data from dataModelUpdate
  const dataModelUpdate = messages.find((msg) => msg.dataModelUpdate);
  const data: Record<string, unknown> = {};
  if (dataModelUpdate?.dataModelUpdate?.contents) {
    for (const item of dataModelUpdate.dataModelUpdate.contents) {
      if (item.key && item.valueMap) {
        data[item.key] = valueMapToObject(item.valueMap);
      } else if (item.key && item.valueString !== undefined) {
        data[item.key] = item.valueString;
      } else if (item.key && item.valueNumber !== undefined) {
        data[item.key] = item.valueNumber;
      } else if (item.key && item.valueBoolean !== undefined) {
        data[item.key] = item.valueBoolean;
      }
    }
  }

  return {
    root: root || "root",
    components,
    data,
    styles,
  };
}

/**
 * Converts ValueMap to JavaScript object
 */
function valueMapToObject(valueMap: v0_8.Types.ValueMap[]): unknown {
  const result: Record<string, unknown> = {};
  for (const item of valueMap) {
    if (item.valueString !== undefined) {
      result[item.key] = item.valueString;
    } else if (item.valueNumber !== undefined) {
      result[item.key] = item.valueNumber;
    } else if (item.valueBoolean !== undefined) {
      result[item.key] = item.valueBoolean;
    } else if (item.valueMap) {
      result[item.key] = valueMapToObject(item.valueMap);
    }
  }
  return result;
}

/**
 * Component that renders A2UI content from a message
 */
export function A2UIMessageRenderer({ content }: { content: string }) {
  // Try to parse as JSON
  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch {
    return null;
  }

  // Check if it's an A2UI message by looking for the type marker
  if (parsed?.type !== "a2ui" || !parsed?.messages || !Array.isArray(parsed.messages)) {
    return null;
  }

  // Process A2UI messages
  const { root, components, data, styles } = processA2UIMessages(parsed.messages);

  if (!root || components.length === 0) {
    return null;
  }

  return (
    <A2UIViewer
      root={root}
      components={components}
      data={data}
      styles={styles}
      onAction={(action) => {
        console.log("A2UI Action:", action);
        // Handle actions if needed
      }}
    />
  );
}

