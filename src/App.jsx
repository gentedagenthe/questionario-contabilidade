import { BrowserRouter, Routes, Route } from "react-router-dom";
import QuestionarioProcessos from "./QuestionarioProcessos";
import AdminPanel from "./AdminPanel";

const INSCRICOES_ENCERRADAS = process.env.REACT_APP_INSCRICOES_ENCERRADAS === "true";

function TelaEncerrado() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        fontFamily: "'Century Gothic', Arial, sans-serif",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <h2 style={{ color: "#1B6FAB" }}>Inscrições encerradas</h2>
      <p style={{ color: "#555", maxWidth: 420 }}>
        O prazo para esta vaga foi encerrado. Agradecemos o seu interesse e
        acompanhe nossas redes sociais para novas oportunidades.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            INSCRICOES_ENCERRADAS ? <TelaEncerrado /> : <QuestionarioProcessos />
          }
        />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
    </BrowserRouter>
  );
}
