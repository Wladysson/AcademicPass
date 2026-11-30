import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../stores/authStore";
import "../styles/SimuladoView.css";

const INITIAL_CONFIG = {
  title: "",
  area: "",
  discipline: "",
  institution: "",
  examYear: "",
  questionCount: 30,
  duration: 180,
  difficulty: "MISTA",
  source: "BOTH",
  generalQuestions: 10,
  specificQuestions: 20,
  objectiveQuestions: 30,
  discursiveQuestions: 0,
  includeCommentary: false,
  randomizeQuestions: true,
  randomizeAlternatives: true,
};

const MAX_FILE_SIZE = 30 * 1024 * 1024;
const MAX_FILES = 10;

const ACCEPTED_FILE_TYPES = [
  "application/pdf",
];

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileExtension(filename) {
  return filename.split(".").pop()?.toUpperCase() ?? "ARQUIVO";
}

function getFileId(file) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

function validateFile(file) {
  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    return "Formato inválido. Envie somente arquivos PDF.";
  }

  if (file.size > MAX_FILE_SIZE) {
    return "O arquivo ultrapassa o limite de 30 MB.";
  }

  return null;
}

export default function SimuladoView() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const { user, logout } = useAuthStore();

  const [config, setConfig] = useState(INITIAL_CONFIG);
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");

  const professorName =
    user?.name ??
    user?.nome ??
    user?.username ??
    "Professor";

  const totalConfiguredQuestions = useMemo(() => {
    return (
      Number(config.generalQuestions) +
      Number(config.specificQuestions)
    );
  }, [config.generalQuestions, config.specificQuestions]);

  const totalQuestionTypes = useMemo(() => {
    return (
      Number(config.objectiveQuestions) +
      Number(config.discursiveQuestions)
    );
  }, [config.objectiveQuestions, config.discursiveQuestions]);

  const totalFileSize = useMemo(() => {
    return files.reduce((total, file) => total + file.size, 0);
  }, [files]);

  function updateConfig(field, value) {
    setConfig((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function addFiles(selectedFiles) {
    const incomingFiles = Array.from(selectedFiles);

    if (incomingFiles.length === 0) {
      return;
    }

    setFileError("");

    const validFiles = [];
    const errors = [];

    incomingFiles.forEach((file) => {
      const error = validateFile(file);

      if (error) {
        errors.push(`${file.name}: ${error}`);
        return;
      }

      validFiles.push(file);
    });

    setFiles((previous) => {
      const merged = [...previous];

      validFiles.forEach((file) => {
        const alreadyExists = merged.some(
          (existing) => getFileId(existing) === getFileId(file)
        );

        if (!alreadyExists) {
          merged.push(file);
        }
      });

      if (merged.length > MAX_FILES) {
        errors.push(`O limite é de ${MAX_FILES} arquivos PDF.`);
        return merged.slice(0, MAX_FILES);
      }

      return merged;
    });

    if (errors.length > 0) {
      setFileError(errors.join(" "));
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function removeFile(fileId) {
    setFiles((previous) =>
      previous.filter((file) => getFileId(file) !== fileId)
    );

    setFileError("");
  }

  function handleFileInput(event) {
    addFiles(event.target.files);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);

    addFiles(event.dataTransfer.files);
  }

  function validateForm() {
    if (!config.title.trim()) {
      return "Informe um título para o simulado.";
    }

    if (!config.area.trim()) {
      return "Informe a área de conhecimento.";
    }

    if (config.questionCount < 1 || config.questionCount > 100) {
      return "A quantidade de questões deve estar entre 1 e 100.";
    }

    if (config.duration < 1) {
      return "Informe uma duração válida para a avaliação.";
    }

    if (
      config.source === "DOCUMENTS" &&
      files.length === 0
    ) {
      return "Adicione pelo menos um PDF para utilizar essa fonte.";
    }

    if (
      config.source === "BOTH" &&
      files.length === 0
    ) {
      return "Adicione materiais complementares ou escolha outra fonte.";
    }

    if (
      config.generalQuestions < 0 ||
      config.specificQuestions < 0
    ) {
      return "A distribuição de questões não pode conter valores negativos.";
    }

    if (totalConfiguredQuestions !== Number(config.questionCount)) {
      return "A soma das questões de formação geral e componente específico deve corresponder ao total configurado.";
    }

    if (totalQuestionTypes !== Number(config.questionCount)) {
      return "A soma das questões objetivas e discursivas deve corresponder ao total configurado.";
    }

    return null;
  }

  function handleSubmit(event) {
    event.preventDefault();

    setFormError("");

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    const simulationData = {
      ...config,
      files,
    };

    console.log("Configuração do simulado:", simulationData);

    setFormError(
      "Configuração validada. A integração com o serviço de geração de simulados ainda precisa ser conectada."
    );
  }

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // Mantém a saída disponível mesmo quando a API falha.
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <main className="simulado-page">
      <header className="simulado-header">
        <div className="simulado-header__container">
          <div className="simulado-brand" aria-label="AcademicPass">
            <span className="simulado-brand__symbol">A</span>

            <span className="simulado-brand__information">
              <strong>AcademicPass</strong>
            </span>
          </div>

          <div className="simulado-header__actions">
            <button
              type="button"
              className="simulado-back-button"
              onClick={() => navigate("/professor/dashboard")}
            >
              <span aria-hidden="true">←</span>
              Painel do professor
            </button>

            <div className="simulado-user">
              <span className="simulado-user__avatar">
                {professorName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part.charAt(0))
                  .join("")
                  .toUpperCase()}
              </span>

              <span className="simulado-user__name">
                {professorName}
              </span>
            </div>

            <button
              type="button"
              className="simulado-logout"
              onClick={handleLogout}
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="simulado-main">
        <section className="simulado-introduction">
          <div className="simulado-introduction__content">
            <div>
              <span className="simulado-eyebrow">
                AVALIAÇÃO ACADÊMICA
              </span>

              <h1>Central de simulados</h1>

              <p>
                Elabore avaliações personalizadas utilizando o banco
                de questões do ENADE e seus próprios materiais
                educacionais.
              </p>
            </div>
          </div>
        </section>

        <section className="simulado-overview">
          <article className="simulado-overview__item">
            <span className="simulado-overview__icon">
              Q
            </span>

            <div>
              <strong>{config.questionCount}</strong>
              <span>Questões planejadas</span>
            </div>
          </article>

          <article className="simulado-overview__item">
            <span className="simulado-overview__icon simulado-overview__icon--green">
              T
            </span>

            <div>
              <strong>{config.duration} min</strong>
              <span>Duração configurada</span>
            </div>
          </article>

          <article className="simulado-overview__item">
            <span className="simulado-overview__icon simulado-overview__icon--purple">
              PDF
            </span>

            <div>
              <strong>{files.length}</strong>
              <span>Materiais adicionados</span>
            </div>
          </article>
        </section>

        <form
          className="simulado-form"
          onSubmit={handleSubmit}
        >
          <section className="simulado-section">
            <div className="simulado-section__heading">
              <div className="simulado-section__number">
                01
              </div>

              <div>
                <h2>Identificação da avaliação</h2>

                <p>
                  Defina as informações gerais do simulado.
                </p>
              </div>
            </div>

            <div className="simulado-fields">
              <div className="simulado-field simulado-field--full">
                <label htmlFor="simulation-title">
                  Título do simulado
                  <span>*</span>
                </label>

                <input
                  id="simulation-title"
                  type="text"
                  placeholder="Ex.: Simulado ENADE — Administração"
                  value={config.title}
                  onChange={(event) =>
                    updateConfig("title", event.target.value)
                  }
                  maxLength={120}
                  required
                />
              </div>

              <div className="simulado-field">
                <label htmlFor="simulation-area">
                  Área de conhecimento
                  <span>*</span>
                </label>

                <input
                  id="simulation-area"
                  type="text"
                  placeholder="Ex.: Ciências Sociais Aplicadas"
                  value={config.area}
                  onChange={(event) =>
                    updateConfig("area", event.target.value)
                  }
                  required
                />
              </div>

              <div className="simulado-field">
                <label htmlFor="simulation-discipline">
                  Curso ou disciplina
                </label>

                <input
                  id="simulation-discipline"
                  type="text"
                  placeholder="Ex.: Administração"
                  value={config.discipline}
                  onChange={(event) =>
                    updateConfig("discipline", event.target.value)
                  }
                />
              </div>

              <div className="simulado-field">
                <label htmlFor="simulation-institution">
                  Instituição
                </label>

                <input
                  id="simulation-institution"
                  type="text"
                  placeholder="Nome da instituição"
                  value={config.institution}
                  onChange={(event) =>
                    updateConfig("institution", event.target.value)
                  }
                />
              </div>

              <div className="simulado-field">
                <label htmlFor="simulation-year">
                  Edição de referência
                </label>

                <input
                  id="simulation-year"
                  type="number"
                  placeholder="Ex.: 2025"
                  min="2004"
                  max="2100"
                  value={config.examYear}
                  onChange={(event) =>
                    updateConfig("examYear", event.target.value)
                  }
                />
              </div>
            </div>
          </section>

          <section className="simulado-section">
            <div className="simulado-section__heading">
              <div className="simulado-section__number">
                02
              </div>

              <div>
                <h2>Fontes de conteúdo</h2>

                <p>
                  Escolha de onde virão as questões e os conteúdos
                  utilizados na avaliação.
                </p>
              </div>
            </div>

            <div className="simulado-source-options">
              <label
                className={`simulado-source-option ${
                  config.source === "BANK"
                    ? "simulado-source-option--active"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="simulation-source"
                  value="BANK"
                  checked={config.source === "BANK"}
                  onChange={() => updateConfig("source", "BANK")}
                />

                <span className="simulado-source-option__icon">
                  Q
                </span>

                <span className="simulado-source-option__content">
                  <strong>Banco de questões</strong>

                  <small>
                    Utilize questões já indexadas no AcademicPass.
                  </small>
                </span>

                <span className="simulado-source-option__check" />
              </label>

              <label
                className={`simulado-source-option ${
                  config.source === "DOCUMENTS"
                    ? "simulado-source-option--active"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="simulation-source"
                  value="DOCUMENTS"
                  checked={config.source === "DOCUMENTS"}
                  onChange={() => updateConfig("source", "DOCUMENTS")}
                />

                <span className="simulado-source-option__icon simulado-source-option__icon--green">
                  PDF
                </span>

                <span className="simulado-source-option__content">
                  <strong>Meus documentos</strong>

                  <small>
                    Utilize materiais educacionais enviados por você.
                  </small>
                </span>

                <span className="simulado-source-option__check" />
              </label>

              <label
                className={`simulado-source-option ${
                  config.source === "BOTH"
                    ? "simulado-source-option--active"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="simulation-source"
                  value="BOTH"
                  checked={config.source === "BOTH"}
                  onChange={() => updateConfig("source", "BOTH")}
                />

                <span className="simulado-source-option__icon simulado-source-option__icon--purple">
                  +
                </span>

                <span className="simulado-source-option__content">
                  <strong>Fontes combinadas</strong>

                  <small>
                    Combine o acervo ENADE com seus documentos.
                  </small>
                </span>

                <span className="simulado-source-option__check" />
              </label>
            </div>

            {config.source !== "BANK" && (
              <div className="simulado-upload">
                <div className="simulado-upload__heading">
                  <div>
                    <h3>Materiais complementares</h3>

                    <p>
                      Envie documentos PDF para compor a base de
                      conhecimento da avaliação.
                    </p>
                  </div>

                  <span className="simulado-upload__limit">
                    Até 10 arquivos
                  </span>
                </div>

                <div
                  className={`simulado-dropzone ${
                    isDragging ? "simulado-dropzone--active" : ""
                  }`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={(event) => {
                    event.preventDefault();
                    setIsDragging(false);
                  }}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    multiple
                    onChange={handleFileInput}
                    aria-label="Selecionar documentos PDF"
                  />

                  <span className="simulado-dropzone__icon">
                    PDF
                  </span>

                  <strong>
                    Arraste seus documentos para esta área
                  </strong>

                  <p>
                    ou selecione os arquivos diretamente no computador.
                  </p>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Selecionar arquivos
                  </button>

                  <small>
                    Formato PDF · Máximo de 30 MB por arquivo
                  </small>
                </div>

                {fileError && (
                  <p
                    className="simulado-upload__error"
                    role="alert"
                  >
                    {fileError}
                  </p>
                )}

                {files.length > 0 && (
                  <div className="simulado-files">
                    <div className="simulado-files__heading">
                      <strong>
                        Documentos adicionados ({files.length})
                      </strong>

                      <span>
                        {formatFileSize(totalFileSize)}
                      </span>
                    </div>

                    {files.map((file) => (
                      <article
                        key={getFileId(file)}
                        className="simulado-file"
                      >
                        <span className="simulado-file__icon">
                          {getFileExtension(file.name)}
                        </span>

                        <div className="simulado-file__information">
                          <strong>{file.name}</strong>

                          <small>
                            {formatFileSize(file.size)}
                          </small>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFile(getFileId(file))}
                          aria-label={`Remover ${file.name}`}
                        >
                          ×
                        </button>
                      </article>
                    ))}
                  </div>
                )}

                <div className="simulado-upload__notice">
                  <strong>Processamento dos documentos</strong>

                  <p>
                    Os arquivos poderão passar por extração de texto,
                    identificação de conteúdo educacional e estruturação
                    de informações antes de serem utilizados na geração
                    das questões.
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="simulado-section">
            <div className="simulado-section__heading">
              <div className="simulado-section__number">
                03
              </div>

              <div>
                <h2>Composição da avaliação</h2>

                <p>
                  Configure a distribuição dos componentes e dos tipos
                  de questão.
                </p>
              </div>
            </div>

            <div className="simulado-composition">
              <div className="simulado-composition__heading">
                <div>
                  <strong>Distribuição de questões</strong>

                  <p>
                    Organize a composição da prova.
                  </p>
                </div>

                <div className="simulado-total">
                  <span>Total planejado</span>

                  <strong>
                    {totalConfiguredQuestions} / {config.questionCount}
                  </strong>
                </div>
              </div>

              <div className="simulado-fields simulado-fields--two">
                <div className="simulado-field">
                  <label htmlFor="general-questions">
                    Formação geral
                  </label>

                  <input
                    id="general-questions"
                    type="number"
                    min="0"
                    max="100"
                    value={config.generalQuestions}
                    onChange={(event) =>
                      updateConfig(
                        "generalQuestions",
                        Number(event.target.value)
                      )
                    }
                  />
                </div>

                <div className="simulado-field">
                  <label htmlFor="specific-questions">
                    Componente específico
                  </label>

                  <input
                    id="specific-questions"
                    type="number"
                    min="0"
                    max="100"
                    value={config.specificQuestions}
                    onChange={(event) =>
                      updateConfig(
                        "specificQuestions",
                        Number(event.target.value)
                      )
                    }
                  />
                </div>
              </div>

              <div className="simulado-distribution">
                <div
                  className="simulado-distribution__general"
                  style={{
                    width: `${
                      config.questionCount > 0
                        ? (config.generalQuestions /
                            config.questionCount) *
                          100
                        : 0
                    }%`,
                  }}
                />

                <div
                  className="simulado-distribution__specific"
                  style={{
                    width: `${
                      config.questionCount > 0
                        ? (config.specificQuestions /
                            config.questionCount) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="simulado-distribution__legend">
                <span>
                  <i className="simulado-legend-general" />
                  Formação geral
                </span>

                <span>
                  <i className="simulado-legend-specific" />
                  Componente específico
                </span>
              </div>

              <div className="simulado-composition__divider" />

              <div className="simulado-composition__heading">
                <div>
                  <strong>Formato das questões</strong>

                  <p>
                    Defina os tipos de questão da avaliação.
                  </p>
                </div>

                <div className="simulado-total">
                  <span>Total planejado</span>

                  <strong>
                    {totalQuestionTypes} / {config.questionCount}
                  </strong>
                </div>
              </div>

              <div className="simulado-fields simulado-fields--two">
                <div className="simulado-field">
                  <label htmlFor="objective-questions">
                    Questões objetivas
                  </label>

                  <input
                    id="objective-questions"
                    type="number"
                    min="0"
                    max="100"
                    value={config.objectiveQuestions}
                    onChange={(event) =>
                      updateConfig(
                        "objectiveQuestions",
                        Number(event.target.value)
                      )
                    }
                  />
                </div>

                <div className="simulado-field">
                  <label htmlFor="discursive-questions">
                    Questões discursivas
                  </label>

                  <input
                    id="discursive-questions"
                    type="number"
                    min="0"
                    max="100"
                    value={config.discursiveQuestions}
                    onChange={(event) =>
                      updateConfig(
                        "discursiveQuestions",
                        Number(event.target.value)
                      )
                    }
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="simulado-section">
            <div className="simulado-section__heading">
              <div className="simulado-section__number">
                04
              </div>

              <div>
                <h2>Parâmetros de geração</h2>

                <p>
                  Ajuste as características e o nível de dificuldade.
                </p>
              </div>
            </div>

            <div className="simulado-fields">
              <div className="simulado-field">
                <label htmlFor="question-count">
                  Quantidade total de questões
                </label>

                <input
                  id="question-count"
                  type="number"
                  min="1"
                  max="100"
                  value={config.questionCount}
                  onChange={(event) =>
                    updateConfig(
                      "questionCount",
                      Number(event.target.value)
                    )
                  }
                />
              </div>

              <div className="simulado-field">
                <label htmlFor="simulation-duration">
                  Duração (minutos)
                </label>

                <input
                  id="simulation-duration"
                  type="number"
                  min="1"
                  max="600"
                  value={config.duration}
                  onChange={(event) =>
                    updateConfig(
                      "duration",
                      Number(event.target.value)
                    )
                  }
                />
              </div>

              <div className="simulado-field">
                <label htmlFor="simulation-difficulty">
                  Nível de dificuldade
                </label>

                <select
                  id="simulation-difficulty"
                  value={config.difficulty}
                  onChange={(event) =>
                    updateConfig("difficulty", event.target.value)
                  }
                >
                  <option value="FACIL">Fácil</option>
                  <option value="MEDIO">Médio</option>
                  <option value="DIFICIL">Difícil</option>
                  <option value="MISTA">Misto</option>
                </select>
              </div>
            </div>

            <div className="simulado-preferences">
              <label className="simulado-preference">
                <input
                  type="checkbox"
                  checked={config.randomizeQuestions}
                  onChange={(event) =>
                    updateConfig(
                      "randomizeQuestions",
                      event.target.checked
                    )
                  }
                />

                <span>
                  <strong>Embaralhar questões</strong>

                  <small>
                    Alterar a ordem das questões na avaliação.
                  </small>
                </span>
              </label>

              <label className="simulado-preference">
                <input
                  type="checkbox"
                  checked={config.randomizeAlternatives}
                  onChange={(event) =>
                    updateConfig(
                      "randomizeAlternatives",
                      event.target.checked
                    )
                  }
                />

                <span>
                  <strong>Embaralhar alternativas</strong>

                  <small>
                    Alterar a ordem das alternativas das questões objetivas.
                  </small>
                </span>
              </label>

              <label className="simulado-preference">
                <input
                  type="checkbox"
                  checked={config.includeCommentary}
                  onChange={(event) =>
                    updateConfig(
                      "includeCommentary",
                      event.target.checked
                    )
                  }
                />

                <span>
                  <strong>Incluir comentários e justificativas</strong>

                  <small>
                    Preparar explicações para apoiar a revisão das respostas.
                  </small>
                </span>
              </label>
            </div>
          </section>

          <section className="simulado-summary">
            <div>
              <span className="simulado-summary__eyebrow">
                RESUMO DA CONFIGURAÇÃO
              </span>

              <h2>
                {config.title.trim() || "Novo simulado"}
              </h2>

              <p>
                {config.area || "Área de conhecimento não definida"}
                {config.discipline
                  ? ` · ${config.discipline}`
                  : ""}
              </p>

              <div className="simulado-summary__details">
                <span>{config.questionCount} questões</span>
                <span>{config.duration} minutos</span>
                <span>{files.length} documentos</span>
              </div>
            </div>

            <div className="simulado-summary__icon">
              A
            </div>
          </section>

          {formError && (
            <div
              className="simulado-form-message"
              role="alert"
            >
              {formError}
            </div>
          )}

          <div className="simulado-form-actions">
            <button
              type="button"
              className="simulado-cancel-button"
              onClick={() => navigate("/professor")}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="simulado-generate-button"
            >
              <span aria-hidden="true">✦</span>
              Preparar geração do simulado
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>

        <footer className="simulado-footer">
          <strong>AcademicPass</strong>

          <span>
            Ambiente de elaboração de avaliações acadêmicas.
          </span>
        </footer>
      </div>
    </main>
  );
}
