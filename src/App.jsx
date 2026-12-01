import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "https://apidadosabertos.saude.gov.br/cnes/tipounidades";

// Fallback local caso a API do Ministério da Saúde demore ou bloqueie no navegador
const FALLBACK_DADOS = [
  { codigo_tipo_unidade: 1, descricao_tipo_unidade: "POSTO DE SAUDE" },
  { codigo_tipo_unidade: 2, descricao_tipo_unidade: "CENTRO DE SAUDE / UNIDADE BASICA" },
  { codigo_tipo_unidade: 4, descricao_tipo_unidade: "POLICLINICA" },
  { codigo_tipo_unidade: 5, descricao_tipo_unidade: "HOSPITAL GERAL" },
  { codigo_tipo_unidade: 7, descricao_tipo_unidade: "HOSPITAL ESPECIALIZADO" },
  { codigo_tipo_unidade: 15, descricao_tipo_unidade: "UNIDADE MISTA" },
  { codigo_tipo_unidade: 20, descricao_tipo_unidade: "PRONTO SOCORRO GERAL" },
  { codigo_tipo_unidade: 21, descricao_tipo_unidade: "PRONTO SOCORRO ESPECIALIZADO" },
  { codigo_tipo_unidade: 22, descricao_tipo_unidade: "CONSULTORIO ISOLADO" },
  { codigo_tipo_unidade: 36, descricao_tipo_unidade: "CLINICA ESPECIALIZADA / AMBULATORIO" },
  { codigo_tipo_unidade: 39, descricao_tipo_unidade: "UNIDADE DE APOIO DIAGNOSE E TERAPIA (SADT)" },
  { codigo_tipo_unidade: 40, descricao_tipo_unidade: "UNIDADE MOVEL TERRESTRE" },
  { codigo_tipo_unidade: 42, descricao_tipo_unidade: "UNIDADE MOVEL DE NIVEL PRE-HOSPITALAR" },
  { codigo_tipo_unidade: 43, descricao_tipo_unidade: "FARMACIA" },
  { codigo_tipo_unidade: 50, descricao_tipo_unidade: "UNIDADE DE VIGILANCIA EM SAUDE" },
  { codigo_tipo_unidade: 60, descricao_tipo_unidade: "COOPERATIVA OU EMPRESA DE CESSAO DE TRABALHADORES" },
  { codigo_tipo_unidade: 61, descricao_tipo_unidade: "CENTRO DE PARTO NORMAL - ISOLADO" },
  { codigo_tipo_unidade: 62, descricao_tipo_unidade: "HOSPITAL / DIA - ISOLADO" },
  { codigo_tipo_unidade: 67, descricao_tipo_unidade: "LABORATORIO CENTRAL DE SAUDE PUBLICA (LACEN)" },
  { codigo_tipo_unidade: 68, descricao_tipo_unidade: "CENTRAL DE GESTAO EM SAUDE" },
  { codigo_tipo_unidade: 69, descricao_tipo_unidade: "CENTRO DE ATENCAO HEMOTERAPICA E/OU HEMATOLOGICA" },
  { codigo_tipo_unidade: 70, descricao_tipo_unidade: "CENTRO DE ATENCAO PSICOSSOCIAL (CAPS)" },
  { codigo_tipo_unidade: 71, descricao_tipo_unidade: "CENTRO DE APOIO A SAUDE DA FAMILIA (CASF)" },
  { codigo_tipo_unidade: 72, descricao_tipo_unidade: "UNIDADE DE ATENCAO A SAUDE INDIGENA" },
  { codigo_tipo_unidade: 73, descricao_tipo_unidade: "PRONTO ATENDIMENTO" },
  { codigo_tipo_unidade: 74, descricao_tipo_unidade: "POLO ACADEMIA DA SAUDE" },
  { codigo_tipo_unidade: 75, descricao_tipo_unidade: "TELESSAUDE" },
  { codigo_tipo_unidade: 76, descricao_tipo_unidade: "CENTRAL DE REGULACAO MEDICA DAS URGENCIAS" },
  { codigo_tipo_unidade: 77, descricao_tipo_unidade: "SERVICO DE ATENCAO DOMICILIAR ISOLADO (HOME CARE)" },
  { codigo_tipo_unidade: 78, descricao_tipo_unidade: "UNIDADE DE ATENCAO EM REGIME RESIDENCIAL" },
  { codigo_tipo_unidade: 79, descricao_tipo_unidade: "OFICINA ORTOPEDICA" },
  { codigo_tipo_unidade: 80, descricao_tipo_unidade: "LABORATORIO DE SAUDE PUBLICA" },
  { codigo_tipo_unidade: 81, descricao_tipo_unidade: "CENTRAL DE REGULACAO DO ACESSO" },
  { codigo_tipo_unidade: 82, descricao_tipo_unidade: "CENTRAL DE NOTIFICACAO, CAPTACAO E DISTRIBUICAO DE ORGAOS ESTADUAL" },
  { codigo_tipo_unidade: 83, descricao_tipo_unidade: "POLO DE PREVENCAO DE DOENCAS E AGRAVOS E PROMOCAO DA SAUDE" },
];

