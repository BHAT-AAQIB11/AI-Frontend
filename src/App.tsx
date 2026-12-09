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

function randomId(): string {
  return Date.now() + "/-+/" + Math.random().toString(36).slice(2);
}

function getChatHistory() {
  const stored = localStorage.getItem("chatHistory");
  if (!stored || JSON.parse(stored).length <= 0) {
    localStorage.setItem(
      "chatHistory",
      JSON.stringify([{ id: randomId(), chatArr: [] }]),
    );
    return [{ id: randomId(), chatArr: [] }];
  }
  const history = JSON.parse(stored);
  return history;
}

export default function App(): JSX.Element {
  const [showSidebar, setShowSidebar] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<chatObj[]>(() =>
    getChatHistory(),
  );
  const [selectedChatId, setSelectedChatId] = useState<string>(
    chatHistory[chatHistory.length - 1].id,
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
        chatHistory={chatHistory}
        setChatHistory={setChatHistory}
        setShowSidebar={setShowSidebar}
        randomId={randomId}
      />
      <ChatContainer
        key={selectedChatId}
        selectedChatId={selectedChatId}
        selectedChatArr={selectedChatArr()}
        onClick={() => setShowSidebar(true)}
        setChatHistory={setChatHistory}
      />
    </div>
  );
}
