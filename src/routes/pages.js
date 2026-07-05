import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const baseStyles = `
  :root {
    color-scheme: light dark;
    --ink: #13211f;
    --muted: #52615e;
    --faint: #74807d;
    --line: #dce6e3;
    --paper: #f6f8f7;
    --panel: #ffffff;
    --panel-soft: #edf5f2;
    --accent: #087568;
    --accent-strong: #064f47;
    --accent-soft: #ccebe4;
    --shadow: rgba(30, 75, 68, 0.14);
  }

  * {
    box-sizing: border-box;
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    margin: 0;
    min-height: 100dvh;
    background:
      radial-gradient(circle at 78% 12%, rgba(8, 117, 104, 0.16), transparent 26rem),
      linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(237, 245, 242, 0.72)),
      var(--paper);
    color: var(--ink);
    font-family:
      Avenir, "Avenir Next", "Segoe UI", ui-sans-serif, system-ui,
      -apple-system, BlinkMacSystemFont, sans-serif;
    line-height: 1.55;
    text-rendering: optimizeLegibility;
  }

  body::before {
    position: fixed;
    inset: 0;
    z-index: 3;
    pointer-events: none;
    content: "";
    opacity: 0.28;
    background-image:
      linear-gradient(rgba(19, 33, 31, 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(19, 33, 31, 0.035) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: linear-gradient(to bottom, #000, transparent 78%);
  }

  a {
    color: var(--accent-strong);
    text-decoration-color: rgba(8, 117, 104, 0.34);
    text-underline-offset: 0.2em;
    transition:
      color 180ms ease,
      border-color 180ms ease,
      background 180ms ease,
      transform 180ms ease;
  }

  a:hover {
    color: var(--accent);
  }

  a:focus-visible {
    outline: 3px solid rgba(8, 117, 104, 0.32);
    outline-offset: 4px;
  }

  .skip-link {
    position: absolute;
    left: 16px;
    top: 12px;
    z-index: 4;
    transform: translateY(-160%);
    border-radius: 8px;
    background: var(--ink);
    color: var(--panel);
    padding: 9px 12px;
    text-decoration: none;
  }

  .skip-link:focus {
    transform: translateY(0);
  }

  .shell {
    width: min(1180px, calc(100% - 40px));
    margin: 0 auto;
  }

  .topbar {
    position: relative;
    z-index: 2;
    display: flex;
    min-height: 72px;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: 16px 0;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    color: var(--ink);
    font-weight: 800;
    letter-spacing: 0;
    text-decoration: none;
  }

  .brand img {
    width: 38px;
    height: 38px;
    display: block;
  }

  nav {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--muted);
    font-size: 0.95rem;
  }

  nav a {
    border-radius: 8px;
    padding: 8px 10px;
    text-decoration: none;
  }

  nav a:hover {
    background: rgba(8, 117, 104, 0.08);
  }

  .hero {
    position: relative;
    z-index: 1;
    display: grid;
    min-height: min(760px, calc(100dvh - 72px));
    grid-template-columns: minmax(0, 1.04fr) minmax(320px, 0.96fr);
    gap: clamp(30px, 5vw, 76px);
    align-items: center;
    padding: 28px 0 56px;
  }

  .kicker {
    margin: 0 0 16px;
    color: var(--accent-strong);
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  h1,
  h2,
  h3 {
    text-wrap: balance;
  }

  h1 {
    max-width: 740px;
    margin: 0;
    font-size: clamp(3.6rem, 8vw, 6.9rem);
    line-height: 0.92;
    letter-spacing: 0;
  }

  h2 {
    max-width: 760px;
    margin: 0 0 18px;
    font-size: clamp(2rem, 4vw, 4rem);
    line-height: 1;
    letter-spacing: 0;
  }

  h3 {
    margin: 0 0 10px;
    font-size: clamp(1.05rem, 1.5vw, 1.22rem);
    line-height: 1.18;
  }

  p {
    margin: 0;
  }

  .lede {
    max-width: 60ch;
    margin-top: 24px;
    color: var(--muted);
    font-size: clamp(1.08rem, 2vw, 1.26rem);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 30px;
  }

  .button {
    display: inline-flex;
    min-height: 46px;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    border: 1px solid rgba(8, 117, 104, 0.26);
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.78);
    color: var(--accent-strong);
    font-weight: 800;
    padding: 11px 16px;
    text-decoration: none;
    box-shadow: 0 10px 28px rgba(30, 75, 68, 0.08);
  }

  .button:hover {
    transform: translateY(-1px);
  }

  .button:active {
    transform: translateY(1px);
  }

  .button.primary {
    background: var(--accent);
    color: #fbfffd;
    border-color: var(--accent);
  }

  .hero-visual {
    position: relative;
    min-height: 520px;
    border-radius: 16px;
    overflow: hidden;
    background:
      linear-gradient(145deg, rgba(255, 255, 255, 0.92), rgba(204, 235, 228, 0.62)),
      var(--panel);
    box-shadow: 0 34px 90px var(--shadow);
  }

  .hero-visual::before {
    position: absolute;
    inset: 7%;
    content: "";
    border-radius: 16px;
    border: 1px solid rgba(8, 117, 104, 0.14);
  }

  .hero-logo {
    position: absolute;
    left: 50%;
    top: 42%;
    width: min(74%, 380px);
    transform: translate(-50%, -50%);
    filter: drop-shadow(0 24px 42px rgba(30, 75, 68, 0.18));
  }

  .brand-notes {
    position: absolute;
    left: 24px;
    right: 24px;
    bottom: 24px;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .brand-note {
    border: 1px solid rgba(8, 117, 104, 0.15);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.78);
    padding: 14px;
    backdrop-filter: blur(12px);
  }

  .brand-note strong {
    display: block;
    color: var(--ink);
    font-size: 0.94rem;
    line-height: 1.1;
  }

  .brand-note span {
    display: block;
    margin-top: 6px;
    color: var(--muted);
    font-size: 0.86rem;
    line-height: 1.35;
  }

  .partners {
    padding: 22px 0 58px;
  }

  .partner-strip {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 18px;
    align-items: center;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
    padding: 18px 0;
  }

  .partner-strip p {
    max-width: 48ch;
    color: var(--muted);
  }

  .partner-logo {
    display: grid;
    width: 76px;
    height: 76px;
    place-items: center;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.72);
  }

  .partner-logo img {
    width: 54px;
    height: 54px;
    object-fit: contain;
  }

  .section {
    padding: 72px 0;
  }

  .section.copy-block {
    padding-top: 38px;
  }

  .section-copy {
    max-width: 66ch;
    color: var(--muted);
    font-size: 1.06rem;
  }

  .capability-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(260px, 0.85fr);
    gap: 18px;
    margin-top: 34px;
  }

  .feature-large,
  .feature-small,
  .care-panel,
  .ops-panel {
    border: 1px solid var(--line);
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.72);
    box-shadow: 0 20px 54px rgba(30, 75, 68, 0.08);
  }

  .feature-large {
    display: grid;
    min-height: 360px;
    grid-template-columns: 0.86fr 1.14fr;
    overflow: hidden;
  }

  .feature-large .image-cell {
    display: grid;
    place-items: center;
    background:
      radial-gradient(circle at 36% 30%, rgba(8, 117, 104, 0.2), transparent 14rem),
      var(--panel-soft);
  }

  .feature-large img {
    width: min(70%, 280px);
    filter: drop-shadow(0 22px 34px rgba(30, 75, 68, 0.2));
  }

  .feature-large .text-cell,
  .feature-small,
  .care-panel,
  .ops-panel {
    padding: clamp(22px, 4vw, 36px);
  }

  .feature-small {
    display: grid;
    align-content: space-between;
    min-height: 360px;
    background:
      linear-gradient(160deg, rgba(204, 235, 228, 0.8), rgba(255, 255, 255, 0.76)),
      var(--panel);
  }

  .support-list {
    display: grid;
    gap: 12px;
    margin-top: 26px;
  }

  .support-list span {
    border-left: 3px solid var(--accent);
    color: var(--muted);
    padding-left: 12px;
  }

  .care-layout {
    display: grid;
    grid-template-columns: minmax(280px, 0.78fr) minmax(0, 1.22fr);
    gap: 18px;
    margin-top: 34px;
  }

  .care-panel {
    background: var(--accent);
    color: #f7fffc;
  }

  .care-panel p {
    color: rgba(247, 255, 252, 0.82);
  }

  .care-list {
    display: grid;
    gap: 14px;
  }

  .care-list article {
    border: 1px solid var(--line);
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.7);
    padding: 22px;
  }

  .care-list p,
  .feature-large p,
  .feature-small p,
  .ops-panel p,
  .policy-content p,
  .policy-content li {
    color: var(--muted);
  }

  .ops-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-top: 34px;
  }

  .ops-panel {
    min-height: 190px;
  }

  .ops-panel code {
    display: inline-block;
    margin-bottom: 18px;
    color: var(--accent-strong);
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    font-size: 0.9rem;
  }

  .policy-hero {
    max-width: 820px;
    padding: 52px 0 34px;
  }

  .policy-content {
    max-width: 840px;
    padding: 12px 0 72px;
  }

  .policy-section {
    padding: 28px 0;
    border-top: 1px solid rgba(19, 33, 31, 0.12);
  }

  .policy-section .kicker {
    text-transform: none;
    letter-spacing: 0;
  }

  ul {
    margin: 12px 0 0;
    padding-left: 22px;
  }

  footer {
    border-top: 1px solid var(--line);
    padding: 28px 0 34px;
    color: var(--muted);
    font-size: 0.92rem;
  }

  .footer-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --ink: #edf7f3;
      --muted: #b7c7c2;
      --faint: #91a39e;
      --line: #24413c;
      --paper: #0d1514;
      --panel: #13211f;
      --panel-soft: #172c28;
      --accent: #63d1bd;
      --accent-strong: #9ee7d9;
      --accent-soft: #143932;
      --shadow: rgba(0, 0, 0, 0.32);
    }

    body {
      background:
        radial-gradient(circle at 78% 12%, rgba(99, 209, 189, 0.14), transparent 26rem),
        linear-gradient(180deg, rgba(16, 28, 26, 0.96), rgba(13, 21, 20, 0.9)),
        var(--paper);
    }

    body::before {
      opacity: 0.18;
      background-image:
        linear-gradient(rgba(237, 247, 243, 0.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(237, 247, 243, 0.05) 1px, transparent 1px);
    }

    .button,
    .partner-logo,
    .feature-large,
    .feature-small,
    .care-list article,
    .ops-panel {
      background-color: rgba(19, 33, 31, 0.78);
    }

    .hero-visual {
      background:
        linear-gradient(145deg, rgba(27, 47, 43, 0.96), rgba(16, 33, 30, 0.9)),
        var(--panel);
      box-shadow: 0 34px 90px rgba(0, 0, 0, 0.32);
    }

    .hero-visual::before {
      border-color: rgba(99, 209, 189, 0.18);
    }

    .hero-logo {
      opacity: 0.96;
      filter:
        drop-shadow(0 24px 42px rgba(0, 0, 0, 0.28))
        brightness(1.24)
        saturate(1.08);
    }

    .brand-note {
      border-color: rgba(99, 209, 189, 0.18);
      background-color: rgba(8, 18, 17, 0.88);
    }

    .brand-note span {
      color: #c1d4ce;
    }

    .button.primary {
      background: #63d1bd;
      color: #07100f;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .feature-large,
    .feature-small,
    .care-panel,
    .care-list article,
    .ops-panel {
      animation: enter 560ms cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    .feature-small,
    .care-list article:nth-child(2),
    .ops-panel:nth-child(2) {
      animation-delay: 90ms;
    }

    .ops-panel:nth-child(3) {
      animation-delay: 140ms;
    }

    .ops-panel:nth-child(4) {
      animation-delay: 190ms;
    }

    @keyframes enter {
      from {
        opacity: 0;
        transform: translateY(18px);
      }

      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  }

  @media (max-width: 900px) {
    .hero,
    .capability-grid,
    .care-layout {
      grid-template-columns: 1fr;
    }

    .hero {
      min-height: auto;
      padding-top: 22px;
    }

    .hero-visual,
    .feature-small {
      min-height: 430px;
    }

    .feature-large {
      grid-template-columns: 1fr;
    }

    .feature-large .image-cell {
      min-height: 220px;
    }

    .ops-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .shell {
      width: min(100% - 28px, 1180px);
    }

    .topbar {
      align-items: flex-start;
      flex-direction: column;
      gap: 12px;
    }

    nav {
      width: 100%;
      justify-content: space-between;
    }

    nav a {
      padding-inline: 0;
    }

    h1 {
      font-size: clamp(3.2rem, 17vw, 5rem);
    }

    .brand-notes,
    .partner-strip,
    .ops-grid {
      grid-template-columns: 1fr;
    }

    .hero-visual {
      display: grid;
      min-height: auto;
      gap: 18px;
      padding: 26px 14px 14px;
    }

    .hero-logo {
      position: relative;
      left: auto;
      top: auto;
      z-index: 1;
      width: min(68%, 220px);
      margin: 0 auto;
      transform: none;
    }

    .brand-notes {
      position: static;
      z-index: 1;
    }

    .partner-strip {
      align-items: start;
    }

    .footer-row {
      align-items: flex-start;
      flex-direction: column;
    }
  }
`;

