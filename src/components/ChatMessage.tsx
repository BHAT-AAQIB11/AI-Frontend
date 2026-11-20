import Markdown from "react-markdown";
import "github-markdown-css/github-markdown.css";
import type { chat } from "../App";
import { useEffect, useRef, useState } from "react";

type chatMessageProps = chat & {
  last: boolean;
};

export default function ChatMessage({
  role,
  content,
  loading,
  last,
}: chatMessageProps) {
  const [messageBlockHeight, setMessageBlockHeight] = useState<number>(0);
  const elem = useRef<HTMLElement>(null);
  const spaceRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (spaceRef.current) {
      spaceRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    if (elem.current) {
      setMessageBlockHeight(elem.current?.clientHeight);
    }
  }, [content]);
  return (
    <>
      <section ref={elem} className="messageBlock">
        {role === "user" ? (
          <div className="userPrompt">{content}</div>
        ) : (
          <div className="response markdown-body">
            {!loading ? (
              <Markdown>{content}</Markdown>
            ) : (
              last && (
                <div>
                  <div className="fetchingResponse">Fetching...</div>
                </div>
              )
            )}
          </div>
        )}
      </section>
      {last && (
        <div
          ref={spaceRef}
          className="space"
          style={{
            minHeight: `calc(100% - ${messageBlockHeight}px - 100px)`,
          }}
        ></div>
      )}
    </>
  );
}
