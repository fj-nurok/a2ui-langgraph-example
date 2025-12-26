# A2UI LangGraph Example

A business finder application built with LangGraph and A2UI (Agent to UI) protocol. This example demonstrates how to create a conversational AI agent that searches for businesses and renders the results in a beautiful UI using the A2UI protocol.

## Features

- 🔍 Business search using Tavily Search API
- 🤖 LangGraph-based agent workflow
- 🎨 A2UI protocol for dynamic UI rendering
- 💬 CopilotKit integration for chat interface
- 🎯 Material Icons support

## Prerequisites

- Python 3.11 or higher
- [uv](https://github.com/astral-sh/uv) - Fast Python package installer
- [pnpm](https://pnpm.io/) - Fast, disk space efficient package manager
- Node.js 18+ (for the frontend)

## Setup

### 1. Install Python Dependencies

Install dependencies using `uv`:

```bash
uv sync
```

This will install all required Python packages including:
- `langgraph` - For building the agent graph
- `langchain` - For LLM integration
- `langchain-google-genai` - For Google Gemini models
- `langchain-tavily` - For web search
- `a2ui-pydantic` - For A2UI message schemas

### 2. Install Frontend Dependencies

Install Node.js dependencies using `pnpm`:

```bash
pnpm install
```

### 3. Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Google GenAI API Key (for Gemini models)
GOOGLE_API_KEY=your_google_api_key_here

# Tavily Search API Key
TAVILY_API_KEY=your_tavily_api_key_here
```

#### Getting API Keys

1. **Google GenAI API Key**:
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy and paste it into your `.env` file

2. **Tavily API Key**:
   - Visit [Tavily](https://tavily.com/)
   - Sign up for an account
   - Get your API key from the dashboard
   - Copy and paste it into your `.env` file

## Running the Application

### 1. Start the LangGraph Server

In one terminal, start the local LangGraph development server:

```bash
uv run langgraph dev
```

The server will start on `http://localhost:2024` by default. This serves the `a2ui` graph defined in `graphs/a2ui.py`.

### 2. Start the Frontend

In another terminal, start the Next.js development server:

```bash
pnpm dev
```

The frontend will be available at `http://localhost:3000`.

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Start a conversation in the chat interface
3. Ask questions like:
   - "Find coffee shops near me"
   - "Search for Italian restaurants in San Francisco"
   - "Show me bike repair shops"
4. The agent will search for businesses and render the results in a beautiful card-based UI using the A2UI protocol

## Project Structure

```
.
├── graphs/
│   └── a2ui.py          # LangGraph definition for business search
├── src/
│   └── app/
│       ├── api/
│       │   └── copilotkit/
│       │       └── route.ts    # CopilotKit API route
│       ├── components/
│       │   ├── A2UIMessageHandler.tsx
│       │   ├── CopilotKitProvider.tsx
│       │   └── CustomAssistantMessage.tsx
│       └── page.tsx            # Main page
├── langgraph.json       # LangGraph configuration
├── pyproject.toml       # Python dependencies
└── package.json         # Node.js dependencies
```

## How It Works

1. **User Query**: The user sends a message through the CopilotKit chat interface
2. **LangGraph Processing**: The message is sent to the LangGraph server running the `a2ui` graph
3. **Search Node**: The graph uses Tavily Search to find relevant businesses
4. **Format Node**: The results are formatted into A2UI messages with Material Icons
5. **UI Rendering**: The frontend renders the A2UI messages as beautiful business cards

## Development

### Python Code Formatting

The project uses `autopep8` for code formatting:

```bash
uv run autopep8 --in-place --aggressive --aggressive graphs/*.py
```

### Frontend Linting

Lint the frontend code:

```bash
pnpm lint
```

## Troubleshooting

### LangGraph Server Not Starting

- Ensure Python 3.11+ is installed
- Check that all dependencies are installed: `uv sync`
- Verify your `.env` file exists and contains valid API keys
- Check that port 2024 is not already in use

### Frontend Not Connecting

- Ensure the LangGraph server is running on `http://localhost:2024`
- Check the browser console for connection errors
- Verify the `deploymentUrl` in `src/app/api/copilotkit/route.ts` matches your LangGraph server URL

### API Key Errors

- Verify your `.env` file is in the root directory
- Ensure API keys are correctly formatted (no extra spaces or quotes)
- Check that your API keys are valid and have sufficient credits/quota

## License

MIT

