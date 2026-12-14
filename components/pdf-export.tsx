"use client";

import { jsPDF } from "jspdf";

type Entry = {
  date: string;
  question: string;
  response: string;
  observations: string;
  applications: string;
  actions: string;
  tags: string[];
  guided: Record<string, string>;
};

export function PdfExport({ name, entries }: { name: string; entries: Entry[] }) {
  function download() {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const width = doc.internal.pageSize.getWidth();
    let y = 64;
    const write = (text: string, size = 12, color: [number, number, number] = [34, 28, 24]) => {
      doc.setFont("times", "normal");
      doc.setFontSize(size);
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, width - 96);
      for (const line of lines) {
        if (y > 780) {
          doc.addPage();
          y = 64;
        }
        doc.text(line, 48, y);
        y += size + 6;
      }
    };
    write("Mind Capital", 22, [62, 21, 32]);
    write(`Journal export for ${name}`, 12, [109, 95, 85]);
    y += 8;
    for (const entry of entries) {
      write(entry.date || "Undated", 16, [138, 98, 51]);
      if (entry.question) write(`Question: ${entry.question}`);
      if (entry.response) write(entry.response);
      if (entry.observations) write(`Observations: ${entry.observations}`);
      if (entry.applications) write(`Applications: ${entry.applications}`);
      if (entry.actions) write(`Actions: ${entry.actions}`);
      if (entry.tags.length) write(`Tags: ${entry.tags.join(", ")}`);
      for (const [key, value] of Object.entries(entry.guided)) {
        if (value) write(`${key}: ${value}`);
      }
      y += 12;
    }
    doc.save("mind-capital-journal.pdf");
  }
  return (
    <div className="stack" style={{ marginTop: "1rem" }}>
      {entries.map((entry) => (
        <article key={`${entry.date}-${entry.response.slice(0, 12)}`} className="panel">
          <p className="kicker">{entry.date}</p>
          {entry.question ? <p className="question">{entry.question}</p> : null}
          <p>{entry.response}</p>
          {entry.observations ? <p>{entry.observations}</p> : null}
          {entry.actions ? <p className="small muted">{entry.actions}</p> : null}
        </article>
      ))}
      <button className="btn-primary" type="button" onClick={download}>Download PDF</button>
    </div>
  );
}
