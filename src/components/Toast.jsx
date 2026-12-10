import { useEffect } from "react";
import { BellRing, X } from "lucide-react";

export default function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(onClose, 4500);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;
  return <div className="toast" role="status"><BellRing size={17}/><span>{message}</span><button onClick={onClose} aria-label="Dismiss reminder"><X size={15}/></button></div>;
}
