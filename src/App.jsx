import { useEffect, useMemo, useState } from "react";

import logoPetrobowl from "./assets/logo-petrobowl.png";
import logoSpe from "./assets/logo-spe.png";

export default function App() {
  const TEMPO_RESPOSTA = 20;

  const [perguntas, setPerguntas] = useState([]);
  const [areaSelecionada, setAreaSelecionada] = useState("");
  const [perguntaAtual, setPerguntaAtual] = useState(null);
  const [mostrarResposta, setMostrarResposta] = useState(false);
  const [tempo, setTempo] = useState(TEMPO_RESPOSTA);
  const [buzzerLiberado, setBuzzerLiberado] = useState(false);
  const [jogador, setJogador] = useState("");
  const [acertos, setAcertos] = useState(0);
  const [erros, setErros] = useState(0);

  const areas = useMemo(() => {
    return [...new Set(perguntas.map((item) => item.area))];
  }, [perguntas]);

  const perguntasFiltradas = useMemo(() => {
    return perguntas.filter((item) => item.area === areaSelecionada);
  }, [perguntas, areaSelecionada]);

  function tocarSom(tipo) {
    const audioContext = new window.AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    if (tipo === "liberar") oscillator.frequency.value = 600;
    if (tipo === "buzzer") oscillator.frequency.value = 950;
    if (tipo === "tempo") oscillator.frequency.value = 250;
    if (tipo === "certo") oscillator.frequency.value = 750;
    if (tipo === "errado") oscillator.frequency.value = 180;

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.35
    );

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.35);
  }

  function ativarTelaCheia() {
    const elemento = document.documentElement;

    if (elemento.requestFullscreen) {
      elemento.requestFullscreen();
    } else if (elemento.webkitRequestFullscreen) {
      elemento.webkitRequestFullscreen();
    } else if (elemento.msRequestFullscreen) {
      elemento.msRequestFullscreen();
    }
  }

  function importarCSV(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();

    leitor.onload = function (e) {
      const texto = e.target.result;

      const linhas = texto
        .split(/\r?\n/)
        .filter((linha) => linha.trim() !== "");

      const dados = linhas
        .slice(1)
        .map((linha) => {
          const partes = linha.match(/(".*?"|[^";]+)(?=\s*;|\s*$)/g);

          return {
            area: partes?.[0]?.replaceAll('"', "").trim(),
            pergunta: partes?.[1]?.replaceAll('"', "").trim(),
            resposta: partes?.slice(2).join(";").replaceAll('"', "").trim(),
          };
        })
        .filter((item) => item.area && item.pergunta && item.resposta);

      setPerguntas(dados);
      setAreaSelecionada(dados[0]?.area || "");
      setPerguntaAtual(null);
      setMostrarResposta(false);
      setTempo(TEMPO_RESPOSTA);
      setBuzzerLiberado(false);
      setJogador("");
      setAcertos(0);
      setErros(0);
    };

    leitor.readAsText(arquivo, "UTF-8");
  }

  function sortearPergunta() {
    if (perguntasFiltradas.length === 0) {
      alert("Importe o banco e escolha uma área.");
      return;
    }

    const indice = Math.floor(Math.random() * perguntasFiltradas.length);

    setPerguntaAtual(perguntasFiltradas[indice]);
    setMostrarResposta(false);
    setTempo(TEMPO_RESPOSTA);
    setBuzzerLiberado(false);
    setJogador("");
  }

  function liberarBuzzer() {
    if (!perguntaAtual) {
      alert("Primeiro sorteie uma pergunta.");
      return;
    }

    tocarSom("liberar");
    setTempo(TEMPO_RESPOSTA);
    setBuzzerLiberado(true);
    setJogador("");
    setMostrarResposta(false);
  }

  function acertou() {
    tocarSom("certo");
    setAcertos((valor) => valor + 1);
    sortearPergunta();
  }

  function errou() {
    tocarSom("errado");
    setErros((valor) => valor + 1);
    sortearPergunta();
  }

  useEffect(() => {
    if (!buzzerLiberado) return;

    if (tempo <= 0) {
      tocarSom("tempo");
      setBuzzerLiberado(false);
      setMostrarResposta(true);

      setTimeout(() => {
        sortearPergunta();
      }, 3000);

      return;
    }

    const intervalo = setInterval(() => {
      setTempo((tempoAtual) => tempoAtual - 1);
    }, 1000);

    return () => clearInterval(intervalo);
  }, [tempo, buzzerLiberado]);

  useEffect(() => {
    function detectarTecla(event) {
      if (!buzzerLiberado) return;
      if (jogador !== "") return;

      const tecla = event.key.toLowerCase();

      if (tecla === "a") {
        tocarSom("buzzer");
        setJogador("Jogador 1");
        setMostrarResposta(true);
        setBuzzerLiberado(false);
      }

      if (tecla === "s") {
        tocarSom("buzzer");
        setJogador("Jogador 2");
        setMostrarResposta(true);
        setBuzzerLiberado(false);
      }

      if (tecla === "d") {
        tocarSom("buzzer");
        setJogador("Jogador 3");
        setMostrarResposta(true);
        setBuzzerLiberado(false);
      }

      if (tecla === "f") {
        tocarSom("buzzer");
        setJogador("Jogador 4");
        setMostrarResposta(true);
        setBuzzerLiberado(false);
      }
    }

    window.addEventListener("keydown", detectarTecla);

    return () => {
      window.removeEventListener("keydown", detectarTecla);
    };
  }, [buzzerLiberado, jogador]);

  return (
    <div style={pagina}>
      <div style={containerPrincipal}>
        <header style={header}>
          <img
            src={logoPetrobowl}
            alt="PetroBowl"
            style={logoPetrobowlStyle}
          />

          <div style={tituloBox}>
            <h1 style={titulo}>
              PETROBOWL TEAM <span style={tituloVermelho}>UENF</span>
            </h1>
            <p style={subtitulo}>TREINAMENTO • QUIZ • BUZZER</p>
          </div>

          <img src={logoSpe} alt="SPE UENF" style={logoSpeStyle} />
        </header>

        <div style={linhaVermelha}></div>

        <main style={layout}>
          <aside style={sidebar}>
            <section style={cardSidebar}>
              <h2 style={cardTitulo}>📄 1. IMPORTAR BANCO</h2>

              <label style={uploadBotao}>
                ⬆ IMPORTAR CSV
                <input
                  type="file"
                  accept=".csv"
                  onChange={importarCSV}
                  style={{ display: "none" }}
                />
              </label>

              <p style={textoCinza}>Formato: area;pergunta;resposta</p>
            </section>

            <section style={cardSidebar}>
              <h2 style={cardTitulo}>📖 2. ÁREA DE ESTUDO</h2>

              <select
                value={areaSelecionada}
                onChange={(e) => {
                  setAreaSelecionada(e.target.value);
                  setPerguntaAtual(null);
                  setMostrarResposta(false);
                  setTempo(TEMPO_RESPOSTA);
                  setBuzzerLiberado(false);
                  setJogador("");
                }}
                style={select}
              >
                <option value="">Selecione uma área</option>
                {areas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>

              <div style={contagem}>
                <span>Total de perguntas:</span>
                <strong>{perguntas.length}</strong>
                <span>Nesta área:</span>
                <strong>{perguntasFiltradas.length}</strong>
              </div>
            </section>

            <section style={cardSidebar}>
              <h2 style={cardTitulo}>🏆 PLACAR</h2>

              <div style={placar}>
                <div style={placarAcerto}>
                  <span>✅ ACERTOS</span>
                  <strong>{acertos}</strong>
                </div>

                <div style={placarErro}>
                  <span>❌ ERROS</span>
                  <strong>{erros}</strong>
                </div>
              </div>
            </section>

            <section style={cardSidebar}>
              <h2 style={cardTitulo}>⌨️ BOTÕES</h2>

              <p style={botoesTexto}>
                A = Jogador 1
                <br />
                S = Jogador 2
                <br />
                D = Jogador 3
                <br />
                F = Jogador 4
              </p>
            </section>

            <button onClick={ativarTelaCheia} style={botaoFullscreen}>
              TELA CHEIA
            </button>
          </aside>

          <section style={painelJogo}>
            <div style={topoJogo}>
              <div style={areaBox}>
                <p style={labelVermelha}>ÁREA</p>
                <h2 style={areaTexto}>
                  {areaSelecionada || "Nenhuma área selecionada"}
                </h2>
              </div>

              <div style={tempoBox}>
                <p style={labelVermelha}>TEMPO</p>
                <div>
                  <strong style={tempoNumero}>{tempo}</strong>
                  <span style={tempoSegundo}>s</span>
                </div>
              </div>
            </div>

            <div style={perguntaBox}>
              <p style={labelVermelha}>PERGUNTA</p>

              <p style={perguntaTexto}>
                {perguntaAtual
                  ? perguntaAtual.pergunta
                  : "Importe o banco, escolha uma área e sorteie uma pergunta."}
              </p>

              <div style={statusBox}>
                👥{" "}
                {jogador !== ""
                  ? `${jogador} apertou primeiro!`
                  : buzzerLiberado
                  ? "Leia a pergunta e aguarde um jogador apertar."
                  : tempo === 0
                  ? "Tempo esgotado. Próxima pergunta em instantes..."
                  : "Leia a pergunta e depois clique em Liberar Botões."}
              </div>

              <div style={respostaBox}>
                <p style={labelVermelha}>RESPOSTA</p>

                <p style={respostaTexto}>
                  {mostrarResposta && perguntaAtual
                    ? perguntaAtual.resposta
                    : "— — —"}
                </p>
              </div>
            </div>

            <div style={linhaBotoes}>
              <button onClick={sortearPergunta} style={botaoAzul}>
                🎲 SORTEAR
              </button>

              <button onClick={liberarBuzzer} style={botaoAmarelo}>
                ⚡ LIBERAR
              </button>

              <button onClick={() => setMostrarResposta(true)} style={botaoCinza}>
                👁 RESPOSTA
              </button>

              <button onClick={acertou} style={botaoVerde}>
                ✅ CERTO
              </button>

              <button onClick={errou} style={botaoVermelho}>
                ❌ ERRADO
              </button>
            </div>
          </section>
        </main>

        <footer style={footer}>
          🏆 DISCIPLINE • KNOWLEDGE • TEAMWORK • EXCELLENCE
        </footer>
      </div>
    </div>
  );
}

const pagina = {
  position: "fixed",
  inset: 0,
  background:
    "radial-gradient(circle at top, #111827 0%, #020617 55%, #000 100%)",
  color: "white",
  fontFamily: "Arial, Helvetica, sans-serif",
  overflowY: "auto",
  overflowX: "hidden",
};

const containerPrincipal = {
  boxSizing: "border-box",
  width: "100%",
  minHeight: "100%",
  padding: "12px",
};

const header = {
  display: "grid",
  gridTemplateColumns: "110px minmax(0, 1fr) 110px",
  alignItems: "center",
  gap: "10px",
  width: "100%",
};

const logoPetrobowlStyle = {
  width: "78px",
  justifySelf: "start",
};

const logoSpeStyle = {
  width: "85px",
  justifySelf: "end",
};

const tituloBox = {
  textAlign: "center",
  minWidth: 0,
};

const titulo = {
  margin: 0,
  fontSize: "clamp(24px, 3vw, 48px)",
  fontWeight: "900",
  letterSpacing: "2px",
  textShadow: "0 3px 10px rgba(255,255,255,0.18)",
  whiteSpace: "nowrap",
};

const tituloVermelho = {
  color: "#dc2626",
};

const subtitulo = {
  marginTop: "6px",
  color: "#d1d5db",
  letterSpacing: "5px",
  fontSize: "clamp(9px, 0.9vw, 13px)",
};

const linhaVermelha = {
  height: "2px",
  background: "#dc2626",
  margin: "12px 0 14px",
};

const layout = {
  display: "grid",
  gridTemplateColumns: "280px minmax(0, 1fr)",
  gap: "12px",
  width: "100%",
  alignItems: "start",
};

const sidebar = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  minWidth: 0,
};

const cardSidebar = {
  background:
    "linear-gradient(145deg, rgba(17,24,39,0.98), rgba(3,7,18,0.98))",
  border: "1px solid rgba(255,255,255,0.22)",
  borderRadius: "12px",
  padding: "14px",
  boxShadow: "inset 0 0 25px rgba(255,255,255,0.03)",
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
};

const cardTitulo = {
  margin: "0 0 12px",
  fontSize: "16px",
};

const uploadBotao = {
  display: "block",
  textAlign: "center",
  background: "linear-gradient(145deg, #374151, #111827)",
  border: "1px solid rgba(255,255,255,0.25)",
  borderRadius: "8px",
  padding: "11px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "bold",
  width: "100%",
  boxSizing: "border-box",
};

const textoCinza = {
  color: "#d1d5db",
  marginBottom: 0,
  fontSize: "13px",
};

const select = {
  width: "100%",
  padding: "10px",
  borderRadius: "8px",
  fontSize: "14px",
  background: "#3f3f3f",
  color: "white",
  border: "1px solid rgba(255,255,255,0.45)",
  boxSizing: "border-box",
};

const contagem = {
  marginTop: "14px",
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gap: "7px",
  color: "#d1d5db",
  fontSize: "14px",
};

const placar = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "8px",
};

const placarAcerto = {
  border: "1px solid #22c55e",
  borderRadius: "10px",
  padding: "10px",
  textAlign: "center",
  background: "rgba(22,163,74,0.13)",
  color: "#86efac",
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  fontWeight: "bold",
  fontSize: "13px",
  boxSizing: "border-box",
};

const placarErro = {
  border: "1px solid #ef4444",
  borderRadius: "10px",
  padding: "10px",
  textAlign: "center",
  background: "rgba(220,38,38,0.13)",
  color: "#fca5a5",
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  fontWeight: "bold",
  fontSize: "13px",
  boxSizing: "border-box",
};

const botoesTexto = {
  color: "#d1d5db",
  fontSize: "15px",
  lineHeight: "1.5",
  margin: 0,
};

const botaoFullscreen = {
  background: "#0f766e",
  color: "white",
  border: "2px solid white",
  borderRadius: "12px",
  padding: "12px",
  fontSize: "14px",
  fontWeight: "bold",
  cursor: "pointer",
  width: "100%",
  boxSizing: "border-box",
};

const painelJogo = {
  background:
    "linear-gradient(145deg, rgba(15,23,42,0.98), rgba(2,6,23,0.98))",
  border: "1px solid rgba(255,255,255,0.23)",
  borderRadius: "16px",
  padding: "12px",
  boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
  width: "100%",
  minWidth: 0,
  maxWidth: "100%",
  overflow: "hidden",
  boxSizing: "border-box",
};

const topoJogo = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 120px",
  gap: "10px",
  width: "100%",
};

