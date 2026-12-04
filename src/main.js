import { reportStartupFailure, startApp } from "./app.js";
import "./styles/app.css";

startApp().catch(reportStartupFailure);
