import { useState, useCallback } from "react";
import { supabase } from "./supabaseClient";

const AZUL = "#1B6FAB";
const VERDE = "#6BBF4E";

const ETAPAS = [
  "Dados pessoais",
  "Formação e experiência",
  "Atividades da função",
  "Ferramentas e organização",
  "Motivação e disponibilidade",
];

function formatarCPF(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 11);
  return numeros
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatarTelefone(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 11);
  if (numeros.length <= 10) {
    return numeros
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }
  return numeros
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function Campo({ label, erro, children, full }) {
  return (
    <div style={{ marginBottom: 20, gridColumn: full ? "1 / -1" : "auto" }}>
      <label
        style={{
          display: "block",
          fontWeight: 600,
          color: "#333",
          marginBottom: 6,
          fontSize: 14,
        }}
      >
        {label}
      </label>
      {children}
      {erro && (
        <p style={{ color: "#D64545", fontSize: 12, marginTop: 4 }}>{erro}</p>
      )}
    </div>
  );
}

const estiloInput = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid #ccc",
  fontSize: 14,
  fontFamily: "inherit",
  boxSizing: "border-box",
};

function Input({ value, onChange, placeholder, tipo = "text", onKeyDown }) {
  return (
    <input
      type={tipo}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      style={estiloInput}
    />
  );
}

function TextArea({ value, onChange, placeholder }) {
  return (
    <textarea
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.stopPropagation()}
      placeholder={placeholder}
      rows={4}
      style={{ ...estiloInput, resize: "vertical" }}
    />
  );
}

function Radio({ opcoes, value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      {opcoes.map((op) => (
        <label
          key={op}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 14,
            color: "#333",
            cursor: "pointer",
          }}
        >
          <input
            type="radio"
            checked={value === op}
            onChange={() => onChange(op)}
          />
          {op}
        </label>
      ))}
    </div>
  );
}

function Select({ value, onChange, opcoes, placeholder }) {
  return (
    <select
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      style={estiloInput}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {opcoes.map((op) => (
        <option key={op} value={op}>
          {op}
        </option>
      ))}
    </select>
  );
}

const grade = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "0 20px",
};

