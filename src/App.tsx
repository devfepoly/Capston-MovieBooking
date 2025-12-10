import "./App.css";
import { Suspense } from "react";
import { BrowserRouter, Routes } from "react-router-dom";
import routes from "@routes";
import Loader from "@components/Loading";

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loader />}>
        <Routes>{routes}</Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
