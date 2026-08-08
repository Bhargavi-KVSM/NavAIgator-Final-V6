import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Navigator from "@/pages/Navigator";
import Assistant from "@/components/Assistant";
import { Toaster } from "sonner";

function App() {
  return (
    <div className="App min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/navigate" element={<Navigator />} />
        </Routes>
        <Assistant />
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
