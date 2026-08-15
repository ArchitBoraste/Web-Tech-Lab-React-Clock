import { SettingsProvider } from "./context/SettingsProvider.jsx";
import { Dashboard } from "./components/Dashboard.jsx";

export default function App() {
  return (
    <SettingsProvider>
      <Dashboard />
    </SettingsProvider>
  );
}