const pageStyles = `
  html {
    scroll-behavior: smooth;
  }

  body {
    margin: 0;
    min-height: 100dvh;
    background: var(--color-background-body);
    color: var(--color-text-primary);
    font-family: var(--font-family-body);
  }

  .skip-link {
    position: absolute;
    left: var(--spacing-4);
    top: var(--spacing-3);
    z-index: 4;
    transform: translateY(-160%);
    border-radius: var(--radius-element);
    background: var(--color-on-light);
    color: var(--color-on-dark);
    padding: var(--spacing-2) var(--spacing-3);
    text-decoration: none;
  }

  .skip-link:focus {
    transform: translateY(0);
  }

  .shell {
    width: min(1120px, calc(100% - var(--spacing-8)));
    margin-inline: auto;
  }

  .topbar {
    display: flex;
    min-height: 72px;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-6);
    padding-block: var(--spacing-4);
  }

  .brand,
  nav a,
  .button,
  footer a {
    color: var(--color-text-primary);
    text-decoration: none;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-3);
    font-weight: var(--font-weight-bold);
  }

  .brand img {
    width: var(--spacing-10);
    height: var(--spacing-10);
    display: block;
  }

  nav {
    display: flex;
    gap: var(--spacing-2);
  }

  nav a {
    border-radius: var(--radius-element);
    color: var(--color-text-secondary);
    padding: var(--spacing-2) var(--spacing-3);
  }

  nav a:hover {
    background: var(--color-overlay-hover);
    color: var(--color-text-primary);
  }

  a:focus-visible {
    outline: 2px solid var(--color-border-emphasized);
    outline-offset: var(--spacing-1);
  }

  .hero {
    display: grid;
    min-height: min(680px, calc(100dvh - 72px));
    grid-template-columns: minmax(0, 1.05fr) minmax(320px, 0.95fr);
    gap: var(--spacing-12);
    align-items: center;
    padding-block: var(--spacing-8) var(--spacing-10);
  }

  .kicker {
    margin: 0 0 var(--spacing-4);
    color: var(--color-text-secondary);
    font-size: var(--text-supporting-size);
    font-weight: var(--font-weight-bold);
    letter-spacing: 0.08em;
    line-height: var(--text-supporting-leading);
    text-transform: uppercase;
  }

  h1,
  h2,
  h3 {
    color: var(--color-text-primary);
    font-family: var(--font-family-heading);
    text-wrap: balance;
  }

  h1 {
    max-width: 11ch;
    margin: 0;
    font-size: clamp(3rem, 5.8vw, 5rem);
    font-weight: var(--font-weight-bold);
    line-height: 0.98;
  }

  h2 {
    max-width: 720px;
    margin: 0 0 var(--spacing-4);
    font-size: clamp(2rem, 3.2vw, 3.25rem);
    font-weight: var(--font-weight-semibold);
    line-height: 1.05;
  }

  h3 {
    margin: 0 0 var(--spacing-2);
    font-size: var(--text-large-size);
    font-weight: var(--font-weight-semibold);
    line-height: var(--text-large-leading);
  }

  p {
    margin: 0;
    color: var(--color-text-secondary);
    font-size: var(--text-body-size);
    line-height: var(--text-body-leading);
  }

  .lede {
    max-width: 54ch;
    margin-top: var(--spacing-6);
    font-size: var(--font-size-lg);
    line-height: 1.6;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-3);
    margin-top: var(--spacing-8);
  }

  .button {
    display: inline-flex;
    min-height: var(--size-element-lg);
    align-items: center;
    justify-content: center;
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius-element);
    background: var(--color-on-light);
    color: var(--color-on-dark);
    font-weight: var(--font-weight-semibold);
    padding: var(--spacing-3) var(--spacing-5);
    box-shadow: var(--shadow-low);
    transition:
      background var(--duration-fast) var(--ease-standard),
      transform var(--duration-fast) var(--ease-standard);
  }

  .button:hover {
    transform: translateY(-1px);
  }

  .button:active {
    transform: translateY(1px);
  }

  .hero-visual,
  .showcase-panel {
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius-page);
    background: var(--color-background-surface);
    box-shadow: var(--shadow-high);
  }

  .hero-visual {
    display: grid;
    min-height: 460px;
    align-content: space-between;
    background: var(--color-on-light);
    overflow: hidden;
    padding: var(--spacing-8);
  }

  .hero-logo {
    width: min(72%, 360px);
    justify-self: center;
    align-self: center;
    filter: drop-shadow(0 20px 32px var(--color-shadow));
  }

  .brand-notes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--spacing-3);
  }

  .brand-note {
    border: var(--border-width) solid var(--color-neutral);
    border-radius: var(--radius-container);
    background: var(--color-overlay);
    padding: var(--spacing-4);
  }

  .brand-note strong {
    display: block;
    color: var(--color-on-dark);
    font-size: var(--text-label-size);
    font-weight: var(--font-weight-semibold);
    line-height: var(--text-label-leading);
  }

  .brand-note span {
    display: block;
    margin-top: var(--spacing-2);
    color: var(--color-on-dark);
    font-size: var(--text-supporting-size);
    line-height: var(--text-supporting-leading);
  }

  .partners {
    padding-block: var(--spacing-4) var(--spacing-12);
  }

  .partner-strip {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: var(--spacing-4);
    align-items: center;
    border-block: var(--border-width) solid var(--color-border);
    padding-block: var(--spacing-5);
  }

  .partner-strip p {
    max-width: 50ch;
  }

  .partner-logo {
    display: grid;
    width: 72px;
    height: 72px;
    place-items: center;
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius-container);
    background: var(--color-background-surface);
  }

  .partner-logo img {
    width: 52px;
    height: 52px;
    object-fit: contain;
  }

  .section {
    padding-block: var(--spacing-10);
  }

  .section-copy {
    max-width: 64ch;
  }

  .story-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(320px, 0.9fr);
    gap: var(--spacing-4);
    margin-top: var(--spacing-8);
  }

  .story-copy {
    display: grid;
    gap: var(--spacing-4);
    align-content: start;
  }

  .support-list,
  .benefit-list {
    display: grid;
    gap: var(--spacing-3);
    margin-top: var(--spacing-7);
  }

  .support-list span,
  .benefit-list span {
    border-left: 3px solid var(--color-border-emphasized);
    color: var(--color-text-secondary);
    padding-left: var(--spacing-3);
  }

  .showcase-panel {
    display: grid;
    min-height: 320px;
    gap: var(--spacing-6);
    align-content: center;
    background: linear-gradient(
      180deg,
      var(--color-background-surface),
      var(--color-background-muted)
    );
    padding: var(--spacing-8);
  }

  .showcase-panel .hero-logo {
    width: min(62%, 240px);
  }

  .privacy-list {
    display: grid;
    margin-top: var(--spacing-8);
  }

  .simple-hero {
    max-width: 760px;
    padding-block: var(--spacing-12) var(--spacing-10);
  }

  .simple-hero h1 {
    max-width: none;
    font-size: clamp(3rem, 7vw, 4.5rem);
    line-height: 1;
  }

  .hero-mark {
    display: block;
    width: 88px;
    height: 88px;
    margin-bottom: var(--spacing-6);
  }

  .simple-hero .lede {
    max-width: 58ch;
    margin-top: var(--spacing-5);
  }

  .simple-section {
    display: grid;
    grid-template-columns: minmax(220px, 0.62fr) minmax(0, 1fr);
    gap: var(--spacing-8);
    border-top: var(--border-width) solid var(--color-border);
    padding-block: var(--spacing-9);
  }

  .simple-section h2 {
    margin-bottom: 0;
    font-size: clamp(1.75rem, 3vw, 2.5rem);
  }

  .simple-list {
    display: grid;
    gap: var(--spacing-5);
  }

  .simple-list article {
    border-top: var(--border-width) solid var(--color-border);
    padding-top: var(--spacing-5);
  }

  .simple-list article:first-child {
    border-top: 0;
    padding-top: 0;
  }

  .simple-note {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: var(--spacing-4);
    align-items: center;
    border-top: var(--border-width) solid var(--color-border);
    padding-block: var(--spacing-6) var(--spacing-10);
  }

  .privacy-row {
    display: grid;
    grid-template-columns: minmax(180px, 0.5fr) minmax(0, 1fr);
    gap: var(--spacing-6);
    align-items: start;
    border-top: var(--border-width) solid var(--color-border);
    padding-block: var(--spacing-5);
  }

  .privacy-row:last-child {
    border-bottom: var(--border-width) solid var(--color-border);
  }

  .privacy-row strong {
    color: var(--color-text-primary);
    font-size: var(--text-label-size);
    font-weight: var(--font-weight-semibold);
    line-height: var(--text-label-leading);
  }

  .policy-hero {
    max-width: none;
    padding-block: var(--spacing-12) var(--spacing-8);
  }

  .policy-content {
    width: 100%;
    max-width: none;
    padding-block: var(--spacing-3) var(--spacing-12);
  }

  .policy-content h1 {
    max-width: none;
    margin: 0 0 var(--spacing-5);
    font-size: clamp(2.5rem, 5vw, 4.25rem);
    line-height: 1;
  }

  .policy-content h2 {
    max-width: none;
    margin: var(--spacing-8) 0 var(--spacing-3);
    font-size: clamp(1.75rem, 3vw, 2.5rem);
    line-height: 1.08;
  }

  .policy-content h3 {
    max-width: none;
    margin: var(--spacing-7) 0 var(--spacing-2);
  }

  .policy-content p {
    max-width: none;
    margin: 0 0 var(--spacing-4);
  }

  .policy-content ul {
    margin: 0 0 var(--spacing-5);
    padding-left: var(--spacing-6);
  }

  .policy-content li {
    color: var(--color-text-secondary);
    margin-bottom: var(--spacing-2);
  }

  .policy-content hr {
    margin-block: var(--spacing-8);
  }

  .policy-content strong {
    color: var(--color-text-primary);
    font-weight: var(--font-weight-semibold);
  }

  .policy-section {
    border-top: var(--border-width) solid var(--color-border);
    padding-block: var(--spacing-7);
  }

  .policy-section .kicker {
    letter-spacing: 0;
    text-transform: none;
  }

  footer {
    border-top: var(--border-width) solid var(--color-border);
    color: var(--color-text-secondary);
    font-size: var(--text-supporting-size);
    padding-block: var(--spacing-7) var(--spacing-8);
  }

  .footer-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-4);
  }

  @media (max-width: 900px) {
    .hero,
    .story-grid,
    .privacy-row,
    .simple-section {
      grid-template-columns: 1fr;
    }

    .hero {
      min-height: auto;
      gap: var(--spacing-8);
    }

    .hero-visual {
      min-height: auto;
    }

    .privacy-row {
      gap: var(--spacing-2);
    }
  }

  @media (max-width: 640px) {
    .shell {
      width: min(100% - var(--spacing-6), 1120px);
    }

    .topbar {
      align-items: flex-start;
      flex-direction: column;
      gap: var(--spacing-3);
    }

    h1 {
      font-size: clamp(2.8rem, 14vw, 4.2rem);
    }

    .hero-visual,
    .showcase-panel {
      padding: var(--spacing-5);
    }

    .brand-notes,
    .partner-strip,
    .simple-note {
      grid-template-columns: 1fr;
    }

    .partner-logo {
      width: 64px;
      height: 64px;
    }

    .footer-row {
      align-items: flex-start;
      flex-direction: column;
    }
  }
`;

