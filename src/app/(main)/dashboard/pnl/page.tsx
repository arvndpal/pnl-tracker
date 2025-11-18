"use client";
import { useState } from "react";

import ExcelToPnLParser from "./ExcelToPnLParser";
import PnLCalendarHeatmap from "./pnl";
// import { fullYearData, holidays2025 } from "./sampleFullYearData";

export default function Page() {
  const [parsedData, setParsedData] = useState([]);
  const [charges, setCharges] = useState({});

  return (
    <div className="p-6">
      <ExcelToPnLParser setParsedData={setParsedData} setCharges={setCharges} />
      <h2 className="mb-4 text-xl font-bold">Full-Year PnL Calendar Heatmap Preview</h2>
      <PnLCalendarHeatmap data={parsedData} year={2025} currency="INR" charges={charges} />
    </div>
  );
}
