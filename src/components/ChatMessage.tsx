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
  images,
}: chatMessageProps) {
  const [messageBlockHeight, setMessageBlockHeight] = useState<number>(0);
  const [imagePreviewSrc, setImagePreviewSrc] = useState("");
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

  const imagesMap = images
    ? images.map((string, i) => (
        <div
          key={string + "-" + i}
          id={string.slice(0, 10) + i}
          className="imageDiv"
        >
          <img
            onClick={(e) => setImagePreviewSrc(e.currentTarget.src)}
            src={`data:image/png;base64,${string}`}
          />
        </div>
      ))
    : null;

  return (
    <>
      {imagePreviewSrc && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setImagePreviewSrc("");
            }
          }}
          className="imagePreview"
        >
          <button
            className="closePreviewButton"
            onClick={() => setImagePreviewSrc("")}
          >
            <div className="plusLine"></div>
            <div className="plusLine"></div>
          </button>
          <img src={imagePreviewSrc} />
        </div>
      )}
      <section ref={elem} className="messageBlock">
        {role === "user" ? (
          <section className="userPromptBlock">
            {images && (
              <div
                style={{ paddingBottom: "1rem" }}
                className="userImagesContainer"
              >
                {imagesMap}
              </div>
            )}
            <div className="userPrompt">{content}</div>
          </section>
        ) : (
          <div className="response markdown-body">
            {!loading ? (
              content.trim() ? (
      <Markdown>{content}</Markdown>
    ) : (
      <div className="responseStopped">Response stopped.</div>
    )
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