function page({ title, description, body }) {
  return `<!doctype html>
<html lang="en" data-astryx-theme="neutral">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="/app-logo-light.svg">
    <title>${title}</title>
    <link rel="stylesheet" href="/astryx/core/reset.css">
    <link rel="stylesheet" href="/astryx/core/astryx.css">
    <link rel="stylesheet" href="/astryx/theme-neutral/theme.css">
    <style>${pageStyles}</style>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="shell topbar">
      <a class="brand" href="/" aria-label="Mabuh AI home">
        <img src="/app-logo-light.svg" alt="" width="38" height="38">
        <span>Mabuh AI</span>
      </a>
      <nav aria-label="Primary">
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </nav>
    </header>
    ${body}
    <footer>
      <div class="shell footer-row">
        <span>Mabuh AI is a student-built wellbeing companion from WVSU CICT.</span>
        <span>
          <a href="/privacy">Privacy policy</a>
          ·
          <a href="/terms">Terms &amp; conditions</a>
        </span>
      </div>
    </footer>
  </body>
</html>`;
}

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const privacyMarkdown = readFileSync(
  path.join(projectRoot, "PRIVACY_POLICY.md"),
  "utf8",
);
const termsMarkdown = readFileSync(
  path.join(projectRoot, "TERMS_AND_CONDITIONS.md"),
  "utf8",
);

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugifyHeading(value) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function rewriteMarkdownHref(href) {
  if (href === "./PRIVACY_POLICY.md") return "/privacy";
  if (href === "./TERMS_AND_CONDITIONS.md") return "/terms";
  return href;
}

