import React from "react";
import Link from "@docusaurus/Link";
import board from "@site/src/data/board.json";
import { tone } from "./StatusChips";

const COLUMNS = ["Component", "React", "Review", "Code Connect", "Documentation", "Design audit"];

const Chip = ({ status }: { status: string }) => <span className={`sds-chip sds-chip--${tone(status)}`}>{status}</span>;

export default function StatusBoard(): JSX.Element {
  return (
    <table className="sds-board">
      <thead>
        <tr>
          {COLUMNS.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {board.map((r) => (
          <tr key={r.name}>
            <th scope="row">{r.slug ? <Link to={`/${r.slug}`}>{r.name}</Link> : r.name}</th>
            <td><Chip status={r.react} /></td>
            <td><Chip status={r.review} /></td>
            <td><Chip status={r.codeConnect} /></td>
            <td><Chip status={r.documentation} /></td>
            <td>{r.audit}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
