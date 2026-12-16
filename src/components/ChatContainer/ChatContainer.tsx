import { useEffect, useRef, useState } from "react";
import SideBarToggleBtn from "../SideBarToggleBtn";
import type { onClick } from "../../App";
import type { Dispatch, JSX, SetStateAction, SyntheticEvent } from "react";
import ChatMessage from "../ChatMessage";
import { getModelInfo, streamAIResponse } from "../../request.js";
import { flushSync } from "react-dom";
import ModelList from "../ModelList.js";
import type { chat, chatObj } from "../../App";
import ChatInputContainer from "./ChatInputContainer.js";

type ChatContainerProps = {
  onClick: onClick;
  selectedChatId: string;
  selectedChatArr: chat[] | [];
  setChatHistory: Dispatch<SetStateAction<chatObj[]>>;
};

export type image = {
  id: string;
  imageUrl: string;
  image: File;
};

type modelInfo = {
  capabilities?: string[];
};

export default function ChatContainer({
  onClick,
  selectedChatId,
  selectedChatArr,
  setChatHistory,
}: ChatContainerProps): JSX.Element {
  const [chatArr, setChatArr] = useState<chat[]>(selectedChatArr);
  const [promptText, setPromptText] = useState("");
  const [model, setModel] = useState(
    localStorage?.getItem("selected-model") || "",
  );
  const [images, setImages] = useState<image[]>([]);
  const [modelInfo, setModelInfo] = useState<modelInfo>({});
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  useEffect(() => {
    async function loadModelInfo() {
      const data = await getModelInfo(model);
      setModelInfo(data);
    }
    loadModelInfo();
  }, [model]);

  const supportsImage = modelInfo?.capabilities
    ? modelInfo.capabilities.includes("vision")
    : false;

  const abortControllerRef = useRef<AbortController | null>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);

      reader.onload = () => {
        if (typeof reader.result === "string") {
          const base64String = reader.result.split(",")[1];
          resolve(base64String);
        } else {
          reject(new Error("Failed to read file as a data URL string."));
        }
      };

      reader.onerror = () => {
        reject(reader.error ?? new Error("FileReader encountered an error."));
      };
    });
  };

  function handleStop() {
    abortControllerRef.current?.abort("Stopped generation");
  }

  async function handleSubmit(
    e: SyntheticEvent<HTMLButtonElement | HTMLTextAreaElement>,
  ) {
    e.preventDefault();
    if (!model) {
      return;
    }

    if (!promptText) {
      return;
    }

    if (abortControllerRef.current) {
      handleStop();
    }

    const controller = new AbortController();
    const { signal } = controller;
    abortControllerRef.current = controller;
    const prevArr = chatArr ? chatArr : [];
    const imageFileArr = images.map(({ image }) => {
      return image;
    });

    const encodedImagesArr = imageFileArr.map(async (image) => {
      const encodedImage = await fileToBase64(image);
      return encodedImage;
    });

    const encodedImages = await Promise.all(encodedImagesArr);

    const nextArr: chat[] = [
      ...prevArr,
      {
        role: "user",
        content: promptText,
        images: encodedImages,
        think: false,
      },
    ];
    flushSync(() => {
      setChatArr([
        ...nextArr,
        { role: "assistant", content: "", loading: true },
      ]);
    });

    setPromptText("");
    setImages([]);
    setIsStreaming(true);
    try {
      await streamAIResponse(
        nextArr,
        model,
        (content) => {
          setChatArr((prev) => {
            const last = prev[prev.length - 1];
            const nextLast = {
              ...last,
              content: last.content + content,
              loading: false,
            };
            const arr = prev.slice(0, prev.length - 1);
            const nextArr = [...arr, nextLast];
            return nextArr;
          });
        },
        signal,
      );
    } catch (error: any) {
      if (
        abortControllerRef.current?.signal.aborted ||
        signal.aborted ||
        error === "Stopped generation" ||
        (error instanceof Error && error.name === "AbortError") ||
        error?.message === "Stopped generation" ||
        error?.message?.includes("aborted")
      ) {
        return;
      }
      console.error(error);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsStreaming(false);
        setChatArr((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && last.loading) {
            return [...prev.slice(0, -1), { ...last, loading: false }];
          }
          return prev;
        });
      }
    }
  }

  useEffect(() => {
    if (!chatArr || chatArr.length === 0) return;
    const stored = localStorage.getItem("chatHistory");
    if (!stored) return;
    const storedChatHistory = JSON.parse(stored);

    const chatHistoryArr = storedChatHistory.map((chatObj: chatObj) => {
      if (chatObj.id === selectedChatId) {
        return { ...chatObj, chatArr: chatArr };
      } else {
        return chatObj;
      }
    });
    setChatHistory(chatHistoryArr);
    localStorage.setItem("chatHistory", JSON.stringify([...chatHistoryArr]));
  }, [chatArr]);

  const chat = chatArr
    ? chatArr.map(({ role, content, loading, images }, i) => {
        const isLastIndex = i === chatArr.length - 1;
        return (
          <ChatMessage
            key={i}
            role={role}
            loading={loading}
            last={isLastIndex}
            content={content}
            images={images}
          />
        );
      })
    : null;

  return (
    <div className="chatContainer">
      <div className="sidebarBtnContainer">
        <SideBarToggleBtn onClick={onClick} />
        <div className="modelListContainer">
          <ModelList
            model={model}
            setModel={(value) => {
              setModel(value);
            }}
          />
        </div>
      </div>
      <div className="chatBox">
        <div className="chat" tabIndex={-1}>
          {chat}
        </div>
        <ChatInputContainer
          supportsImage={supportsImage}
          setPromptText={setPromptText}
          promptText={promptText}
          handleSubmit={handleSubmit}
          isStreaming={isStreaming}
          onStop={handleStop}
          images={images}
          setImages={setImages}
        />
      </div>
    </div>
  );
}

/*   function handleSubmit(
    e: SyntheticEvent<HTMLButtonElement | HTMLTextAreaElement>,
  ) {
    e.preventDefault();
    if (!model) {
      return;
    }
    if (!promptText) {
      return;
    }
    const nextArr: chat[] = [...chatArr, { role: "user", content: promptText }];
    const newChat: chat[] = [
      ...nextArr,
      { role: "assistant", content: " ", loading: true },
    ];
    flushSync(() => {
      setChatArr(newChat);
    });
    setPromptText("");
    append(nextArr);
  } */

/* async function append(arr: chat[]) {
    const res = await getAIResponse(arr, model);
    setChatArr([...arr, { ...res.message, loading: false }]);
  }
 */