function renderStrongMarkdown(text) {
  const parts = [];
  let lastIndex = 0;
  const strongPattern = /\*\*([^*]+)\*\*/g;
  let match;

  while ((match = strongPattern.exec(text)) !== null) {
    parts.push(escapeHtml(text.slice(lastIndex, match.index)));
    parts.push(`<strong>${escapeHtml(match[1])}</strong>`);
    lastIndex = match.index + match[0].length;
  }

  parts.push(escapeHtml(text.slice(lastIndex)));
  return parts.join("");
}

function renderInlineMarkdown(text) {
  const parts = [];
  let lastIndex = 0;
  const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  let match;

  while ((match = linkPattern.exec(text)) !== null) {
    parts.push(renderStrongMarkdown(text.slice(lastIndex, match.index)));
    const safeHref = escapeHtml(rewriteMarkdownHref(match[2]));
    parts.push(`<a href="${safeHref}">${renderStrongMarkdown(match[1])}</a>`);
    lastIndex = match.index + match[0].length;
  }

  parts.push(renderStrongMarkdown(text.slice(lastIndex)));
  return parts.join("");
}

function renderMarkdownDocument(markdown) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const parts = [];
  let paragraph = [];
  let listItems = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    parts.push(`<p>${renderInlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph = [];
  };

  const flushList = () => {
    if (listItems.length === 0) return;
    parts.push(`<ul>${listItems.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join("")}</ul>`);
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line === "---") {
      flushParagraph();
      flushList();
      parts.push("<hr>");
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const tag = level === 1 ? "h1" : level === 2 ? "h2" : "h3";
      const id = level > 1 ? ` id="${slugifyHeading(text)}"` : "";
      parts.push(`<${tag}${id}>${renderInlineMarkdown(text)}</${tag}>`);
      continue;
    }

    const listMatch = line.match(/^-\s+(.+)$/);
    if (listMatch) {
      flushParagraph();
      listItems.push(listMatch[1].trim());
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  return parts.join("\n");
}

function markdownPage({ title, description, kicker, markdown }) {
  return page({
    title,
    description,
    body: `
    <main id="main" class="shell">
      <section class="policy-hero">
        <p class="kicker">${kicker}</p>
      </section>
      <section class="policy-content">
        ${renderMarkdownDocument(markdown)}
      </section>
    </main>`,
  });
}

function sendHtml(res, html) {
  res
    .status(200)
    .set("Content-Type", "text/html; charset=utf-8")
    .set("Cache-Control", "public, max-age=300")
    .send(html);
}

export function landingPage(_req, res) {
  sendHtml(
    res,
    page({
      title: "Mabuh AI | Student wellbeing companion",
      description:
        "Mabuh AI helps students check in, reflect, and find supportive guidance while keeping privacy clear.",
      body: `
    <main id="main">
      <section class="shell simple-hero">
        <img class="hero-mark" src="/app-logo-light.svg" alt="Mabuh AI logo">
        <p class="kicker">Student wellbeing companion</p>
        <h1>Mabuh AI</h1>
        <p class="lede">
          A simple app for student check-ins, journaling, reflection, and small
          moments of progress.
        </p>
        <div class="actions">
          <a class="button primary" href="/privacy">Privacy policy</a>
          <a class="button" href="/terms">Terms</a>
        </div>
      </section>
      <section class="shell simple-section">
        <h2>What it helps with</h2>
        <div class="simple-list">
          <article>
            <h3>Check in</h3>
            <p>Track moods and notes in a way that feels light and manageable.</p>
          </article>
          <article>
            <h3>Reflect</h3>
            <p>Use journaling and optional AI prompts when you want help putting thoughts into words.</p>
          </article>
          <article>
            <h3>Find support</h3>
            <p>See reminders and resources when a situation may need help from a real person.</p>
          </article>
        </div>
      </section>
      <section class="shell simple-note" aria-label="Project context">
        <p>
          Created by BS Information Systems students at West Visayas State
          University as a free class project.
        </p>
        <span class="partner-logo">
          <img src="/wvsu-logo.svg" alt="West Visayas State University logo">
        </span>
        <span class="partner-logo">
          <img src="/cict-logo.svg" alt="College of Information and Communications Technology logo">
        </span>
      </section>
    </main>`,
    }),
  );
}

export function privacyPage(_req, res) {
  sendHtml(
    res,
    markdownPage({
      title: "Privacy Policy | Mabuh AI",
      description:
        "Privacy policy for the Mabuh AI student wellbeing app.",
      kicker: "Privacy policy",
      markdown: privacyMarkdown,
    }),
  );
}

export function termsPage(_req, res) {
  sendHtml(
    res,
    markdownPage({
      title: "Terms & Conditions | Mabuh AI",
      description:
        "Terms and conditions for the Mabuh AI student wellbeing app.",
      kicker: "Terms & conditions",
      markdown: termsMarkdown,
    }),
  );
}
