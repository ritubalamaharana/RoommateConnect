import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { applyTheme } from "./theme";
import "./index.css";
import "./theme.css";
import "./design.css";

applyTheme();

// Date box par kahin bhi click karne se calendar khule
document.addEventListener("click", (e) => {
    if (e.target.matches('input[type="date"], input[type="datetime-local"]')) {
        try {
            e.target.showPicker();
        } catch {
            // purane browser mein icon se hi khulega
        }
    }
});

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </StrictMode>
);