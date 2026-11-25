import ChatContainer from "./components/ChatContainer";
import SideBar from "./components/SideBar";
import "./App.css";
import { useState } from "react";
import type { JSX } from "react";

export type onClick = () => void;

export type chat = {
  role: "assistant" | "user";
  content: string;
  loading?: boolean;
};

export type chatObj = {
  id: string;
  chatArr: chat[];
};

export default function App(): JSX.Element {
  const [showSidebar, setShowSidebar] = useState<boolean>(false);
  const chatHistory = getChatHistory();
  const [selectedChatId, setSelectedChatId] = useState<string>(
    `${chatHistory.length - 1}`,
  );

  function getChatHistory() {
    const stored = localStorage.getItem("chatHistory");
    if (!stored) {
      console.log("added history");
      localStorage.setItem(
        "chatHistory",
        JSON.stringify([{ id: `0`, chatArr: [] }]),
      );
      return [];
    }
    const history = JSON.parse(stored);
    return history;
  }

  function selectedChatArr(): chat[] | [] {
    return (
      chatHistory.find((chatObj: chatObj) => chatObj.id === selectedChatId)
        ?.chatArr || []
    );
  }

  return (
    <div className="appContainer">
      <SideBar
        showSidebar={showSidebar}
        setSelectedChatId={setSelectedChatId}
        getChatHistory={getChatHistory}
        setShowSidebar={setShowSidebar}
      />
      <ChatContainer
        key={selectedChatId}
        selectedChatId={selectedChatId}
        selectedChatArr={selectedChatArr()}
        onClick={() => setShowSidebar(true)}
      />
    </div>
  );
}
