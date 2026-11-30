import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../stores/authStore";
import "../styles/LoginView.css";

function LoginView() {
  const navigate = useNavigate();

  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setCredentials((current) => ({
      ...current,
      [name]: value,
    }));

    if (error) {
      clearError();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await login(credentials);

      const authenticatedProfile = useAuthStore.getState().profile;

      if (authenticatedProfile === "PROFESSOR") {
        navigate("/professor/dashboard", { replace: true });
        return;
      }

      if (authenticatedProfile === "STUDENT") {
        navigate("/search", { replace: true });
        return;
      }

      throw new Error("Perfil de usuário não reconhecido.");
    } catch {
      // O erro é apresentado pelo estado compartilhado do authStore.
    }
  }

  return (
    <main className="login-page">
      <section className="login-container">
        <header className="login-header">
          <div className="login-brand">
            <span className="login-brand-icon" aria-hidden="true">
              A
            </span>
            <h1>CademicPass</h1>
          </div>

          <p className="login-subtitle">
            Sua plataforma de preparação e pesquisa acadêmica.
          </p>
        </header>

        <div className="login-content">
          <div className="login-welcome">
            <h2>Bem-vindo</h2>
            <p>Entre com suas credenciais para acessar a plataforma.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Usuário</label>

              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="Informe seu usuário"
                value={credentials.username}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Senha</label>

              <div className="password-field">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Informe sua senha"
                  value={credentials.password}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={
                    showPassword ? "Ocultar senha" : "Mostrar senha"
                  }
                  disabled={isLoading}
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={
                isLoading ||
                !credentials.username.trim() ||
                !credentials.password
              }
            >
              {isLoading ? "Autenticando..." : "Entrar"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default LoginView;