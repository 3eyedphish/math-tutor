// Entry point for the classroom board (served at /class/). A separate page from the family
// app: it never loads profiles, never calls the API, and needs no sign-in.
import { createRoot } from "react-dom/client";
import Class from "./Class.jsx";

createRoot(document.getElementById("root")).render(<Class />);
