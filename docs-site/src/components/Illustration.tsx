import React from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";

export default function Illustration({ src, alt }: { src: string; alt: string }): JSX.Element {
  return (
    <figure className="sds-illustration">
      <img src={useBaseUrl(src)} alt={alt} loading="lazy" />
    </figure>
  );
}
