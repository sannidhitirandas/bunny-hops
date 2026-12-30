import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BunnyGame } from "./game/BunnyGame";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BunnyGame />
  </StrictMode>,
);
