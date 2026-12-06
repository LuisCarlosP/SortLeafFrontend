import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ReactElement } from "react";
import type { Language } from "../../translations";

interface AssistantReplyProps {
  text: string;
  language: Language;
}

// Some saved replies put a whole pipe table on one line. Only restore row
// breaks when the separator and every row agree on the number of columns.
function restoreTableRows(text: string): string {
  let fence = "";
  return text.split("\n").map((line) => {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1].startsWith(fence) && !marker[2].trim()) fence = "";
      return line;
    }
    if (fence || !/^ {0,3}\|/.test(line) || !line.includes("---")) return line;
    const rows = line.trim().split(/(?<=\|)[ \t]+(?=\|)/);
    if (rows.length < 3 || !/^\|(?:[ \t]*:?-{3,}:?[ \t]*\|)+$/.test(rows[1])) return line;
    const columns = rows[1].split("|").length - 2;
    const complete = rows.every(row =>
      row.endsWith("|") && row.replace(/\\./g, "x").split("|").length === columns + 2,
    );
    return complete ? rows.join("\n") : line;
  }).join("\n");
}

export default function AssistantReply({ text, language }: AssistantReplyProps): ReactElement {
  return (
    <div className="sl-message__markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        disallowedElements={["img"]}
        components={{
          a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
          table: ({ children }) => (
            <div className="sl-message__table" role="region" tabIndex={0}
              aria-label={language === "es" ? "Tabla de la respuesta" : "Response table"}>
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {restoreTableRows(text)}
      </ReactMarkdown>
    </div>
  );
}
