import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout";
import Home from "./pages/Home";
import CapTable from "./pages/CapTable";
import RegistryChecklist from "./pages/RegistryChecklist";

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/captable" element={<CapTable />} />
          <Route path="/registry" element={<RegistryChecklist />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