export default function QuestionarioProcessos() {
  const [iniciado, setIniciado] = useState(false);
  const [lgpdAceite, setLgpdAceite] = useState(false);
  const [etapa, setEtapa] = useState(0);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const [erros, setErros] = useState({});

  const [dados, setDados] = useState({
    nome: "",
    cpf: "",
    email: "",
    telefone: "",
    idade: "",
    estado_civil: "",
    filhos: "",
    cidade: "Campo Grande/MS",
    bairro: "",
    mora_com: "",
    escolaridade: "",
    situacao_atual: "",
    experiencia_administrativa: "",
    experiencia_contabil: "",
    tempo_experiencia: "",
    emissao_certidoes: "",
    emissao_alvaras: "",
    contratos_prestacao_servico: "",
    certificados_digitais: "",
    detalhamento_atividades: "",
    pacote_office: "",
    organizacao_documental: "",
    motivacao: "",
    pretensao_salarial: "",
    disponibilidade_horario: "",
    como_soube: "",
  });

  const set = useCallback((campo) => (valor) => {
    setDados((prev) => ({ ...prev, [campo]: valor }));
    setErros((prev) => ({ ...prev, [campo]: undefined }));
  }, []);

  const bloquearEnter = (e) => {
    if (e.key === "Enter") e.preventDefault();
  };

  function validarEtapa() {
    const novosErros = {};
    if (etapa === 0) {
      if (!dados.nome.trim()) novosErros.nome = "Campo obrigatório";
      if (!dados.cpf.trim()) novosErros.cpf = "Campo obrigatório";
      if (!dados.email.trim()) novosErros.email = "Campo obrigatório";
      if (!dados.telefone.trim()) novosErros.telefone = "Campo obrigatório";
      if (!dados.idade.trim()) novosErros.idade = "Campo obrigatório";
      if (!dados.estado_civil) novosErros.estado_civil = "Selecione uma opção";
      if (!dados.filhos) novosErros.filhos = "Selecione uma opção";
      if (!dados.cidade.trim()) novosErros.cidade = "Campo obrigatório";
      if (!dados.bairro.trim()) novosErros.bairro = "Campo obrigatório";
      if (!dados.mora_com.trim()) novosErros.mora_com = "Campo obrigatório";
    }
    if (etapa === 1) {
      if (!dados.escolaridade) novosErros.escolaridade = "Selecione uma opção";
      if (!dados.situacao_atual.trim())
        novosErros.situacao_atual = "Campo obrigatório";
      if (!dados.tempo_experiencia)
        novosErros.tempo_experiencia = "Selecione uma opção";
      if (!dados.experiencia_administrativa.trim())
        novosErros.experiencia_administrativa = "Campo obrigatório";
    }
    if (etapa === 2) {
      if (!dados.emissao_certidoes)
        novosErros.emissao_certidoes = "Selecione uma opção";
      if (!dados.emissao_alvaras)
        novosErros.emissao_alvaras = "Selecione uma opção";
      if (!dados.contratos_prestacao_servico)
        novosErros.contratos_prestacao_servico = "Selecione uma opção";
      if (!dados.certificados_digitais)
        novosErros.certificados_digitais = "Selecione uma opção";
      if (!dados.detalhamento_atividades.trim())
        novosErros.detalhamento_atividades = "Campo obrigatório";
    }
    if (etapa === 3) {
      if (!dados.pacote_office) novosErros.pacote_office = "Selecione uma opção";
      if (!dados.organizacao_documental.trim())
        novosErros.organizacao_documental = "Campo obrigatório";
    }
    if (etapa === 4) {
      if (!dados.motivacao.trim()) novosErros.motivacao = "Campo obrigatório";
      if (!dados.pretensao_salarial.trim())
        novosErros.pretensao_salarial = "Campo obrigatório";
      if (!dados.disponibilidade_horario)
        novosErros.disponibilidade_horario = "Selecione uma opção";
    }
    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  function avancar() {
    if (!validarEtapa()) return;
    if (etapa < ETAPAS.length - 1) {
      setEtapa(etapa + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      enviar();
    }
  }

  function voltar() {
    setEtapa(Math.max(0, etapa - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function enviar() {
    setEnviando(true);
    setErroEnvio("");
    const { error } = await supabase.from("candidatos_processos").insert([
      {
        ...dados,
        status: "Novo",
        criado_em: new Date().toISOString(),
      },
    ]);
    setEnviando(false);
    if (error) {
      setErroEnvio(
        "Ocorreu um erro ao enviar suas respostas. Tente novamente em instantes."
      );
      return;
    }
    setEnviado(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const estiloPagina = {
    minHeight: "100vh",
    background: "#F5F7FA",
    fontFamily: "'Century Gothic', Arial, sans-serif",
    padding: "32px 16px",
    display: "flex",
    justifyContent: "center",
  };

  const estiloCard = {
    background: "#fff",
    borderRadius: 16,
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    maxWidth: 640,
    width: "100%",
    padding: "32px 28px",
  };

  if (!iniciado) {
    return (
      <div style={estiloPagina}>
        <div style={estiloCard}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <h1 style={{ color: AZUL, marginBottom: 4 }}>genthe</h1>
            <p style={{ color: VERDE, fontWeight: 700, fontSize: 12, letterSpacing: 1 }}>
              GENTE QUE ENTENDE DE GENTE
            </p>
          </div>

          <h2 style={{ color: "#222", marginBottom: 4 }}>
            Vaga: Auxiliar de Processos
          </h2>
          <p style={{ color: "#666", marginBottom: 20 }}>
            Contabilidade — Campo Grande/MS, bairro Tiradentes
          </p>

          <div style={{ marginBottom: 20, lineHeight: 1.7, color: "#444", fontSize: 14 }}>
            <p><strong>Salário:</strong> R$ 2.000,00 bruto</p>
            <p><strong>Benefícios:</strong> Vale Alimentação R$ 300,00 e Vale Transporte, se necessário</p>
            <p><strong>Horário:</strong> Segunda a sexta feira, das 07h30 às 17h30, com intervalo para almoço</p>
            <p><strong>Contratação:</strong> CLT</p>
            <p style={{ marginTop: 12 }}>
              <strong>Principais atividades:</strong> emissão de certidões, providência e acompanhamento de alvarás,
              elaboração de contratos de prestação de serviços e acompanhamento das emissões de certificados digitais.
            </p>
          </div>

          <div
            style={{
              background: "#F0F5FA",
              borderRadius: 10,
              padding: 16,
              fontSize: 13,
              color: "#444",
              lineHeight: 1.6,
              marginBottom: 20,
            }}
          >
            <p style={{ margin: 0 }}>
              As informações fornecidas neste questionário serão utilizadas exclusivamente
              para fins de seleção e recrutamento, em conformidade com a Lei Geral de Proteção
              de Dados (Lei nº 13.709/2018). Seus dados serão armazenados com segurança, não
              serão compartilhados com terceiros sem sua autorização e poderão ser solicitados
              para exclusão a qualquer momento pelo e-mail contato@genthe.com.br.
            </p>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 8,
              fontSize: 13,
              color: "#333",
              marginBottom: 20,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={lgpdAceite}
              onChange={(e) => setLgpdAceite(e.target.checked)}
              style={{ marginTop: 2 }}
            />
            Li e concordo com o tratamento dos meus dados pessoais para fins de participação
            neste processo seletivo, conforme a LGPD.
          </label>

          <button
            disabled={!lgpdAceite}
            onClick={() => setIniciado(true)}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: 10,
              border: "none",
              background: lgpdAceite ? AZUL : "#ccc",
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              cursor: lgpdAceite ? "pointer" : "not-allowed",
            }}
          >
            Iniciar questionário →
          </button>
        </div>
      </div>
    );
  }

  if (enviado) {
    return (
      <div style={estiloPagina}>
        <div style={{ ...estiloCard, textAlign: "center" }}>
          <h1 style={{ color: AZUL }}>genthe</h1>
          <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
          <h2 style={{ color: "#222" }}>Questionário enviado com sucesso</h2>
          <p style={{ color: "#555", lineHeight: 1.7 }}>
            Obrigado por participar do processo seletivo para a vaga de Auxiliar de Processos.
            Sua candidatura será avaliada pela nossa equipe. Candidatos selecionados para as
            próximas etapas serão contatados em até 5 dias úteis. Caso não haja contato dentro
            desse prazo, entenda que seguimos com outros candidatos neste momento.
          </p>
          <p style={{ color: "#888", fontSize: 13, marginTop: 20 }}>
            contato@genthe.com.br · @gentheconsultoria
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={estiloPagina}>
      <div style={estiloCard}>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ color: AZUL, marginBottom: 4 }}>genthe</h2>
          <p style={{ color: "#666", fontSize: 13 }}>
            Etapa {etapa + 1} de {ETAPAS.length}: {ETAPAS[etapa]}
          </p>
          <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
            {ETAPAS.map((_, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 4,
                  borderRadius: 2,
                  background: i <= etapa ? VERDE : "#e0e0e0",
                }}
              />
            ))}
          </div>
        </div>

        <div onKeyDown={bloquearEnter}>
          {etapa === 0 && (
            <>
              <Campo label="Nome completo" erro={erros.nome} full>
                <Input value={dados.nome} onChange={set("nome")} />
              </Campo>
              <Campo label="CPF" erro={erros.cpf} full>
                <Input
                  value={dados.cpf}
                  onChange={(v) => set("cpf")(formatarCPF(v))}
                  placeholder="000.000.000-00"
                />
              </Campo>
              <Campo label="E-mail" erro={erros.email} full>
                <Input tipo="email" value={dados.email} onChange={set("email")} />
              </Campo>
              <Campo label="Telefone" erro={erros.telefone} full>
                <Input
                  value={dados.telefone}
                  onChange={(v) => set("telefone")(formatarTelefone(v))}
                  placeholder="(67) 90000-0000"
                />
              </Campo>
              <Campo label="Idade" erro={erros.idade} full>
                <Input tipo="number" value={dados.idade} onChange={set("idade")} />
              </Campo>
              <Campo label="Estado civil" erro={erros.estado_civil} full>
                <Radio
                  opcoes={["Solteiro(a)", "Casado(a)", "Divorciado(a)", "Viúvo(a)", "União estável"]}
                  value={dados.estado_civil}
                  onChange={set("estado_civil")}
                />
              </Campo>
              <Campo label="Possui filhos" erro={erros.filhos} full>
                <Radio opcoes={["Sim", "Não"]} value={dados.filhos} onChange={set("filhos")} />
              </Campo>
              <div style={grade}>
                <Campo label="Cidade" erro={erros.cidade}>
                  <Input value={dados.cidade} onChange={set("cidade")} />
                </Campo>
                <Campo label="Bairro" erro={erros.bairro}>
                  <Input value={dados.bairro} onChange={set("bairro")} />
                </Campo>
              </div>
              <Campo label="Com quem mora atualmente" erro={erros.mora_com} full>
                <Input value={dados.mora_com} onChange={set("mora_com")} placeholder="Ex: pais, sozinho, cônjuge" />
              </Campo>
            </>
          )}

          {etapa === 1 && (
            <>
              <Campo label="Escolaridade" erro={erros.escolaridade} full>
                <Select
                  value={dados.escolaridade}
                  onChange={set("escolaridade")}
                  placeholder="Selecione"
                  opcoes={[
                    "Ensino Médio completo",
                    "Ensino Médio incompleto",
                    "Ensino Superior cursando",
                    "Ensino Superior completo",
                  ]}
                />
              </Campo>
              <Campo label="Situação profissional atual" erro={erros.situacao_atual} full>
                <Input
                  value={dados.situacao_atual}
                  onChange={set("situacao_atual")}
                  placeholder="Ex: empregado, disponível para início imediato"
                />
              </Campo>
              <Campo label="Tempo de experiência em rotinas administrativas" erro={erros.tempo_experiencia} full>
                <Select
                  value={dados.tempo_experiencia}
                  onChange={set("tempo_experiencia")}
                  placeholder="Selecione"
                  opcoes={[
                    "Sem experiência",
                    "Menos de 1 ano",
                    "Entre 1 e 3 anos",
                    "Entre 3 e 5 anos",
                    "Mais de 5 anos",
                  ]}
                />
              </Campo>
              <Campo label="Descreva sua experiência profissional" erro={erros.experiencia_administrativa} full>
                <TextArea
                  value={dados.experiencia_administrativa}
                  onChange={set("experiencia_administrativa")}
                  placeholder="Empresas, cargos e principais responsabilidades"
                />
              </Campo>
              <Campo label="Já trabalhou em escritório de contabilidade" full>
                <Radio
                  opcoes={["Sim", "Não"]}
                  value={dados.experiencia_contabil}
                  onChange={set("experiencia_contabil")}
                />
              </Campo>
            </>
          )}

          {etapa === 2 && (
            <>
              <Campo label="Já emitiu certidões diversas" erro={erros.emissao_certidoes} full>
                <Radio
                  opcoes={["Sim", "Não"]}
                  value={dados.emissao_certidoes}
                  onChange={set("emissao_certidoes")}
                />
              </Campo>
              <Campo label="Já providenciou ou acompanhou alvarás" erro={erros.emissao_alvaras} full>
                <Radio
                  opcoes={["Sim", "Não"]}
                  value={dados.emissao_alvaras}
                  onChange={set("emissao_alvaras")}
                />
              </Campo>
              <Campo label="Já elaborou contratos de prestação de serviços" erro={erros.contratos_prestacao_servico} full>
                <Radio
                  opcoes={["Sim", "Não"]}
                  value={dados.contratos_prestacao_servico}
                  onChange={set("contratos_prestacao_servico")}
                />
              </Campo>
              <Campo label="Possui conhecimento sobre certificados digitais" erro={erros.certificados_digitais} full>
                <Radio
                  opcoes={["Sim", "Não"]}
                  value={dados.certificados_digitais}
                  onChange={set("certificados_digitais")}
                />
              </Campo>
              <Campo label="Detalhe sua experiência com essas atividades" erro={erros.detalhamento_atividades} full>
                <TextArea
                  value={dados.detalhamento_atividades}
                  onChange={set("detalhamento_atividades")}
                  placeholder="Descreva onde e como realizou essas atividades"
                />
              </Campo>
            </>
          )}

          {etapa === 3 && (
            <>
              <Campo label="Nível no Pacote Office" erro={erros.pacote_office} full>
                <Select
                  value={dados.pacote_office}
                  onChange={set("pacote_office")}
                  placeholder="Selecione"
                  opcoes={["Básico", "Intermediário", "Avançado"]}
                />
              </Campo>
              <Campo label="Como organiza a rotina de documentos e prazos" erro={erros.organizacao_documental} full>
                <TextArea
                  value={dados.organizacao_documental}
                  onChange={set("organizacao_documental")}
                  placeholder="Descreva seu método de organização"
                />
              </Campo>
            </>
          )}

          {etapa === 4 && (
            <>
              <Campo label="O que motiva você a buscar esta vaga" erro={erros.motivacao} full>
                <TextArea
                  value={dados.motivacao}
                  onChange={set("motivacao")}
                />
              </Campo>
              <div style={grade}>
                <Campo label="Pretensão salarial" erro={erros.pretensao_salarial}>
                  <Input value={dados.pretensao_salarial} onChange={set("pretensao_salarial")} placeholder="R$" />
                </Campo>
                <Campo label="Disponibilidade de horário" erro={erros.disponibilidade_horario}>
                  <Select
                    value={dados.disponibilidade_horario}
                    onChange={set("disponibilidade_horario")}
                    placeholder="Selecione"
                    opcoes={["Imediata", "A combinar", "Após aviso prévio"]}
                  />
                </Campo>
              </div>
              <Campo label="Como soube desta vaga" full>
                <Input value={dados.como_soube} onChange={set("como_soube")} />
              </Campo>
            </>
          )}
        </div>

        {erroEnvio && (
          <p style={{ color: "#D64545", fontSize: 13, marginTop: 8 }}>{erroEnvio}</p>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
          <button
            onClick={voltar}
            disabled={etapa === 0}
            style={{
              padding: "12px 20px",
              borderRadius: 8,
              border: "1px solid #ccc",
              background: "#fff",
              color: etapa === 0 ? "#ccc" : "#444",
              cursor: etapa === 0 ? "not-allowed" : "pointer",
            }}
          >
            ← Voltar
          </button>
          <button
            onClick={avancar}
            disabled={enviando}
            style={{
              padding: "12px 28px",
              borderRadius: 8,
              border: "none",
              background: AZUL,
              color: "#fff",
              fontWeight: 700,
              cursor: enviando ? "not-allowed" : "pointer",
            }}
          >
            {enviando
              ? "Enviando..."
              : etapa === ETAPAS.length - 1
              ? "Enviar"
              : "Avançar →"}
          </button>
        </div>
      </div>
    </div>
  );
}
