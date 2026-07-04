import fs from "node:fs";
import path from "node:path";

function writeFileIfMissing(filePath, content) {
  if (fs.existsSync(filePath)) {
    return false;
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
  return true;
}

export function detectProjectStack(rootDir) {
  const packagePath = path.join(rootDir, "package.json");
  if (!fs.existsSync(packagePath)) {
    return {
      hasPackage: false,
      stack: "none",
      hasFrontend: false,
      packageJson: {}
    };
  }

  const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));
  const deps = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies
  };

  if (deps.next) {
    return {
      hasPackage: true,
      stack: "next",
      hasFrontend: true,
      packageJson
    };
  }

  if (deps.vite || deps["@vitejs/plugin-react"]) {
    return {
      hasPackage: true,
      stack: "vite-react",
      hasFrontend: true,
      packageJson
    };
  }

  return {
    hasPackage: true,
    stack: deps.react ? "react-custom" : "node",
    hasFrontend: Boolean(deps.react),
    packageJson
  };
}

export function ensureViteReactProject(rootDir) {
  const changed = [];

  if (
    writeFileIfMissing(
      path.join(rootDir, "package.json"),
      `${JSON.stringify(
        {
          name: "demo-builder-output",
          version: "0.1.0",
          private: true,
          type: "module",
          scripts: {
            dev: "vite",
            build: "tsc -b && vite build",
            preview: "vite preview"
          },
          dependencies: {
            "@vitejs/plugin-react": "latest",
            vite: "latest",
            typescript: "latest",
            react: "latest",
            "react-dom": "latest"
          },
          devDependencies: {
            "@types/react": "latest",
            "@types/react-dom": "latest"
          }
        },
        null,
        2
      )}\n`
    )
  ) {
    changed.push("package.json");
  }

  if (
    writeFileIfMissing(
      path.join(rootDir, "index.html"),
      `<div id="root"></div>\n<script type="module" src="/src/main.tsx"></script>\n`
    )
  ) {
    changed.push("index.html");
  }

  if (
    writeFileIfMissing(
      path.join(rootDir, "tsconfig.json"),
      `${JSON.stringify(
        {
          compilerOptions: {
            target: "ES2020",
            useDefineForClassFields: true,
            lib: ["DOM", "DOM.Iterable", "ES2020"],
            allowJs: false,
            skipLibCheck: true,
            esModuleInterop: true,
            allowSyntheticDefaultImports: true,
            strict: true,
            forceConsistentCasingInFileNames: true,
            module: "ESNext",
            moduleResolution: "Node",
            resolveJsonModule: true,
            isolatedModules: true,
            noEmit: true,
            jsx: "react-jsx"
          },
          include: ["src"],
          references: []
        },
        null,
        2
      )}\n`
    )
  ) {
    changed.push("tsconfig.json");
  }

  return changed;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rootDir = process.cwd();
  const stack = detectProjectStack(rootDir);

  if (stack.hasFrontend) {
    console.log(JSON.stringify({ stack: stack.stack, changed: [] }, null, 2));
    process.exit(0);
  }

  const changed = ensureViteReactProject(rootDir);
  console.log(JSON.stringify({ stack: "vite-react", changed }, null, 2));
}
