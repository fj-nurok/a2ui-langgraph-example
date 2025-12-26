"use client";
import { CopilotChat } from "@copilotkit/react-ui";
import { CustomAssistantMessage } from "./components/CustomAssistantMessage";

// Disable static optimization for this page
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <div className="flex flex-col h-screen w-full">
      {/* Header */}
      <header className="w-full border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="mx-auto px-4 py-4" style={{ maxWidth: '896px' }}>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            AI Assistant
          </h1>
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="flex flex-col flex-1 w-full items-center overflow-hidden">
        <div className="flex flex-col h-full w-full" style={{ maxWidth: '896px' }}>
          <CopilotChat
            instructions={
              "You are assisting the user as best as you can. Answer in the best way possible given the data you have."
            }
            labels={{
              title: "Assistant",
              initial: "How can I help you today?",
            }}
            className="h-full"
            AssistantMessage={CustomAssistantMessage}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="mx-auto px-4 py-3" style={{ maxWidth: '896px' }}>
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            A2UI LangGraph Example
          </p>
        </div>
      </footer>
    </div>
  );
}
