import ChatContainer from "./components/ChatContainer/ChatContainer";
import SideBar from "./components/SideBar";
import "./App.css";
import { useState, useEffect } from "react";
import type { JSX } from "react";

export type onClick = () => void;

export type chat = {
  role: "assistant" | "user";
  content: string;
  loading?: boolean;
  images?: string[];
  think?: boolean;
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

  useEffect(() => {
    let resizeTimer: ReturnType<typeof setTimeout>;
    const container = document.querySelector(".appContainer");

    function handleResize() {
      container?.classList.add("isResizing");
      clearTimeout(resizeTimer);

      resizeTimer = setTimeout(() => {
        container?.classList.remove("isResizing");
      }, 300);
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  function getChatHistory() {
    const stored = localStorage.getItem("chatHistory");
    if (!stored || stored.length <= 0) {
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
