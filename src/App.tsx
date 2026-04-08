/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HashRouter, Routes, Route } from "react-router-dom";
import Generate from "./pages/Generate";
import View from "./pages/View";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Generate />} />
        <Route path="/view" element={<View />} />
      </Routes>
    </HashRouter>
  );
}
