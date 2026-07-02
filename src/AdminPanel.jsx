import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabaseClient";

const AZUL = "#1B6FAB";

const STATUS_CORES = {
  Novo: "#8E8E93",
  "Em análise": "#F0AD4E",
  Aprovado: "#6BBF4E",
  Entrevista: "#1B6FAB",
  Reprovado: "#D64545",
  Desistiu: "#B0B0B0",
};

const STATUS_OPCOES = Object.keys(STATUS_CORES);

function Badge({ status }) {
  const cor = STATUS_CORES[status] || "#8E8E93";
  return (
    <span
      style={{
        background: cor,
        color: "#fff",
        borderRadius: 20,
        padding: "3px 12px",
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {status || "Novo"}
    </span>
  );
}

function CampoDetalhe({ label, valor, full }) {
  if (!valor) return null;
  return (
    <div style={{ gridColumn: full ? "1 / -1" : "auto", marginBottom: 12 }}>
      <p style={{ fontSize: 11, color: "#888", marginBottom: 2, textTransform: "uppercase", fontWeight: 700 }}>
        {label}
      </p>
      <p style={{ fontSize: 14, color: "#333", margin: 0, whiteSpace: "pre-wrap" }}>{valor}</p>
    </div>
  );
}

export default function AdminPanel() {
  const [autenticado, setAutenticado] = useState(false);
  const [senha, setSenha] = useState("");
  const [erroSenha, setErroSenha] = useState("");

  const [candidatos, setCandidatos] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [selecionado, setSelecionado] = useState(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    const { data, error } = await supabase
      .from("candidatos_processos")
      .select("*")
      .order("criado_em", { ascending: false });
    if (!error && data) setCandidatos(data);
    setCarregando(false);
  }, []);

  useEffect(() => {
    if (autenticado) carregar();
  }, [autenticado, carregar]);

  function entrar() {
    if (senha === process.env.REACT_APP_ADMIN_PASSWORD) {
      setAutenticado(true);
      setErroSenha("");
    } else {
      setErroSenha("Senha incorreta");
    }
  }

  async function atualizarStatus(id, novoStatus) {
    await supabase.from("candidatos_processos").update({ status: novoStatus }).eq("id", id);
    setCandidatos((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: novoStatus } : c))
    );
    if (selecionado?.id === id) setSelecionado({ ...selecionado, status: novoStatus });
  }

  function linkWhatsApp(candidato) {
    const numero = (candidato.telefone || "").replace(/\D/g, "");
    const numeroCompleto = numero.length === 11 ? `55${numero}` : numero;
    const mensagem = encodeURIComponent(
      `Olá ${candidato.nome ? candidato.nome.split(" ")[0] : ""}, tudo bem? Aqui é da Genthe Consultoria, entramos em contato sobre a vaga de Auxiliar de Processos.`
    );
    return `https://wa.me/${numeroCompleto}?text=${mensagem}`;
  }

  const filtrados = candidatos.filter((c) => {
    const buscaOk =
      !busca ||
      c.nome?.toLowerCase().includes(busca.toLowerCase()) ||
      c.email?.toLowerCase().includes(busca.toLowerCase()) ||
      c.cpf?.includes(busca);
    const statusOk = filtroStatus === "Todos" || (c.status || "Novo") === filtroStatus;
    return buscaOk && statusOk;
  });

  const estiloPagina = {
    minHeight: "100vh",
    background: "#F5F7FA",
    fontFamily: "'Century Gothic', Arial, sans-serif",
    padding: "24px 16px",
  };

  if (!autenticado) {
    return (
      <div style={{ ...estiloPagina, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 32,
            width: 320,
            boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
            textAlign: "center",
          }}
        >
          <h2 style={{ color: AZUL, marginBottom: 20 }}>genthe · admin</h2>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && entrar()}
            placeholder="Senha de acesso"
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #ccc",
              marginBottom: 12,
              boxSizing: "border-box",
            }}
          />
          {erroSenha && <p style={{ color: "#D64545", fontSize: 13 }}>{erroSenha}</p>}
          <button
            onClick={entrar}
            style={{
              width: "100%",
              padding: 12,
              borderRadius: 8,
              border: "none",
              background: AZUL,
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Entrar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={estiloPagina}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <h2 style={{ color: AZUL, marginBottom: 4 }}>Auxiliar de Processos — Candidatos</h2>
        <p style={{ color: "#666", marginBottom: 20, fontSize: 14 }}>
          {candidatos.length} candidatos recebidos
        </p>

        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, e-mail ou CPF"
            style={{
              flex: 1,
              minWidth: 220,
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #ccc",
            }}
          />
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #ccc" }}
          >
            <option value="Todos">Todos os status</option>
            {STATUS_OPCOES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={carregar}
            style={{
              padding: "10px 16px",
              borderRadius: 8,
              border: "1px solid #ccc",
              background: "#fff",
              cursor: "pointer",
            }}
          >
            Atualizar
          </button>
        </div>

        {carregando ? (
          <p style={{ color: "#666" }}>Carregando...</p>
        ) : (
          <div style={{ background: "#fff", borderRadius: 12, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ background: "#F0F5FA", textAlign: "left" }}>
                  <th style={{ padding: "12px 16px" }}>Nome</th>
                  <th style={{ padding: "12px 16px" }}>Escolaridade</th>
                  <th style={{ padding: "12px 16px" }}>Experiência</th>
                  <th style={{ padding: "12px 16px" }}>Status</th>
                  <th style={{ padding: "12px 16px" }}></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((c) => (
                  <tr
                    key={c.id}
                    style={{ borderTop: "1px solid #eee", cursor: "pointer" }}
                    onClick={() => setSelecionado(c)}
                  >
                    <td style={{ padding: "12px 16px", fontWeight: 600 }}>{c.nome}</td>
                    <td style={{ padding: "12px 16px" }}>{c.escolaridade}</td>
                    <td style={{ padding: "12px 16px" }}>{c.tempo_experiencia}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <Badge status={c.status} />
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <a
                        href={linkWhatsApp(c)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: "#25D366", fontWeight: 700, textDecoration: "none" }}
                      >
                        WhatsApp
                      </a>
                    </td>
                  </tr>
                ))}
                {filtrados.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ padding: 24, textAlign: "center", color: "#888" }}>
                      Nenhum candidato encontrado
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selecionado && (
        <div
          onClick={() => setSelecionado(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 10,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 28,
              maxWidth: 640,
              width: "100%",
              maxHeight: "85vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, color: "#222" }}>{selecionado.nome}</h3>
                <p style={{ margin: "4px 0 0", color: "#666", fontSize: 13 }}>{selecionado.email}</p>
              </div>
              <button
                onClick={() => setSelecionado(null)}
                style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer", color: "#888" }}
              >
                ×
              </button>
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, color: "#666" }}>Status:</span>
              <select
                value={selecionado.status || "Novo"}
                onChange={(e) => atualizarStatus(selecionado.id, e.target.value)}
                style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #ccc" }}
              >
                {STATUS_OPCOES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <a
                href={linkWhatsApp(selecionado)}
                target="_blank"
                rel="noreferrer"
                style={{
                  marginLeft: "auto",
                  background: "#25D366",
                  color: "#fff",
                  padding: "6px 14px",
                  borderRadius: 8,
                  textDecoration: "none",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                Chamar no WhatsApp
              </a>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>
              <CampoDetalhe label="CPF" valor={selecionado.cpf} />
              <CampoDetalhe label="Telefone" valor={selecionado.telefone} />
              <CampoDetalhe label="Idade" valor={selecionado.idade} />
              <CampoDetalhe label="Cidade" valor={selecionado.cidade} />
              <CampoDetalhe label="Bairro" valor={selecionado.bairro} />
              <CampoDetalhe label="Com quem mora" valor={selecionado.mora_com} />
              <CampoDetalhe label="Estado civil" valor={selecionado.estado_civil} />
              <CampoDetalhe label="Filhos" valor={selecionado.filhos} />
              <CampoDetalhe label="Escolaridade" valor={selecionado.escolaridade} />
              <CampoDetalhe label="Tempo de experiência" valor={selecionado.tempo_experiencia} />
              <CampoDetalhe label="Situação atual" valor={selecionado.situacao_atual} full />
              <CampoDetalhe label="Experiência profissional" valor={selecionado.experiencia_administrativa} full />
              <CampoDetalhe label="Já trabalhou em contabilidade" valor={selecionado.experiencia_contabil} />
              <CampoDetalhe label="Pacote Office" valor={selecionado.pacote_office} />
              <CampoDetalhe label="Emissão de certidões" valor={selecionado.emissao_certidoes} />
              <CampoDetalhe label="Alvarás" valor={selecionado.emissao_alvaras} />
              <CampoDetalhe label="Contratos de prestação de serviços" valor={selecionado.contratos_prestacao_servico} />
              <CampoDetalhe label="Certificados digitais" valor={selecionado.certificados_digitais} />
              <CampoDetalhe label="Detalhamento das atividades" valor={selecionado.detalhamento_atividades} full />
              <CampoDetalhe label="Organização documental" valor={selecionado.organizacao_documental} full />
              <CampoDetalhe label="Motivação" valor={selecionado.motivacao} full />
              <CampoDetalhe label="Pretensão salarial" valor={selecionado.pretensao_salarial} />
              <CampoDetalhe label="Disponibilidade de horário" valor={selecionado.disponibilidade_horario} />
              <CampoDetalhe label="Como soube da vaga" valor={selecionado.como_soube} full />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
