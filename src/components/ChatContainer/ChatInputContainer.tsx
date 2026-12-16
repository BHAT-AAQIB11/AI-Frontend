import {
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type SyntheticEvent,
  useState,
  useEffect,
} from "react";
import { type image } from "./ChatContainer";
import { flushSync } from "react-dom";

type ChatInputContainerProps = {
  supportsImage: boolean;
  setPromptText: Dispatch<SetStateAction<string>>;
  promptText: string;
  handleSubmit: (
    e: SyntheticEvent<HTMLTextAreaElement | HTMLButtonElement, Event>,
  ) => void;
  isStreaming: boolean;
  onStop: () => void;
  images: image[];
  setImages: Dispatch<SetStateAction<image[]>>;
};

export default function ChatInputContainer({
  supportsImage,
  setPromptText,
  promptText,
  handleSubmit,
  isStreaming,
  onStop,
  images,
  setImages,
}: ChatInputContainerProps) {
  const [showOptions, setShowOptions] = useState<boolean>(false);

  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const addImageInputRef = useRef<HTMLInputElement>(null);
  const latestImagesRef = useRef(images);

  useEffect(() => {
    if (!showOptions) return;
    function handleMouseDown(e: globalThis.MouseEvent) {
      if (
        optionsRef.current &&
        !optionsRef.current.contains(e.target as Node)
      ) {
        setShowOptions(false);
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [showOptions]);

  function handleChange(e: ChangeEvent<HTMLTextAreaElement>) {
    const textArea = e.currentTarget;
    setPromptText(textArea.value);
  }

  useLayoutEffect(() => {
    if (textAreaRef.current) {
      textAreaRef.current.style.height = "auto";
      textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`;
    }
  }, [promptText]);

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    flushSync(() => {
      setShowOptions(true);
    });
  }

  function handleAddImages(e: ChangeEvent<HTMLInputElement>) {
    const files = e.currentTarget.files;
    if (!files) return;

    const nextArr = Array.from(files).map((file) => {
      const imageUrl = URL.createObjectURL(file);
      return { id: imageUrl + "-id", imageUrl: imageUrl, image: file };
    });

    setImages((prev) => {
      return [...prev, ...nextArr];
    });
  }

  function handleRemoveImage(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const imageId = e.currentTarget.parentElement?.getAttribute("id");
    if (!imageId) return;
    const imageUrl = imageId?.slice(0, imageId.lastIndexOf("-"));
    URL.revokeObjectURL(imageUrl);
    setImages((prev) => prev.filter((image) => image.id !== imageId));
  }

  useEffect(() => {
    return () => {
      latestImagesRef.current.forEach((item) => {
        URL.revokeObjectURL(item.imageUrl);
      });
    };
  }, []);

  const imagesMap = images.map(({ imageUrl, id }, i) => (
    <div key={imageUrl + "-" + i} id={id} className="imageDiv">
      <img src={imageUrl} />
      <button className="removeImageButton" onClick={handleRemoveImage}>
        <div className="plusLine"></div>
        <div className="plusLine"></div>
      </button>
    </div>
  ));

  return (
    <>
      <form className="chatInputContainer" onSubmit={(e) => e.preventDefault()}>
        {images.length > 0 && (
          <div className="imagesContainer" style={{ marginBottom: "10px" }}>
            {imagesMap}
          </div>
        )}
        <div className="inputContainer">
          <button
            disabled={showOptions}
            className="addFilesBtn"
            onClick={handleClick}
          >
            <div className="plusLine"></div>
            <div className="plusLine"></div>
          </button>
          <textarea
            onChange={handleChange}
            className="chatInput"
            rows={1}
            cols={1}
            value={promptText}
            ref={textAreaRef}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) {
                handleSubmit(e);
              }
            }}
            placeholder="Ctrl + Enter to send"
          ></textarea>

          <button
            onClick={(e) => {
              isStreaming ? onStop() : handleSubmit(e);
            }}
            className="chatSubmitBtn"
            type="button"
            aria-label={isStreaming ? "Stop generating" : "Send message"}
            title={isStreaming ? "Stop generating" : "Send message"}
          >
            {isStreaming ? (
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 26 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="7"
                  y="6"
                  width="12"
                  height="12"
                  rx="2"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 26 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10.4995 13.5001L20.9995 3.00005M10.6271 13.8281L13.2552 20.5861C13.4867 21.1815 13.6025 21.4791 13.7693 21.566C13.9139 21.6414 14.0862 21.6415 14.2308 21.5663C14.3977 21.4796 14.5139 21.1821 14.7461 20.587L21.3364 3.69925C21.5461 3.16207 21.6509 2.89348 21.5935 2.72185C21.5437 2.5728 21.4268 2.45583 21.2777 2.40604C21.1061 2.34871 20.8375 2.45352 20.3003 2.66315L3.41258 9.25349C2.8175 9.48572 2.51997 9.60183 2.43326 9.76873C2.35809 9.91342 2.35819 10.0857 2.43353 10.2303C2.52043 10.3971 2.81811 10.5128 3.41345 10.7444L10.1715 13.3725C10.2923 13.4195 10.3527 13.443 10.4036 13.4793C10.4487 13.5114 10.4881 13.5509 10.5203 13.596C10.5566 13.6468 10.5801 13.7073 10.6271 13.8281Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>

          <div
            ref={optionsRef}
            className={`filesOptions${showOptions ? " visible" : " hidden"}`}
          >
            <button
              disabled={!supportsImage}
              type="button"
              onClick={() => {
                if (!addImageInputRef.current) return;
                addImageInputRef.current.click();
              }}
              onBlur={() => setShowOptions(false)}
            >
              Add Images
              <input
                type="file"
                ref={addImageInputRef}
                onChange={handleAddImages}
                style={{ display: "none" }}
                accept="image/*"
                multiple
                max="10"
              />
            </button>
          </div>
        </div>
      </form>
    </>
  );
}

/*http://localhost:11434/api/show*/
