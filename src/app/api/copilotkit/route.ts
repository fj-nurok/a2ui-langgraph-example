import {
  CopilotRuntime,
  EmptyAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { LangGraphAgent } from '@copilotkit/runtime/langgraph'
import { NextRequest } from "next/server";

const runtime = new CopilotRuntime({
  agents: {
    'a2ui': new LangGraphAgent({
      deploymentUrl: 'http://localhost:2024',
      graphId: 'a2ui',
    })
  }
});

export const POST = async (req: NextRequest) => {
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter: new EmptyAdapter(),
    endpoint: "/api/copilotkit",
  });

  return handleRequest(req);
};
