
  import { createRoot } from "react-dom/client";
  import { ReactKeycloakProvider } from "@react-keycloak/web";
  import App from "./app/App.tsx";
  import keycloak from "./keycloak";
  import "./styles/index.css";

  createRoot(document.getElementById("root")!).render(
    <ReactKeycloakProvider
      authClient={keycloak}
      initOptions={{ onLoad: "check-sso", pkceMethod: "S256", responseMode: "query" }}
    >
      <App />
    </ReactKeycloakProvider>,
  );
  