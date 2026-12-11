import { LOGOS } from "./logos";
import "./hero.css";

const LINKS: { label: string; note: string; href: string; logo: keyof typeof LOGOS }[] = [
  {
    label: "GitHub repository",
    note: "Code, tokens and Storybook source",
    href: "https://github.com/titox/ds-pipeline-poc",
    logo: "github",
  },
  {
    label: "Figma design file",
    note: "The modified Simple Design System",
    href: "https://www.figma.com/design/huu1as0pMzvGdqqDpQ5JyE/Local-%E2%80%93-Simple-Design-System?node-id=128-10284",
    logo: "figma",
  },
  {
    label: "Supernova documentation",
    note: "Public documentation site",
    href: "https://legal-chocolate-cat.supernova-docs.io/latest",
    logo: "supernova",
  },
  {
    label: "Docusaurus documentation",
    note: "The same pages, built from the repository",
    href: "https://titox.github.io/ds-pipeline-poc/docs/",
    logo: "docusaurus",
  },
  {
    label: "Prototype studio",
    note: "Clickable prototypes built from PRDs with this design system",
    href: "https://titox.github.io/ds-pipeline-poc/prototypes/",
    logo: "prototype",
  },
  {
    label: "Ship-flow demo video",
    note: "The Tag component, from Figma to live docs, played end to end",
    href: "https://titox.github.io/ds-pipeline-poc/demo/ship-flow-v2/versions.html",
    logo: "video",
  },
  {
    label: "iOS components",
    note: "The button in SwiftUI from the same spec, with its DocC reference",
    href: "https://titox.github.io/spectacular-pro-account/ios/",
    logo: "ios",
  },
  {
    label: "Android components",
    note: "The button in Jetpack Compose from the same spec, with its Dokka reference",
    href: "https://titox.github.io/spectacular-pro-account/android/",
    logo: "android",
  },
];

export function Hero() {
  return (
    <header className="hero">
      <p className="hero-kicker">Start here</p>
      <h1 className="hero-title">Design system pipeline PoC</h1>
      <p className="hero-lead">
        A proof of concept that takes a component from Figma to checked, published code. It uses
        Figma, design tokens, RubyLint, Storybook and Code Connect, with Supernova and Docusaurus
        for the published documentation.
      </p>
      <ul className="hero-links">
        {LINKS.map((l) => {
          const logo = LOGOS[l.logo];
          return (
            <li key={l.label}>
              <a className="hero-link" href={l.href} target="_blank" rel="noreferrer">
                <svg className="hero-link-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={logo.path} fill="currentColor" />
                </svg>
                <span>
                  <span className="hero-link-label">{l.label}</span>
                  <span className="hero-link-note">{l.note}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </header>
  );
}
