"use client";

import { AssistantMessage as DefaultAssistantMessage } from "@copilotkit/react-ui";
import type { AssistantMessageProps } from "@copilotkit/react-ui";
import { A2UIMessageRenderer } from "./A2UIMessageHandler";

/**
 * Custom AssistantMessage that detects and renders A2UI content
 */
export function CustomAssistantMessage(props: AssistantMessageProps) {
  const { message, isGenerating } = props;

  const content = message?.content || "";

  // Show loading indicator while generating to prevent showing streaming tokens
  if (isGenerating) {
      // Show loading indicator for A2UI content
      return (
        <div className="copilotKitMessage copilotKitAssistantMessage">
          <div style={{ 
            padding: '1rem', 
            color: '#666', 
            fontStyle: 'italic',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <div 
              className="a2ui-loading-spinner"
              style={{
                width: '16px',
                height: '16px',
                border: '2px solid #e0e0e0',
                borderTop: '2px solid #666',
                borderRadius: '50%',
                animation: 'a2ui-spin 1s linear infinite'
              }}
            ></div>
            <span>Crafting response...</span>
          </div>
        </div>
      );
  }

  // Check if content is A2UI format by looking for the type marker
  let isA2UI = false;
  if (typeof content === "string") {
    try {
      const parsed = JSON.parse(content);
      if (parsed?.type === "a2ui" && parsed?.messages && Array.isArray(parsed.messages)) {
        isA2UI = true;
      }
    } catch {
      // Not JSON, continue with default rendering
    }
  }

  // If it's A2UI content, render it with A2UIViewer
  // Otherwise, use the default AssistantMessage
  if (isA2UI) {
    return (
      <div className="copilotKitMessage copilotKitAssistantMessage">
        <A2UIMessageRenderer content={content} />
      </div>
    );
  }

  // Use default AssistantMessage for regular content
  return <DefaultAssistantMessage {...props} />;
}


