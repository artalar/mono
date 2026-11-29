import "./mono.css";
import "./sandbox.css";
import { initializeTheme } from "./theme.js";

const cleanup = initializeTheme(document.body);
if (import.meta.hot) import.meta.hot.dispose(cleanup);