const areaBox = {
  border: "1px solid rgba(255,255,255,0.25)",
  borderRadius: "12px",
  padding: "14px",
  background: "rgba(0,0,0,0.24)",
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
};

const areaTexto = {
  margin: "8px 0 0",
  fontSize: "clamp(18px, 1.5vw, 24px)",
  fontStyle: "italic",
  overflowWrap: "break-word",
};

const tempoBox = {
  border: "1px solid #dc2626",
  borderRadius: "12px",
  padding: "10px",
  textAlign: "center",
  background: "rgba(0,0,0,0.45)",
  boxSizing: "border-box",
  width: "100%",
};

const tempoNumero = {
  fontSize: "30px",
  lineHeight: "1",
};

const tempoSegundo = {
  fontSize: "16px",
  marginLeft: "4px",
};

const labelVermelha = {
  margin: 0,
  color: "#ef4444",
  fontWeight: "900",
  fontSize: "15px",
  letterSpacing: "1px",
};

const perguntaBox = {
  marginTop: "12px",
  border: "1px solid rgba(255,255,255,0.25)",
  borderRadius: "12px",
  padding: "14px",
  background: "rgba(0,0,0,0.20)",
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
};

const perguntaTexto = {
  minHeight: "84px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  fontSize: "clamp(18px, 2.2vw, 30px)",
  lineHeight: "1.18",
  fontWeight: "900",
  fontStyle: "italic",
  textShadow: "0 3px 8px rgba(0,0,0,0.7)",
  overflowWrap: "anywhere",
  wordBreak: "break-word",
  margin: "10px 0",
};

