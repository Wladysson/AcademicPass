import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../stores/authStore";
import useSearchStore from "../stores/searchStore";
import useSelectionStore from "../stores/selectionStore";
import "../styles/ProfessorDashboardView.css";

function getQuestionData(selection) {
  return selection?.question ?? selection ?? {};
}

function getQuestionId(selection, question) {
  return (
    selection?.questionId ??
    selection?.question_id ??
    question?.questionId ??
    question?.question_id ??
    question?.id ??
    null
  );
}

function getQuestionStatement(question) {
  return (
    question?.statement ??
    question?.question_text ??
    question?.statement_text ??
    question?.enunciado ??
    question?.text ??
    "Enunciado não disponível."
  );
}

function getQuestionNumber(question) {
  return (
    question?.number ??
    question?.question_number ??
    question?.metadata?.number ??
    "Não informado"
  );
}

function getQuestionYear(question) {
  return (
    question?.metadata?.year ??
    question?.year ??
    "Ano não informado"
  );
}

function getQuestionDiscipline(question) {
  return (
    question?.metadata?.discipline ??
    question?.discipline ??
    question?.metadata?.area ??
    question?.area ??
    "Disciplina não informada"
  );
}

function getInitials(name) {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export default function ProfessorDashboardView() {
  const navigate = useNavigate();

  const { user, profile, logout } = useAuthStore();

  const {
    totalResults,
    questions,
    isLoading: isSearchLoading,
    searchQuestions,
  } = useSearchStore();

  const {
    selections,
    totalSelected,
    isLoading: isSelectionLoading,
    fetchSelections,
  } = useSelectionStore();

  useEffect(() => {
    searchQuestions().catch(() => {});
    fetchSelections().catch(() => {});
  }, [searchQuestions, fetchSelections]);

  const professorName = useMemo(() => {
    return (
      user?.name ??
      user?.nome ??
      user?.username ??
      "Professor"
    );
  }, [user]);

  const selectedCount = totalSelected ?? selections.length;
  const availableCount = totalResults ?? questions.length;

  const recentSelections = useMemo(() => {
    return selections.slice(0, 5);
  }, [selections]);

  const firstName = professorName.trim().split(/\s+/)[0];

  const initials = getInitials(professorName);

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // A navegação de saída permanece disponível mesmo se a API falhar.
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <main className="professor-dashboard">
      <header className="professor-header">
        <div className="professor-header__container">
          <div className="professor-brand" aria-label="AcademicPass">
            <span className="professor-brand__symbol">A</span>

            <span className="professor-brand__information">
              <strong>AcademicPass</strong>
            </span>
          </div>

          <div className="professor-header__actions">
            <div className="professor-user">
              <span className="professor-user__avatar">
                {initials}
              </span>

              <span className="professor-user__information">
                <strong>{professorName}</strong>
                <small>Área do professor</small>
              </span>
            </div>

            <span className="professor-header__divider" />

            <button
              type="button"
              className="professor-logout"
              onClick={handleLogout}
            >
              <span aria-hidden="true">↗</span>
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="professor-main">
        <section className="professor-welcome">
          <div className="professor-welcome__content">
            <div className="professor-welcome__eyebrow">
              <span className="professor-welcome__status" />
              AMBIENTE ACADÊMICO
            </div>

            <h1>
              Bom dia, {firstName}.
              <br />
              <span>Vamos preparar sua próxima atividade?</span>
            </h1>

            <p>
              Gerencie seu banco de questões, organize suas seleções
              e acompanhe seus recursos acadêmicos em um único lugar.
            </p>
          </div>

          <div className="professor-welcome__decoration" aria-hidden="true">
            <div className="professor-welcome__decoration-inner">
              <span className="professor-welcome__decoration-letter">
                A
              </span>
              <span className="professor-welcome__decoration-caption">
                ACADEMICPASS
              </span>
            </div>
          </div>
        </section>

        <section
          className="professor-metrics"
          aria-label="Visão geral da plataforma"
        >
          <article className="professor-metric">
            <div className="professor-metric__top">
              <span className="professor-metric__label">
                Questões disponíveis
              </span>

              <span className="professor-metric__icon professor-metric__icon--blue">
                Q
              </span>
            </div>

            <strong className="professor-metric__value">
              {isSearchLoading ? "..." : availableCount}
            </strong>

            <span className="professor-metric__description">
              Resultados da busca atual
            </span>
          </article>

          <article className="professor-metric">
            <div className="professor-metric__top">
              <span className="professor-metric__label">
                Minha seleção
              </span>

              <span className="professor-metric__icon professor-metric__icon--green">
                S
              </span>
            </div>

            <strong className="professor-metric__value">
              {isSelectionLoading ? "..." : selectedCount}
            </strong>

            <span className="professor-metric__description">
              Questões organizadas por você
            </span>
          </article>

          <article className="professor-metric">
            <div className="professor-metric__top">
              <span className="professor-metric__label">
                Perfil de acesso
              </span>

              <span className="professor-metric__icon professor-metric__icon--purple">
                P
              </span>
            </div>

            <strong className="professor-metric__value professor-metric__value--text">
              Professor
            </strong>

            <span className="professor-metric__description">
              Acesso ao ambiente acadêmico
            </span>
          </article>
        </section>

        <section className="professor-workspace">
          <div className="professor-section-heading">
            <div>
              <span className="professor-section-heading__eyebrow">
                RECURSOS
              </span>

              <h2>Área de trabalho</h2>

              <p>
                Acesse as ferramentas para organizar suas atividades.
              </p>
            </div>
          </div>

          <div className="professor-tools">
            <article className="professor-tool professor-tool--featured">
              <div className="professor-tool__top">
                <span className="professor-tool__icon">
                  Q
                </span>

                <span className="professor-tool__category">
                  PESQUISA
                </span>
              </div>

              <div className="professor-tool__content">
                <h3>Banco de questões</h3>

                <p>
                  Explore o acervo do ENADE com filtros por ano,
                  área, disciplina, prova e instituição.
                </p>
              </div>

              <button
                type="button"
                className="professor-tool__action"
                onClick={() => navigate("/search")}
              >
                Explorar questões
                <span aria-hidden="true">→</span>
              </button>
            </article>

            <article className="professor-tool">
              <div className="professor-tool__top">
                <span className="professor-tool__icon professor-tool__icon--green">
                  S
                </span>

                <span className="professor-tool__category">
                  ORGANIZAÇÃO
                </span>
              </div>

              <div className="professor-tool__content">
                <h3>Minha seleção</h3>

                <p>
                  Consulte e organize as questões escolhidas
                  para suas atividades acadêmicas.
                </p>
              </div>

              <button
                type="button"
                className="professor-tool__action"
                onClick={() => navigate("/selection")}
              >
                Gerenciar seleção
                <span aria-hidden="true">→</span>
              </button>
            </article>

            <article className="professor-tool">
              <div className="professor-tool__top">
                <span className="professor-tool__icon professor-tool__icon--purple">
                  M
                </span>

                <span className="professor-tool__category">
                  AVALIAÇÃO
                </span>
              </div>

              <div className="professor-tool__content">
                <h3>Simulados</h3>

                <p>
                  Acesse o espaço destinado à criação e ao
                  gerenciamento de simulados.
                </p>
              </div>

              <button
                type="button"
                className="professor-tool__action"
                onClick={() => navigate("/simulados")}
              >
                Acessar simulados
                <span aria-hidden="true">→</span>
              </button>
            </article>
          </div>
        </section>

        <section className="professor-recent">
          <div className="professor-recent__header">
            <div>
              <span className="professor-section-heading__eyebrow">
                ACOMPANHAMENTO
              </span>

              <h2>Questões selecionadas</h2>

              <p>
                Acompanhe os itens adicionados recentemente à sua seleção.
              </p>
            </div>

            <button
              type="button"
              className="professor-recent__all"
              onClick={() => navigate("/selection")}
            >
              Ver seleção completa
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {isSelectionLoading ? (
            <div className="professor-recent__state" role="status">
              <span className="professor-loading-spinner" />
              <p>Carregando suas questões...</p>
            </div>
          ) : recentSelections.length === 0 ? (
            <div className="professor-recent__empty">
              <span className="professor-recent__empty-icon">
                S
              </span>

              <h3>Sua seleção está vazia</h3>

              <p>
                Comece explorando o banco de questões e adicione
                os itens que deseja utilizar em suas atividades.
              </p>

              <button
                type="button"
                onClick={() => navigate("/search")}
              >
                Explorar banco de questões
                <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : (
            <div className="professor-recent__list">
              {recentSelections.map((selection, index) => {
                const question = getQuestionData(selection);
                const questionId = getQuestionId(selection, question);

                const questionNumber = getQuestionNumber(question);
                const statement = getQuestionStatement(question);
                const year = getQuestionYear(question);
                const discipline = getQuestionDiscipline(question);

                return (
                  <article
                    key={selection.id ?? questionId ?? index}
                    className="professor-recent-item"
                  >
                    <div className="professor-recent-item__number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="professor-recent-item__content">
                      <div className="professor-recent-item__metadata">
                        <span>QUESTÃO {questionNumber}</span>
                        <span>{year}</span>
                      </div>

                      <h3>{discipline}</h3>

                      <p>{statement}</p>
                    </div>

                    <button
                      type="button"
                      className="professor-recent-item__action"
                      disabled={questionId == null}
                      onClick={() =>
                        navigate(
                          `/questions/${encodeURIComponent(questionId)}`
                        )
                      }
                    >
                      Visualizar
                      <span aria-hidden="true">→</span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="professor-footer">
          <div className="professor-footer__brand">
            <strong>AcademicPass</strong>
            <span>Plataforma de inteligência acadêmica</span>
          </div>

          <span>
            Ambiente exclusivo para professores.
          </span>
        </footer>
      </div>
    </main>
  );
}
