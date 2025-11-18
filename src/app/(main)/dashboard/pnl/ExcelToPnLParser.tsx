"use client";
import { useRef, useState } from "react";

import * as XLSX from "xlsx";

export default function ExcelToPnLParser({ setParsedData, setCharges }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);

  const clearFile = () => {
    setFile(null);
    if (inputRef.current) {
      inputRef.current.value = null;
    }
    setParsedData([]);
  };

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
    const file = e.target.files[0];
    if (!file) return;

    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);

    // Read first sheet
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const allRows = XLSX.utils.sheet_to_json(sheet);
    const rows = allRows.slice(21);
    console.log("All Rows:", allRows);
    const charges = {
      "Exchange Transaction Charges": allRows[8]["Quantity"],
      "SEBI Turnover Charges": allRows[9]["Quantity"],
      STT: allRows[10]["Quantity"],
      "Stamp Duty": allRows[11]["Quantity"],
      "IPFT Charges": allRows[12]["Quantity"],
      Brokerage: allRows[13]["Quantity"],
      "Total GST": allRows[14]["Quantity"],
      Total: allRows[15]["Quantity"],
    };
    console.log("Charges: ", charges);

    const map = {};
    rows.forEach((row) => {
      const isoDate = formatDate(row.__EMPTY);
      if (!map[isoDate]) map[isoDate] = [];

      map[isoDate].push({
        pnl: Number(row.__EMPTY_6 || 0),
        symbol: row.Name,
        time: row.__EMPTY,
        quantity: row["Quantity"],
        buyValue: row.__EMPTY_2,
        buyPrice: row.__EMPTY_1,
        sellValue: row.__EMPTY_5,
        sellPrice: row.__EMPTY_4,
      });
    });
    // Convert grouped map → array format required
    const finalData = Object.entries(map).map(([date, trades]) => ({
      date,
      trades,
    }));
    console.log("Parsed Data: ", finalData);
    setParsedData(finalData);
    setCharges(charges);

    console.log("FINAL JSON: ", finalData);
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
      <h2 className="text-xl font-semibold text-gray-800">Upload Excel File</h2>

      <label className="flex h-8 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 transition hover:border-blue-500">
        <input ref={inputRef} type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
        {file ? (
          <span title={file.name} className="w-full truncate overflow-hidden px-4 text-sm text-ellipsis text-gray-700">
            {file.name}
          </span>
        ) : (
          <span className="text-sm text-gray-500">Click to select an Excel file</span>
        )}
      </label>

      {file && (
        <div className="flex items-center justify-between rounded-xl bg-gray-100 p-3">
          <span className="max-w-[200px] truncate text-sm text-gray-700">{file.name}</span>
          <button
            onClick={clearFile}
            className="rounded-xl bg-red-500 px-3 py-1 text-sm text-white transition hover:bg-red-600"
          >
            Remove
          </button>
        </div>
      )}
    </div>
    // <div>
    //   <input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} />

    //   {/* <pre className="mt-4 max-h-96 overflow-auto bg-gray-900 p-4 text-xs text-green-400">
    //     {JSON.stringify(parsedData, null, 2)}
    //   </pre> */}
    // </div>
  );
}

/* -----------------------------
   HELPERS
-------------------------------- */
function formatLocalISO(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
// Convert Excel date or string into YYYY-MM-DD
function formatDate(dateValue) {
  if (!dateValue) return "";

  //   if (typeof dateValue === "number") {
  //     // Excel serial date → JS date
  //     const excelEpoch = new Date(dateValue);
  //     return excelEpoch.toISOString().slice(0, 10);
  //   }

  const d = formatLocalISO(new Date(dateValue));
  //   console.log("dateValue:", dateValue, "->", d);
  return d;
  //   return d.toISOString().slice(0, 10);
}

// Normalize time (Excel may give hh:mm:ss, number, or missing)
function formatTime(value) {
  if (!value) return "";

  // Excel often stores time as a fraction of a day (0.5 = 12:00)
  if (typeof value === "number") {
    const seconds = Math.round(24 * 60 * 60 * value);
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    return `${h}:${m}`;
  }

  if (typeof value === "string") {
    return value.substring(0, 5); // keep HH:MM
  }

  return "";
}

// Basic inference if type not explicitly provided
function detectType(row) {
  const raw = (row.Type || row.type || "").toString().toLowerCase();

  if (raw.includes("intra")) return "intraday";
  if (raw.includes("posi")) return "positional";

  // Fallback: if trade closes on same day → intraday
  if (row.EntryDate && row.ExitDate) {
    if (formatDate(row.EntryDate) === formatDate(row.ExitDate)) {
      return "intraday";
    }
  }

  return "positional";
}