const statusBox = {
  border: "1px solid #22c55e",
  color: "#4ade80",
  borderRadius: "10px",
  padding: "11px 12px",
  fontSize: "clamp(14px, 1.2vw, 20px)",
  background: "rgba(0,0,0,0.35)",
  boxSizing: "border-box",
  overflowWrap: "anywhere",
};

const respostaBox = {
  marginTop: "12px",
  border: "1px solid #dc2626",
  borderRadius: "10px",
  padding: "12px",
  background: "rgba(0,0,0,0.30)",
  boxSizing: "border-box",
};

const respostaTexto = {
  margin: "8px 0 0",
  textAlign: "center",
  fontSize: "clamp(17px, 1.6vw, 24px)",
  fontWeight: "bold",
  overflowWrap: "anywhere",
  wordBreak: "break-word",
};

const linhaBotoes = {
  marginTop: "12px",
  display: "grid",
  gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
  gap: "8px",
  width: "100%",
};

const botaoBase = {
  color: "white",
  border: "1px solid rgba(255,255,255,0.28)",
  borderRadius: "12px",
  padding: "12px 8px",
  fontSize: "clamp(11px, 1vw, 15px)",
  fontWeight: "900",
  cursor: "pointer",
  boxShadow: "inset 0 0 20px rgba(255,255,255,0.08)",
  width: "100%",
  minWidth: 0,
  whiteSpace: "normal",
  boxSizing: "border-box",
};

const botaoAzul = {
  ...botaoBase,
  background: "linear-gradient(145deg, #1d4ed8, #082f73)",
};

const botaoAmarelo = {
  ...botaoBase,
  background: "linear-gradient(145deg, #ca8a04, #713f12)",
};

const botaoCinza = {
  ...botaoBase,
  background: "linear-gradient(145deg, #4b5563, #111827)",
};

const botaoVerde = {
  ...botaoBase,
  background: "linear-gradient(145deg, #16a34a, #064e3b)",
};

const botaoVermelho = {
  ...botaoBase,
  background: "linear-gradient(145deg, #dc2626, #7f1d1d)",
};

const footer = {
  textAlign: "center",
  color: "#d1d5db",
  letterSpacing: "3px",
  fontSize: "10px",
  marginTop: "12px",
  width: "100%",
  paddingBottom: "4px",
};