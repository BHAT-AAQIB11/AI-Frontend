import type { JSX } from "react/jsx-runtime";
export default function HistoryListItem({
  text,
  onClick,
  id,
  handleDeleteChat,
}: {
  text: string;
  onClick: (id: string) => void;
  id: string;
  handleDeleteChat: (id: string) => void;
}): JSX.Element {
  return (
    <li
      className="historyListItem"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClick(id);
        }
      }}
    >
      <p>{text}</p>
      <button
        className="deleteChatBtn"
        onClick={() => {
          handleDeleteChat(id);
        }}
      >
        <svg
          xmlns="http://w3.org"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 6h18" />
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          <line x1="10" y1="11" x2="10" y2="17" />
          <line x1="14" y1="11" x2="14" y2="17" />
        </svg>
      </button>
    </li>
  );
}
