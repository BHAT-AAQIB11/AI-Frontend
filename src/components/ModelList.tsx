import type { ModelItemArray } from "../request";
import { useEffect, useRef, useState } from "react";
import useFetch from "../hooks/useFetch";
import {
  DEFAULT_OLLAMA_URL,
  getOllamaUrl,
  resetOllamaUrl,
  setOllamaUrl,
} from "../ollama";

export default function ModelList({
  setModel,
  model,
}: {
  setModel: (value: string) => void;
  model: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [ollamaUrlState, setOllamaUrlState] = useState(getOllamaUrl);
  const [urlInput, setUrlInput] = useState(ollamaUrlState);
  const [refreshKey, setRefreshKey] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const { data, isLoading, error } = useFetch<{ models: ModelItemArray }>(
    `${ollamaUrlState}/api/tags`,
    refreshKey,
  );

  useEffect(() => {
    if (!data) return;
    if (!localStorage.getItem("selected-model") && data.models.length > 0) {
      setModel(data.models[0].name);
      localStorage.setItem("selected-model", data.models[0].name);
    }
  }, [data]);

  useEffect(() => {
    if (!isOpen) return;

    function handleMouseDown(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function refetchModels() {
    setRefreshKey((prev) => prev + 1);
  }

  function handleSaveUrl() {
    const savedUrl = setOllamaUrl(urlInput);
    setOllamaUrlState(savedUrl);
    setUrlInput(savedUrl);
    refetchModels();
  }

  function handleResetUrl() {
    const defaultUrl = resetOllamaUrl();
    setOllamaUrlState(defaultUrl);
    setUrlInput(defaultUrl);
    refetchModels();
  }

  function handleSelectModel(name: string) {
    setModel(name);
    localStorage.setItem("selected-model", name);
    setIsOpen(false);
  }

  return (
    <div className="modelDropdown" ref={dropdownRef}>
      <button
        type="button"
        ref={triggerRef}
        className="modelDropdownTrigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          setUrlInput(ollamaUrlState);
          setIsOpen((prev) => !prev);
        }}
      >
        <span className="modelDropdownLabel">
          {data ? model : "Select model"}
        </span>
        <span className="modelDropdownChevron" aria-hidden="true">
          ⌵
        </span>
      </button>

      {isOpen && (
        <div className="modelDropdownPanel">
          <div className="modelDropdownList" role="listbox">
            {isLoading && !data && (
              <p className="modelDropdownMessage">Loading Models…</p>
            )}
            {error && (
              <p className="modelDropdownMessage modelDropdownError">
                {error.message}
              </p>
            )}
            {data?.models.map(({ name }) => (
              <button
                key={name}
                type="button"
                role="option"
                aria-selected={name === model}
                className={`modelDropdownOption${
                  name === model ? " selected" : ""
                }`}
                onClick={() => handleSelectModel(name)}
              >
                {name}
              </button>
            ))}
            {data && data.models.length === 0 && (
              <p className="modelDropdownMessage">No models available</p>
            )}
          </div>

          <div className="modelDropdownDivider" />

          <div className="modelUrlSection">
            <label className="modelUrlLabel" htmlFor="ollama-server-url">
              Ollama Server URL
            </label>
            <div className="modelUrlInputRow">
              <input
                id="ollama-server-url"
                className="modelUrlInput"
                type="text"
                value={urlInput}
                placeholder={DEFAULT_OLLAMA_URL}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSaveUrl();
                  }
                }}
              />
              <button
                type="button"
                className="modelUrlBtn save"
                onClick={handleSaveUrl}
              >
                Save
              </button>
              <button
                type="button"
                className="modelUrlBtn reset"
                onClick={handleResetUrl}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