function classificarCategoria(descricao = "") {
  const texto = descricao.toUpperCase();
  if (texto.includes("HOSPITAL") || texto.includes("PRONTO") || texto.includes("URGENCIA")) {
    return "Urgência e Hospitalar";
  }
  if (
    texto.includes("BASICA") ||
    texto.includes("POSTO") ||
    texto.includes("FAMILIA") ||
    texto.includes("ACADEMIA") ||
    texto.includes("PREVENCAO") ||
    texto.includes("INDIGENA")
  ) {
    return "Atenção Básica e Promoção";
  }
  if (
    texto.includes("LABORATORIO") ||
    texto.includes("DIAGNOSE") ||
    texto.includes("FARMACIA") ||
    texto.includes("HEMOTERAPICA") ||
    texto.includes("ORTOPEDICA")
  ) {
    return "Apoio Diagnóstico e Insumos";
  }
  if (texto.includes("REGULACAO") || texto.includes("GESTAO") || texto.includes("NOTIFICACAO") || texto.includes("VIGILANCIA")) {
    return "Gestão, Regulação e Vigilância";
  }
  return "Atenção Especializada e Outros";
}

function extrairLista(json) {
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.data)) return json.data;
  if (Array.isArray(json?.tipounidades)) return json.tipounidades;
  if (Array.isArray(json?.results)) return json.results;
  if (Array.isArray(json?.conteudo)) return json.conteudo;
  return [];
}

function calcularEstatisticas(valores) {
  if (!valores.length) {
    return { media: 0, mediana: 0, min: 0, max: 0, desvio: 0 };
  }
  const ordenados = [...valores].sort((a, b) => a - b);
  const soma = ordenados.reduce((acc, n) => acc + n, 0);
  const media = soma / ordenados.length;

  const meio = Math.floor(ordenados.length / 2);
  const mediana =
    ordenados.length % 2 !== 0
      ? ordenados[meio]
      : (ordenados[meio - 1] + ordenados[meio]) / 2;

  const variancia =
    ordenados.reduce((acc, n) => acc + Math.pow(n - media, 2), 0) / ordenados.length;
  const desvio = Math.sqrt(variancia);

  return {
    media,
    mediana,
    min: ordenados[0],
    max: ordenados[ordenados.length - 1],
    desvio,
  };
}

