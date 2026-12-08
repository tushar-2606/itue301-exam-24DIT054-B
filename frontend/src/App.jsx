import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import BookParcelPage from "./pages/BookParcelPage";
import LoginPage from "./pages/LoginPage";
import MyParcelsPage from "./pages/MyParcelsPage";
import "./App.css";

const AgentPanel = lazy(() => import("./pages/AgentPanel"));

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
              <Suspense
                fallback={
                  <main className="page-container content-page" role="status">
                    Loading agent workspace...
                  </main>
                }
              >
                <AgentPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
