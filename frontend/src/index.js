import React from "react";
import ReactDOM from "react-dom/client";
import axios from "axios";
import { DEMO } from "./config";
import { installDemo } from "./demoApi";
import App from "./App";

if (DEMO) installDemo(axios);

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <App />
);