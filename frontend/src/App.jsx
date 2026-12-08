import { Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import AgentPanel from "./pages/AgentPanel";
import BookParcelPage from "./pages/BookParcelPage";
import LoginPage from "./pages/LoginPage";
import MyParcelsPage from "./pages/MyParcelsPage";
import "./App.css";

function App() {
  return (
    <div className="app-shell">
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/book"
          element={
            <ProtectedRoute>
              <BookParcelPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-parcels"
          element={
            <ProtectedRoute>
              <MyParcelsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agent"
          element={
            <ProtectedRoute role="agent">
              <AgentPanel />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
