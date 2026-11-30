import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useSearchStore from "../stores/searchStore";
import useSelectionStore from "../stores/selectionStore";
import useAuthStore from "../stores/authStore";
import "../styles/SearchView.css";

function SearchView() {
  const navigate = useNavigate();

  const filters = useSearchStore((state) => state.filters);
  const questions = useSearchStore((state) => state.questions);
  const totalResults = useSearchStore((state) => state.totalResults);
  const currentPage = useSearchStore((state) => state.currentPage);
  const pageSize = useSearchStore((state) => state.pageSize);
  const isLoading = useSearchStore((state) => state.isLoading);
  const error = useSearchStore((state) => state.error);

  const setFilter = useSearchStore((state) => state.setFilter);
  const searchQuestions = useSearchStore((state) => state.searchQuestions);
  const resetSearch = useSearchStore((state) => state.resetSearch);
  const nextPage = useSearchStore((state) => state.nextPage);
  const previousPage = useSearchStore((state) => state.previousPage);
  const clearSearchError = useSearchStore((state) => state.clearError);

  const addQuestion = useSelectionStore((state) => state.addQuestion);
  const isQuestionSelected = useSelectionStore(
    (state) => state.isQuestionSelected
  );

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [selectionError, setSelectionError] = useState(null);

  const totalPages = Math.ceil(totalResults / pageSize);

  useEffect(() => {
    searchQuestions().catch(() => {});
  }, []);

  function handleFilterChange(event) {
    const { name, value } = event.target;

    setFilter(
      name,
      name === "year" ? (value ? Number(value) : null) : value || null
    );
  }

  async function handleSearch(event) {
    event.preventDefault();
    setSelectionError(null);
    await searchQuestions();
  }

  function handleReset() {
    resetSearch();
    clearSearchError();
    setSelectionError(null);
  }

  async function handleAddQuestion(questionId) {
    setSelectedQuestionId(questionId);
    setSelectionError(null);

    try {
      await addQuestion(questionId);
    } catch (error) {
      setSelectionError(error.message || "Não foi possível adicionar a questão.");
    } finally {
      setSelectedQuestionId(null);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  function getQuestionId(question) {
    return (
      question.questionId ||
      question.question_id ||
      question.id
    );
  }

  function getQuestionYear(question) {
    return (
      question.metadata?.year ||
      question.year ||
      "Ano não informado"
    );
  }

  function getQuestionNumber(question) {
    return (
      question.number ||
      question.question_number ||
      null
    );
  }

  function getQuestionStatement(question) {
    return (
      question.statement ||
      question.question_text ||
      question.statement_text ||
      "Enunciado indisponível."
    );
  }

  function getQuestionArea(question) {
    return question.metadata?.area || question.area;
  }

  function getQuestionDiscipline(question) {
    return question.metadata?.discipline || question.discipline;
  }

  const displayName =
    user?.name ||
    user?.username ||
    "Usuário";

  return (
    <main className="search-page">
      <header className="search-header">
        <div className="search-header-content">
          <div className="brand" aria-label="AcademicPass">
            <span className="brand-symbol">A</span>

            <span className="brand-information">
              <strong>AcademicPass</strong>
            </span>
          </div>

          <div className="header-session">
            <div className="session-user">
              <span className="user-avatar">
                {displayName.charAt(0).toUpperCase()}
              </span>

              <div className="session-user-information">
                <strong>{displayName}</strong>
                <span>Área do estudante</span>
              </div>
            </div>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="search-container">
        <section className="search-introduction">

          <h1>
            Encontre conhecimento.
            <br />
            <span>Para o seu futuro.</span>
          </h1>

          <p>
            Explore questões de avaliações anteriores do ENADE.
            Utilize os filtros para encontrar conteúdos por ano,
            área de conhecimento, disciplina e instituição.
          </p>
        </section>

        <section className="search-panel">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">PESQUISA</span>
              <h2>Buscar questões</h2>
              <p>
                Informe um termo ou refine sua pesquisa utilizando os filtros.
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch}>
            <div className="main-search-field">
              <label htmlFor="query">
                Termo de pesquisa
              </label>

              <div className="search-input-wrapper">
                <span className="search-input-icon" aria-hidden="true">
                  ⌕
                </span>

                <input
                  id="query"
                  name="query"
                  type="search"
                  placeholder="Ex.: inteligência artificial, banco de dados, gestão..."
                  value={filters.query || ""}
                  onChange={handleFilterChange}
                />
              </div>
            </div>

            <div className="filter-heading">
              <div>
                <h3>Filtros de pesquisa</h3>
                <p>Refine os resultados conforme suas necessidades.</p>
              </div>
            </div>

            <div className="search-filters">
              <div className="form-group">
                <label htmlFor="year">Ano da avaliação</label>

                <input
                  id="year"
                  name="year"
                  type="number"
                  min="2004"
                  max={new Date().getFullYear()}
                  placeholder="Ex.: 2023"
                  value={filters.year ?? ""}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="area">Área de conhecimento</label>

                <input
                  id="area"
                  name="area"
                  type="text"
                  placeholder="Ex.: Computação"
                  value={filters.area || ""}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="discipline">Disciplina</label>

                <input
                  id="discipline"
                  name="discipline"
                  type="text"
                  placeholder="Ex.: Engenharia de Software"
                  value={filters.discipline || ""}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="exam">Tipo de prova</label>

                <input
                  id="exam"
                  name="exam"
                  type="text"
                  placeholder="Ex.: Formação Geral"
                  value={filters.exam || ""}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="institution">Instituição</label>

                <input
                  id="institution"
                  name="institution"
                  type="text"
                  placeholder="Nome da instituição"
                  value={filters.institution || ""}
                  onChange={handleFilterChange}
                />
              </div>
            </div>

            <div className="search-actions">
              <button
                type="submit"
                className="primary-search-button"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="button-spinner" />
                    Pesquisando...
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">⌕</span>
                    Pesquisar questões
                  </>
                )}
              </button>

              <button
                type="button"
                className="reset-search-button"
                onClick={handleReset}
                disabled={isLoading}
              >
                Limpar filtros
              </button>
            </div>
          </form>
        </section>

        <section className="results-section">
          <div className="results-top">
            <div>
              <span className="section-eyebrow">BASE ACADÊMICA</span>
              <h2>Resultados da pesquisa</h2>
              <p>
                Questões encontradas de acordo com os critérios informados.
              </p>
            </div>

            <div className="results-counter">
              <strong>{totalResults}</strong>
              <span>
                {totalResults === 1 ? "questão encontrada" : "questões encontradas"}
              </span>
            </div>
          </div>

          {error && (
            <div className="search-feedback error-feedback" role="alert">
              <strong>Não foi possível realizar a pesquisa.</strong>
              <span>{error}</span>
            </div>
          )}

          {selectionError && (
            <div className="search-feedback error-feedback" role="alert">
              <strong>Falha ao adicionar questão.</strong>
              <span>{selectionError}</span>
            </div>
          )}

          {isLoading ? (
            <div className="results-state">
              <span className="loading-spinner" />
              <strong>Buscando questões...</strong>
              <p>Estamos consultando a base acadêmica.</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="results-state empty-state">
              <span className="empty-state-icon" aria-hidden="true">⌕</span>
              <strong>Nenhuma questão encontrada</strong>
              <p>
                Não encontramos questões para os critérios informados.
                Experimente modificar os filtros ou utilizar outros termos.
              </p>

              <button
                type="button"
                className="reset-search-button"
                onClick={handleReset}
              >
                Limpar pesquisa
              </button>
            </div>
          ) : (
            <>
              <div className="question-list">
                {questions.map((question) => {
                  const questionId = getQuestionId(question);

                  const alreadySelected =
                    isQuestionSelected(questionId);

                  const questionNumber =
                    getQuestionNumber(question);

                  const area = getQuestionArea(question);
                  const discipline = getQuestionDiscipline(question);

                  return (
                    <article
                      className="question-card"
                      key={questionId}
                    >
                      <div className="question-card-top">
                        <div className="question-identification">
                          <span className="question-type-label">
                            QUESTÃO ENADE
                          </span>

                          <h3>
                            {questionNumber
                              ? `Questão ${questionNumber}`
                              : "Questão"}
                          </h3>
                        </div>

                        <span className="question-year">
                          {getQuestionYear(question)}
                        </span>
                      </div>

                      <div className="question-card-content">
                        <p className="question-statement">
                          {getQuestionStatement(question)}
                        </p>
                      </div>

                      {(area || discipline) && (
                        <div className="question-metadata">
                          {area && (
                            <span className="metadata-item">
                              <strong>Área</strong>
                              {area}
                            </span>
                          )}

                          {discipline && (
                            <span className="metadata-item">
                              <strong>Disciplina</strong>
                              {discipline}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="question-card-footer">
                        <button
                          type="button"
                          className="view-question-button"
                          onClick={() =>
                            navigate(
                              `/questions/${encodeURIComponent(questionId)}`
                            )
                          }
                        >
                          Visualizar questão
                          <span aria-hidden="true">→</span>
                        </button>

                        <button
                          type="button"
                          className={`add-question-button ${
                            alreadySelected ? "is-selected" : ""
                          }`}
                          onClick={() => handleAddQuestion(questionId)}
                          disabled={
                            alreadySelected ||
                            selectedQuestionId === questionId
                          }
                        >
                          {alreadySelected
                            ? "Adicionada à seleção"
                            : selectedQuestionId === questionId
                              ? "Adicionando..."
                              : "Adicionar à seleção"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <nav
                  className="pagination"
                  aria-label="Paginação dos resultados"
                >
                  <button
                    type="button"
                    onClick={() => previousPage()}
                    disabled={currentPage === 0 || isLoading}
                  >
                    ← Anterior
                  </button>

                  <span>
                    Página <strong>{currentPage + 1}</strong> de{" "}
                    <strong>{totalPages}</strong>
                  </span>

                  <button
                    type="button"
                    onClick={() => nextPage()}
                    disabled={
                      currentPage + 1 >= totalPages || isLoading
                    }
                  >
                    Próxima →
                  </button>
                </nav>
              )}
            </>
          )}
        </section>

        <footer className="search-footer">
          <span>AcademicPass</span>
          <span>Plataforma de pesquisa de questões do ENADE</span>
        </footer>
      </div>
    </main>
  );
}

export default SearchView;