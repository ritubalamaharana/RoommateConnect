import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import "./PasswordInput.css";

const block = (e) => e.preventDefault();

export default function PasswordInput(props) {
  const [show, setShow] = useState(false);

  return (
    <div className="pw">
      <input
        {...props}
        type={show ? "text" : "password"}
        onPaste={block}
        onCopy={block}
        onCut={block}
        onDrop={block}
      />
      <button
        type="button"
        className="pw__eye"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
