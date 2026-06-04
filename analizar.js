import { parseArgs, styleText } from "node:util";
import { readFile, writeFile } from "node:fs/promises";
import { argv, exit } from "node:process";

const options = {
  file:   { type: "string",  short: "f" },
  output: { type: "string",  short: "o" },
  help:   { type: "boolean", short: "h" },
};

const { values } = parseArgs({ args: argv.slice(2), options, strict: false });

const USAGE = `Uso: node analizar.js --file <ruta> [--output <ruta>]

  -f, --file   <ruta>   Archivo de texto a analizar (obligatorio)
  -o, --output <ruta>   Archivo donde guardar el resumen (opcional)
  -h, --help            Muestra este mensaje y sale
`;

if (values.help || !values.file) {
  console.log(USAGE);
  exit(0);
}

try {
  const contents = await readFile(values.file, { encoding: "utf-8" });

  const lines = contents.split("\n").length;
  const words = contents.trim().split(/\s+/).filter(Boolean).length;
  const chars = contents.length;

  console.log(styleText(["bold", "cyan"], `\nAnálisis de: ${values.file}`));
  console.log(styleText("green",   `  Líneas:    ${lines}`));
  console.log(styleText("yellow",  `  Palabras:  ${words}`));
  console.log(styleText("magenta", `  Caracteres: ${chars}\n`));

  if (values.output) {
    const summary =
      `Análisis de: ${values.file}\n` +
      `Líneas:     ${lines}\n` +
      `Palabras:   ${words}\n` +
      `Caracteres: ${chars}\n`;

    try {
      await writeFile(values.output, summary, { encoding: "utf-8" });
      console.log(styleText("blue", `Resumen guardado en: ${values.output}`));
    } catch (err) {
      console.error(styleText("red", `Error al escribir el archivo de salida: ${err.message}`));
      exit(1);
    }
  }
} catch (err) {
  console.error(styleText("red", `Error al leer el archivo: ${err.message}`));
  exit(1);
}