export default function App() {
  const [itensBrutos, setItensBrutos] = useState(FALLBACK_DADOS);
  const [origemDados, setOrigemDados] = useState("Base local de contingência (CNES)");
  const [carregando, setCarregando] = useState(true);

  // Filtros 100% por seleção (sem campo de texto)
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("TODAS");
  const [faixaCodigo, setFaixaCodigo] = useState("TODAS");
  const [tamanhoNome, setTamanhoNome] = useState("TODAS");
  const [ordenacao, setOrdenacao] = useState("codigo_asc");
  const [limiteGrafico, setLimiteGrafico] = useState(8);

  useEffect(() => {
    let ativo = true;
    async function carregarAPI() {
      try {
        const resposta = await fetch(API_URL);
        if (!resposta.ok) throw new Error("Falha na requisição");
        const json = await resposta.json();
        const lista = extrairLista(json)
          .map((item) => {
            const codigo = Number(
              item.codigo_tipo_unidade ?? item.codigo ?? item.id ?? 0
            );
            const descricao = String(
              item.descricao_tipo_unidade ?? item.descricao ?? item.nome ?? ""
            ).trim();
            return {
              codigo_tipo_unidade: codigo,
              descricao_tipo_unidade: descricao,
            };
          })
          .filter((item) => item.codigo_tipo_unidade > 0 && item.descricao_tipo_unidade);

        if (ativo && lista.length > 0) {
          setItensBrutos(lista);
          setOrigemDados("API aberta do Ministério da Saúde (/cnes/tipounidades)");
        }
      } catch {
        if (ativo) {
          setItensBrutos(FALLBACK_DADOS);
          setOrigemDados("Base local de contingência (API indisponível no momento)");
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    carregarAPI();
    return () => {
      ativo = false;
    };
  }, []);

  const itensEnriquecidos = useMemo(() => {
    return itensBrutos.map((item) => {
      const categoria = classificarCategoria(item.descricao_tipo_unidade);
      const qtdCaracteres = item.descricao_tipo_unidade.length;
      const qtdPalavras = item.descricao_tipo_unidade.split(/\s+/).filter(Boolean).length;
      return {
        ...item,
        categoria,
        qtdCaracteres,
        qtdPalavras,
      };
    });
  }, [itensBrutos]);

  const categoriasDisponiveis = useMemo(() => {
    const unicas = Array.from(new Set(itensEnriquecidos.map((i) => i.categoria)));
    return ["TODAS", ...unicas];
  }, [itensEnriquecidos]);

  const dadosFiltrados = useMemo(() => {
    const filtrados = itensEnriquecidos.filter((item) => {
      if (categoriaSelecionada !== "TODAS" && item.categoria !== categoriaSelecionada) {
        return false;
      }

      if (faixaCodigo === "1_25" && (item.codigo_tipo_unidade < 1 || item.codigo_tipo_unidade > 25)) {
        return false;
      }
      if (faixaCodigo === "26_60" && (item.codigo_tipo_unidade < 26 || item.codigo_tipo_unidade > 60)) {
        return false;
      }
      if (faixaCodigo === "61_mais" && item.codigo_tipo_unidade < 61) {
        return false;
      }

      if (tamanhoNome === "curta" && item.qtdPalavras > 3) return false;
      if (tamanhoNome === "media" && (item.qtdPalavras < 4 || item.qtdPalavras > 6)) return false;
      if (tamanhoNome === "longa" && item.qtdPalavras < 7) return false;

      return true;
    });

    const ordenados = [...filtrados];
    if (ordenacao === "codigo_asc") {
      ordenados.sort((a, b) => a.codigo_tipo_unidade - b.codigo_tipo_unidade);
    } else if (ordenacao === "codigo_desc") {
      ordenados.sort((a, b) => b.codigo_tipo_unidade - a.codigo_tipo_unidade);
    } else if (ordenacao === "nome_asc") {
      ordenados.sort((a, b) =>
        a.descricao_tipo_unidade.localeCompare(b.descricao_tipo_unidade, "pt-BR")
      );
    } else if (ordenacao === "palavras_desc") {
      ordenados.sort((a, b) => b.qtdPalavras - a.qtdPalavras);
    }

    return ordenados;
  }, [itensEnriquecidos, categoriaSelecionada, faixaCodigo, tamanhoNome, ordenacao]);

  const resumoCategorias = useMemo(() => {
    const mapa = new Map();
    for (const item of dadosFiltrados) {
      mapa.set(item.categoria, (mapa.get(item.categoria) || 0) + 1);
    }
    return Array.from(mapa.entries())
      .map(([categoria, quantidade]) => ({
        categoria,
        quantidade,
        percentual: dadosFiltrados.length
          ? ((quantidade / dadosFiltrados.length) * 100).toFixed(1)
          : "0.0",
      }))
      .sort((a, b) => b.quantidade - a.quantidade);
  }, [dadosFiltrados]);

  const statsPalavras = useMemo(
    () => calcularEstatisticas(dadosFiltrados.map((d) => d.qtdPalavras)),
    [dadosFiltrados]
  );

  const statsCaracteres = useMemo(
    () => calcularEstatisticas(dadosFiltrados.map((d) => d.qtdCaracteres)),
    [dadosFiltrados]
  );

  const itensGrafico = useMemo(
    () => dadosFiltrados.slice(0, Number(limiteGrafico)),
    [dadosFiltrados, limiteGrafico]
  );

  const maiorValorGrafico = useMemo(() => {
    if (!itensGrafico.length) return 1;
    return Math.max(...itensGrafico.map((i) => i.qtdPalavras), 1);
  }, [itensGrafico]);

  function limparFiltros() {
    setCategoriaSelecionada("TODAS");
    setFaixaCodigo("TODAS");
    setTamanhoNome("TODAS");
    setOrdenacao("codigo_asc");
    setLimiteGrafico(8);
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="badge">CNES • Painel Reativo</div>
        <h2>Filtros</h2>
        <p className="sidebar-sub">
          Selecione as opções para recalcular tudo na hora sem recarregar a página.
        </p>

        <div className="filtro-grupo">
          <label htmlFor="select-categoria">Área / Perfil da unidade</label>
          <select
            id="select-categoria"
            value={categoriaSelecionada}
            onChange={(e) => setCategoriaSelecionada(e.target.value)}
          >
            {categoriasDisponiveis.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "TODAS" ? "Todas as áreas" : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="filtro-grupo">
          <label htmlFor="select-faixa">Faixa do código CNES</label>
          <select
            id="select-faixa"
            value={faixaCodigo}
            onChange={(e) => setFaixaCodigo(e.target.value)}
          >
            <option value="TODAS">Todos os códigos</option>
            <option value="1_25">Códigos 1 a 25</option>
            <option value="26_60">Códigos 26 a 60</option>
            <option value="61_mais">Código 61 ou maior</option>
          </select>
        </div>

        <div className="filtro-grupo">
          <label htmlFor="select-tamanho">Extensão da descrição</label>
          <select
            id="select-tamanho"
            value={tamanhoNome}
            onChange={(e) => setTamanhoNome(e.target.value)}
          >
            <option value="TODAS">Qualquer tamanho</option>
            <option value="curta">Curta (até 3 palavras)</option>
            <option value="media">Média (4 a 6 palavras)</option>
            <option value="longa">Longa (7 palavras ou mais)</option>
          </select>
        </div>

        <div className="filtro-grupo">
          <label htmlFor="select-ordem">Ordenar resultados por</label>
          <select
            id="select-ordem"
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value)}
          >
            <option value="codigo_asc">Código (menor para maior)</option>
            <option value="codigo_desc">Código (maior para menor)</option>
            <option value="nome_asc">Nome da unidade (A–Z)</option>
            <option value="palavras_desc">Mais palavras na descrição</option>
          </select>
        </div>

        <div className="filtro-grupo">
          <label htmlFor="select-limite">Itens no gráfico</label>
          <select
            id="select-limite"
            value={limiteGrafico}
            onChange={(e) => setLimiteGrafico(Number(e.target.value))}
          >
            <option value={5}>Top 5 unidades</option>
            <option value={8}>Top 8 unidades</option>
            <option value={12}>Top 12 unidades</option>
          </select>
        </div>

        <button type="button" className="btn-limpar" onClick={limparFiltros}>
          Resetar seleções
        </button>

        <div className="fonte-box">
          <strong>Fonte:</strong> {origemDados}
        </div>
      </aside>

      <main className="main-content">
        <header className="topo-card">
          <div className="topo-linha">
            <div>
              <h1>Tipologias de Unidades de Saúde (CNES)</h1>
              <p className="pergunta-saude">
                <strong>Pergunta de saúde pública:</strong> Como as tipologias de unidades do
                catálogo CNES se distribuem entre diferentes áreas assistenciais e níveis de
                especificação, e o que esse recorte permite concluir sobre a rede de saúde?
              </p>
            </div>
            <span className="contador-pill">
              {carregando ? "Carregando..." : `${dadosFiltrados.length} tipologia(s)`}
            </span>
          </div>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <span>TIPOLOGIAS NO FILTRO</span>
            <strong>{dadosFiltrados.length}</strong>
            <small>de {itensEnriquecidos.length} no catálogo</small>
          </div>
          <div className="stat-card">
            <span>MÉDIA (PALAVRAS / NOME)</span>
            <strong>{statsPalavras.media.toFixed(2)}</strong>
            <small>Mín {statsPalavras.min} • Máx {statsPalavras.max}</small>
          </div>
          <div className="stat-card">
            <span>MEDIANA (PALAVRAS)</span>
            <strong>{statsPalavras.mediana.toFixed(1)}</strong>
            <small>Média de {statsCaracteres.media.toFixed(1)} caracteres</small>
          </div>
          <div className="stat-card">
            <span>DESVIO PADRÃO (PALAVRAS)</span>
            <strong>{statsPalavras.desvio.toFixed(2)}</strong>
            <small>
              Códigos de {statsPalavras.min ? statsEstatisticasCodigo(dadosFiltrados) : "-"}
            </small>
          </div>
        </section>

        <section className="grid-duplo">
          <div className="painel-card">
            <div className="painel-cabecalho">
              <h2>Extensão da descrição por tipologia (palavras)</h2>
              <span>Mostrando {itensGrafico.length}</span>
            </div>

            {itensGrafico.length === 0 ? (
              <p className="vazio-msg">Nenhuma tipologia corresponde a essa combinação de filtros.</p>
            ) : (
              <div className="grafico-lista">
                {itensGrafico.map((item) => {
                  const larguraPct = Math.max(
                    12,
                    Math.round((item.qtdPalavras / maiorValorGrafico) * 100)
                  );
                  return (
                    <div className="barra-linha" key={item.codigo_tipo_unidade}>
                      <div className="barra-rotulo" title={item.descricao_tipo_unidade}>
                        <span className="cod-tag">#{item.codigo_tipo_unidade}</span>
                        <span className="nome-curto">{item.descricao_tipo_unidade}</span>
                      </div>
                      <div className="barra-trilho-wrap">
                        <div className="barra-trilho">
                          <div
                            className="barra-preenchida"
                            style={{ width: `${larguraPct}%` }}
                          />
                        </div>
                        <span className="barra-valor">{item.qtdPalavras} pal.</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="painel-card">
            <div className="painel-cabecalho">
              <h2>Distribuição por área agrupada</h2>
              <span>{resumoCategorias.length} grupos</span>
            </div>

            {resumoCategorias.length === 0 ? (
              <p className="vazio-msg">Sem dados para resumir neste filtro.</p>
            ) : (
              <div className="categorias-lista">
                {resumoCategorias.map((grupo) => (
                  <div className="categoria-item" key={grupo.categoria}>
                    <div className="categoria-topo">
                      <strong>{grupo.categoria}</strong>
                      <span>
                        {grupo.quantidade} ({grupo.percentual}%)
                      </span>
                    </div>
                    <div className="barra-trilho fina">
                      <div
                        className="barra-preenchida secundaria"
                        style={{ width: `${grupo.percentual}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="painel-card">
          <div className="painel-cabecalho">
            <h2>Conclusão numérica e limites da análise</h2>
          </div>

          <p className="texto-conclusao">
            No recorte atual (<strong>{categoriaSelecionada === "TODAS" ? "Todas as áreas" : categoriaSelecionada}</strong>),
            há <strong>{dadosFiltrados.length}</strong> tipologias listadas, com média de{" "}
            <strong>{statsPalavras.media.toFixed(2)}</strong> palavras por descrição (mediana de{" "}
            <strong>{statsPalavras.mediana.toFixed(1)}</strong> e desvio padrão de{" "}
            <strong>{statsPalavras.desvio.toFixed(2)}</strong>).{" "}
            {resumoCategorias[0] ? (
              <>
                O grupo mais frequente nesse filtro é{" "}
                <strong>{resumoCategorias[0].categoria}</strong>, concentrando{" "}
                <strong>{resumoCategorias[0].percentual}%</strong> das tipologias selecionadas.
              </>
            ) : null}
          </p>

          <div className="limites-box">
            <strong>Limites honestos da análise:</strong> o endpoint <code>/cnes/tipounidades</code>{" "}
            representa os <em>tipos de estabelecimentos cadastrados no catálogo do CNES</em>, e não
            a quantidade real de unidades instaladas em cada município, taxa de ocupação, volume de
            atendimentos, equipes disponíveis ou qualidade assistencial. Além disso, o agrupamento
            por área foi construído a partir de palavras-chave na descrição textual para fins
            exploratórios.
          </div>
        </section>

        <section className="painel-card">
          <div className="painel-cabecalho">
            <h2>Tabela de registros filtrados</h2>
            <span>{dadosFiltrados.length} linha(s)</span>
          </div>

          <div className="tabela-wrap">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Tipologia da unidade</th>
                  <th>Área agrupada</th>
                  <th>Palavras</th>
                  <th>Caracteres</th>
                </tr>
              </thead>
              <tbody>
                {dadosFiltrados.map((item) => (
                  <tr key={item.codigo_tipo_unidade}>
                    <td>{item.codigo_tipo_unidade}</td>
                    <td>{item.descricao_tipo_unidade}</td>
                    <td>{item.categoria}</td>
                    <td>{item.qtdPalavras}</td>
                    <td>{item.qtdCaracteres}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function statsEstatisticasCodigo(lista) {
  if (!lista.length) return "-";
  const codigos = lista.map((i) => i.codigo_tipo_unidade);
  return `${Math.min(...codigos)} a ${Math.max(...codigos)}`;
}