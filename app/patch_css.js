import fs from 'fs';
const css = `@import "tailwindcss";
@theme {
  --animate-scan-laser: scan-laser 2s ease-in-out infinite alternate;
    @keyframes scan-laser {
    0% {
      top: 0%;
    }
    100% {
      top: 100%;
    }
  }
}

:root {
  --page: #ffffff;
  --text: #0f172a;
  --muted: #64748b;
  --border: #d9dee7;
  --blue: #0878d1;
  --blue-light: #edf6ff;
  --green: #168a4b;
  --amber: #b86600;
  --red: #c93232;
}

html,
body,
#root,
.app-shell,
main,
.app-main,
.page-content,
.mobile-page {
  background: #ffffff !important;
  color: var(--text);
}

* {
  box-sizing: border-box;
}

.panel,
.card,
.metric,
.table-container,
.segmented-control {
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: 2px;
  box-shadow: none;
}

button,
input,
select,
textarea {
  border-radius: 2px;
  box-shadow: none;
}

button {
  min-height: 40px;
}

.primary-button {
  background: var(--blue);
  color: #ffffff;
  border: 1px solid var(--blue);
}

.secondary-button {
  background: #ffffff;
  color: var(--blue);
  border: 1px solid var(--blue);
}

.mobile-page {
  padding: 16px;
}

.page-title {
  font-size: 26px;
  line-height: 32px;
  font-weight: 650;
}

.page-subtitle {
  font-size: 16px;
  line-height: 22px;
}

.section-title {
  font-size: 20px;
  line-height: 26px;
  font-weight: 650;
}

.body-text,
.table-cell,
.list-row {
  font-size: 14px;
  line-height: 20px;
}

@media screen {
  .print-only-modal {
    display: none !important;
  }
}

@media print {
  .hide-on-print {
    display: none !important;
  }
}
`;
fs.writeFileSync('src/index.css', css);
