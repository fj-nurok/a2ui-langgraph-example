"""A2UI business finder graph."""
import json
from textwrap import dedent
from typing import Optional, List

from a2ui_pydantic import A2UIMessage
from langchain.chat_models import init_chat_model
from langchain_core.messages import AIMessage, SystemMessage, HumanMessage, filter_messages
from langgraph.graph import MessagesState, StateGraph, START, END
from langchain_tavily import TavilySearch
from pydantic import BaseModel, Field


class BusinessInfo(BaseModel):
    """Structured information about a business."""
    name: str = Field(description="Name of the business")
    address: str = Field(description="Physical address of the business")
    phone: Optional[str] = Field(description="Phone number")
    website: Optional[str] = Field(description="Website URL")
    description: str = Field(
        description="Brief description of the business and its services")
    rating: Optional[float] = Field(description="User rating if available")


class BusinessList(BaseModel):
    """List of businesses found."""
    businesses: List[BusinessInfo]


class A2UIMessageList(BaseModel):
    """Wrapper for a list of A2UI messages."""
    messages: List[A2UIMessage]


class A2UIState(MessagesState):
    """State for the A2UI graph."""
    business_list: Optional[BusinessList] = None
    output: Optional[List[A2UIMessage]] = None


search_prompt = dedent("""
    You are a business research assistant. Search for businesses based on the user's query using the provided search tool.

    After you have the search results, extract the following details for each business:
    - Name
    - Address
    - Phone number (if available)
    - Website URL (if available)
    - A brief description of what they offer
    - Rating (if available)

    Be precise and only include real businesses found in the search results.
""")

format_prompt = dedent(f"""
    You are an AI UI designer. Your task is to format a list of businesses into a beautiful,
    structured UI using the A2UI (Agent to UI) protocol.

    ## A2UI Schema
    ```json
    {A2UIMessage.raw_schema()}
    ```

    ## Design Guidelines
    1. **Root**: Use a `beginRendering` message with a `Column` as root.
    2. **Title**: Start with a "Business Search Results" heading (Text h1).
    3. **Business Cards**: For each business, create a `Card` component containing a `Column`:
       - Business Name (Text h2)
       - Rating (Text caption, if available, e.g., "⭐ 4.5")
       - Description (Text body)
       - Contact Info: A `Row` with Icon (phone/location) and Text. **Use material-icons for all icons** (e.g., "phone" for phone, "location_on" for address).
       - Website: If available, include a Text component with the URL.
    4. **Layout**: Use `vertical` spacing and padding to make it look clean.
    5. **Surface ID**: Use "business-search-surface".
    6. **Icons**: All Icon components must use material-icons. Use appropriate material-icons names like "phone", "location_on", "star", "language", etc.

    Output a JSON object with a "messages" array containing A2UIMessage objects.
""")


async def search_node(state: A2UIState) -> A2UIState:
    """Search for businesses using Tavily and extract structured data."""
    search_tool = TavilySearch(max_results=5)

    llm = init_chat_model(
        model="gemini-2.5-flash",
        model_provider="google_genai",
    )
    llm = llm.bind_tools([search_tool])
    llm = llm.with_structured_output(BusinessList)

    messages = state.get("messages", [])
    human_messages = filter_messages(messages, include_types=[HumanMessage])
    if not human_messages:
        raise ValueError("No user query found")
    business_list = await llm.ainvoke([
        SystemMessage(content=search_prompt),
    ] + human_messages)

    return {"business_list": business_list}


async def format_node(state: A2UIState) -> A2UIState:
    """Format the business list into A2UI messages."""
    business_list = state.get("business_list")
    if not business_list or not business_list.businesses:
        return {"messages": [
            AIMessage(content="I couldn't find any businesses matching your search.")]}

    llm = init_chat_model(
        model="gemini-2.5-flash",
        model_provider="google_genai",
    ).with_structured_output(A2UIMessageList)

    formatted_businesses = json.dumps(business_list.model_dump())

    llm_response = await llm.ainvoke([
        SystemMessage(content=format_prompt),
        HumanMessage(
            content=f"Here is the business data to format:\n{formatted_businesses}")
    ])

    # Convert A2UI messages to dict format
    a2ui_messages = [
        msg.model_dump(by_alias=True, exclude_unset=True)
        for msg in llm_response.messages
    ]

    activity_content = {
        "type": "a2ui",
        "messages": a2ui_messages
    }

    ui_message = AIMessage(
        content=json.dumps(activity_content),
    )

    return {
        "messages": [ui_message],
        "output": llm_response.messages,
    }


graph_builder = StateGraph(A2UIState)
graph_builder.add_node("search", search_node)
graph_builder.add_node("format", format_node)

graph_builder.add_edge(START, "search")
graph_builder.add_edge("search", "format")
graph_builder.add_edge("format", END)

graph = graph_builder.compile()
