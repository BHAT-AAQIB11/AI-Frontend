import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "github-markdown-css/github-markdown.css";
import "highlight.js/styles/github-dark.css";
import type { chat } from "../App";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

type chatMessageProps = chat & {
  last: boolean;
};

type CodeBlockProps = {
  language: string;
  className?: string;
  children: ReactNode;
};

async function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // the legacy fallback below is used.
    }
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand("copy");
  document.body.removeChild(textArea);
}

function CodeBlock({ language, className, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    const code = codeRef.current?.textContent?.replace(/\n$/, "") ?? "";
    try {
      await copyToClipboard(code);
      setCopied(true);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  }

  return (
    <div className="codeBlock">
      <div className="codeBlockHeader">
        <span className="codeLanguage">{language}</span>
        <button
        disabled={copied}
          type="button"
          className="codeCopyBtn"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code"}
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="codeBlockPre">
        <code ref={codeRef} className={className}>
          {children}
        </code>
      </pre>
    </div>
  );
}

function MarkdownCode({ className, children }: ComponentProps<"code">) {
  const languageMatch = /language-([\w+-]+)/.exec(className ?? "");
  const isFencedCode =
    Boolean(languageMatch) ||
    className?.split(/\s+/).includes("hljs") ||
    (typeof children === "string" && children.endsWith("\n"));

  if (!isFencedCode) {
    return (
      <code className={`inlineCode${className ? ` ${className}` : ""}`}>
        {children}
      </code>
    );
  }

  return (
    <CodeBlock
      language={languageMatch?.[1] ?? "text"}
      className={className}
    >
      {children}
    </CodeBlock>
  );
}

function MarkdownPre({ children }: ComponentProps<"pre">) {
  return <>{children}</>;
}

const markdownComponents: Components = {
  code: MarkdownCode,
  pre: MarkdownPre,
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
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                  components={markdownComponents}
                >
                  {content}
                </Markdown>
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
