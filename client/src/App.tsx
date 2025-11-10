import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import "./App.css";
import Register from "./components/Register";
import Home from "./components/Home";
import Profile from "./components/Profile";
import { Toaster } from "sonner";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <>
      <Toaster richColors position="top-right" />
      <Router>
        <Routes>
          <Route element={<Register />} path="/register" />
          <Route element={<ProtectedRoute />}>
            <Route element={<Home />} path="/" />
            <Route element={<Profile />} path="/profile" />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
