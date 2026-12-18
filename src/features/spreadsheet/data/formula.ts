import { parseNumberTr } from "./cell-format";
import type { Workbook } from "./spreadsheet-data";

export type CellValue = number | string | boolean;

export class FormulaError extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

export const ERROR_DIV_ZERO = "#SIFIR!";
export const ERROR_VALUE = "#DEĞER!";
export const ERROR_NAME = "#AD?";
export const ERROR_REF = "#REF!";
export const ERROR_SYNTAX = "#SÖZDİZİM!";
export const ERROR_CIRCLE = "#DÖNGÜ!";

/** 0 tabanlı sütun indisi → harf etiketi (0 → "A", 26 → "AA"). */
export function columnLabel(index: number): string {
  let label = "";
  let n = index;
  do {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return label;
}

/** Harf etiketi → 0 tabanlı sütun indisi; geçersizse -1. */
export function columnIndex(label: string): number {
  let result = 0;
  for (const char of label.toUpperCase()) {
    const code = char.charCodeAt(0) - 65;
    if (code < 0 || code > 25) {
      return -1;
    }
    result = result * 26 + code + 1;
  }
  return result - 1;
}

export type CellCoords = { col: number; row: number };

export function parseCellRef(ref: string): CellCoords | null {
  const match = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(ref.trim());
  if (!match) {
    return null;
  }
  const col = columnIndex(match[1]);
  const row = Number(match[2]);
  if (col < 0 || row < 1) {
    return null;
  }
  return { col, row };
}

export function formatCellRef(col: number, row: number): string {
  return `${columnLabel(col)}${row}`;
}

/* ------------------------------------------------------------------ */
/* Belirteçler (tokenizer)                                            */
/* ------------------------------------------------------------------ */

type Token =
  | { kind: "number"; value: number }
  | { kind: "string"; value: string }
  | { kind: "ref"; sheet?: string; col: number; row: number }
  | { kind: "ident"; name: string }
  | { kind: "op"; op: string }
  | { kind: "lparen" }
  | { kind: "rparen" }
  | { kind: "sep" }
  | { kind: "colon" };

const SHEET_REF_PATTERN =
  /^(?:'([^']+)'|([\p{L}\p{N}_]+))!\$?([A-Za-z]{1,3})\$?(\d+)/u;
const REF_PATTERN = /^\$?([A-Za-z]{1,3})\$?(\d+)(?![A-Za-z0-9_(])/;
const IDENT_PATTERN = /^[\p{L}_][\p{L}\p{N}_.]*/u;
const TURKISH_NUMBER_PATTERN =
  /^\d{1,3}(?:\.\d{3})+(?:,\d+)?|^\d+(?:,\d+)?|^\.\d+/;
const PLAIN_NUMBER_PATTERN = /^\d+(?:\.\d+)?|^\.\d+/;

function tokenize(input: string): Token[] {
  const turkishStyle = input.includes(";");
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const char = input[i];
    if (char === " " || char === "\t" || char === "\n") {
      i += 1;
      continue;
    }
    if (char === '"') {
      let value = "";
      i += 1;
      let closed = false;
      while (i < input.length) {
        if (input[i] === '"') {
          if (input[i + 1] === '"') {
            value += '"';
            i += 2;
            continue;
          }
          closed = true;
          i += 1;
          break;
        }
        value += input[i];
        i += 1;
      }
      if (!closed) {
        throw new FormulaError(ERROR_SYNTAX);
      }
      tokens.push({ kind: "string", value });
      continue;
    }
    if (
      /[0-9]/.test(char) ||
      (char === "." && /[0-9]/.test(input[i + 1] ?? ""))
    ) {
      const rest = input.slice(i);
      const match = (
        turkishStyle ? TURKISH_NUMBER_PATTERN : PLAIN_NUMBER_PATTERN
      ).exec(rest);
      if (!match) {
        throw new FormulaError(ERROR_SYNTAX);
      }
      const raw = match[0];
      const value = turkishStyle ? parseNumberTr(raw) : Number.parseFloat(raw);
      if (value === null) {
        throw new FormulaError(ERROR_SYNTAX);
      }
      tokens.push({ kind: "number", value });
      i += raw.length;
      continue;
    }
    const twoChars = input.slice(i, i + 2);
    if (twoChars === "<=" || twoChars === ">=" || twoChars === "<>") {
      tokens.push({ kind: "op", op: twoChars });
      i += 2;
      continue;
    }
    if ("+-*/%^&=<>".includes(char)) {
      tokens.push({ kind: "op", op: char });
      i += 1;
      continue;
    }
    if (char === "(") {
      tokens.push({ kind: "lparen" });
      i += 1;
      continue;
    }
    if (char === ")") {
      tokens.push({ kind: "rparen" });
      i += 1;
      continue;
    }
    if (char === "," || char === ";") {
      tokens.push({ kind: "sep" });
      i += 1;
      continue;
    }
    if (char === ":") {
      tokens.push({ kind: "colon" });
      i += 1;
      continue;
    }
    const rest = input.slice(i);
    const sheetRef = SHEET_REF_PATTERN.exec(rest);
    if (sheetRef) {
      tokens.push({
        kind: "ref",
        sheet: sheetRef[1] ?? sheetRef[2],
        col: columnIndex(sheetRef[3]),
        row: Number(sheetRef[4]),
      });
      i += sheetRef[0].length;
      continue;
    }
    const ref = REF_PATTERN.exec(rest);
    if (ref) {
      const col = columnIndex(ref[1]);
      if (col >= 0) {
        tokens.push({ kind: "ref", col, row: Number(ref[2]) });
        i += ref[0].length;
        continue;
      }
    }
    const ident = IDENT_PATTERN.exec(rest);
    if (ident) {
      tokens.push({ kind: "ident", name: ident[0] });
      i += ident[0].length;
      continue;
    }
    throw new FormulaError(ERROR_SYNTAX);
  }
  return tokens;
}

/* ------------------------------------------------------------------ */
/* Ayrıştırıcı (AST)                                                  */
/* ------------------------------------------------------------------ */

type Node =
  | { type: "num"; value: number }
  | { type: "str"; value: string }
  | { type: "bool"; value: boolean }
  | { type: "empty" }
  | { type: "ref"; sheet?: string; col: number; row: number }
  | {
      type: "range";
      sheet?: string;
      from: CellCoords;
      to: CellCoords;
    }
  | { type: "unary"; op: "-" | "%"; arg: Node }
  | { type: "bin"; op: string; left: Node; right: Node }
  | { type: "call"; name: string; args: Node[] };

const COMPARISON_OPS = new Set(["=", "<>", "<", ">", "<=", ">="]);

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  parseAll(): Node {
    if (this.tokens.length === 0) {
      throw new FormulaError(ERROR_SYNTAX);
    }
    const node = this.parseComparison();
    if (this.pos < this.tokens.length) {
      throw new FormulaError(ERROR_SYNTAX);
    }
    return node;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private next(): Token {
    const token = this.tokens[this.pos];
    if (!token) {
      throw new FormulaError(ERROR_SYNTAX);
    }
    this.pos += 1;
    return token;
  }

  private parseComparison(): Node {
    let left = this.parseConcat();
    for (;;) {
      const token = this.peek();
      if (token?.kind === "op" && COMPARISON_OPS.has(token.op)) {
        this.pos += 1;
        const right = this.parseConcat();
        left = { type: "bin", op: token.op, left, right };
      } else {
        return left;
      }
    }
  }

  private parseConcat(): Node {
    let left = this.parseAdditive();
    for (;;) {
      const token = this.peek();
      if (token?.kind === "op" && token.op === "&") {
        this.pos += 1;
        const right = this.parseAdditive();
        left = { type: "bin", op: "&", left, right };
      } else {
        return left;
      }
    }
  }

  private parseAdditive(): Node {
    let left = this.parseMultiplicative();
    for (;;) {
      const token = this.peek();
      if (token?.kind === "op" && (token.op === "+" || token.op === "-")) {
        this.pos += 1;
        const right = this.parseMultiplicative();
        left = { type: "bin", op: token.op, left, right };
      } else {
        return left;
      }
    }
  }

  private parseMultiplicative(): Node {
    let left = this.parsePower();
    for (;;) {
      const token = this.peek();
      if (token?.kind === "op" && (token.op === "*" || token.op === "/")) {
        this.pos += 1;
        const right = this.parsePower();
        left = { type: "bin", op: token.op, left, right };
      } else {
        return left;
      }
    }
  }

  private parsePower(): Node {
    const base = this.parseUnary();
    const token = this.peek();
    if (token?.kind === "op" && token.op === "^") {
      this.pos += 1;
      const exponent = this.parsePower();
      return { type: "bin", op: "^", left: base, right: exponent };
    }
    return base;
  }

  private parseUnary(): Node {
    const token = this.peek();
    if (token?.kind === "op" && token.op === "-") {
      this.pos += 1;
      return { type: "unary", op: "-", arg: this.parseUnary() };
    }
    if (token?.kind === "op" && token.op === "+") {
      this.pos += 1;
      return this.parseUnary();
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Node {
    let node = this.parsePrimary();
    for (;;) {
      const token = this.peek();
      if (token?.kind === "op" && token.op === "%") {
        this.pos += 1;
        node = { type: "unary", op: "%", arg: node };
      } else {
        return node;
      }
    }
  }

  private parsePrimary(): Node {
    const token = this.next();
    switch (token.kind) {
      case "number":
        return { type: "num", value: token.value };
      case "string":
        return { type: "str", value: token.value };
      case "ref": {
        if (this.peek()?.kind === "colon") {
          this.pos += 1;
          const end = this.next();
          if (end.kind !== "ref") {
            throw new FormulaError(ERROR_SYNTAX);
          }
          return {
            type: "range",
            sheet: token.sheet,
            from: { col: token.col, row: token.row },
            to: { col: end.col, row: end.row },
          };
        }
        return {
          type: "ref",
          sheet: token.sheet,
          col: token.col,
          row: token.row,
        };
      }
      case "ident": {
        const upper = token.name.toLocaleUpperCase("tr-TR");
        if (this.peek()?.kind === "lparen") {
          this.pos += 1;
          const args: Node[] = [];
          if (this.peek()?.kind === "rparen") {
            this.pos += 1;
          } else {
            for (;;) {
              if (this.peek()?.kind === "sep") {
                args.push({ type: "empty" });
              } else {
                args.push(this.parseComparison());
              }
              const separator = this.peek();
              if (separator?.kind === "sep") {
                this.pos += 1;
                if (this.peek()?.kind === "rparen") {
                  args.push({ type: "empty" });
                  this.pos += 1;
                  break;
                }
                continue;
              }
              if (separator?.kind === "rparen") {
                this.pos += 1;
                break;
              }
              throw new FormulaError(ERROR_SYNTAX);
            }
          }
          return { type: "call", name: upper, args };
        }
        if (upper === "TRUE" || upper === "DOĞRU") {
          return { type: "bool", value: true };
        }
        if (upper === "FALSE" || upper === "YANLIŞ") {
          return { type: "bool", value: false };
        }
        throw new FormulaError(ERROR_NAME);
      }
      case "lparen": {
        const inner = this.parseComparison();
        if (this.next().kind !== "rparen") {
          throw new FormulaError(ERROR_SYNTAX);
        }
        return inner;
      }
      default:
        throw new FormulaError(ERROR_SYNTAX);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Değerlendirme                                                      */
/* ------------------------------------------------------------------ */

type EvalValue = CellValue | undefined;

const FUNCTION_ALIASES: Record<string, string> = {
  TOPLA: "SUM",
  ORTALAMA: "AVERAGE",
  MAKS: "MAX",
  MAKSİMUM: "MAX",
  MİN: "MIN",
  MİNİMUM: "MIN",
  SAY: "COUNT",
  BAĞDEĞSAY: "COUNTA",
  EĞER: "IF",
  MUTLAK: "ABS",
  YUVARLA: "ROUND",
};

function toNumber(value: EvalValue): number {
  if (value === undefined) {
    return 0;
  }
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  const parsed = parseNumberTr(value);
  if (parsed === null) {
    throw new FormulaError(ERROR_VALUE);
  }
  return parsed;
}

function tryNumber(value: EvalValue): number | null {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  if (typeof value === "string") {
    return parseNumberTr(value);
  }
  return null;
}

function toDisplayString(value: EvalValue): string {
  if (value === undefined) {
    return "";
  }
  if (typeof value === "boolean") {
    return value ? "DOĞRU" : "YANLIŞ";
  }
  if (typeof value === "number") {
    return String(value).replace(".", ",");
  }
  return value;
}

function isTruthy(value: EvalValue): boolean {
  if (value === undefined) {
    return false;
  }
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    return value !== 0;
  }
  const numeric = parseNumberTr(value);
  if (numeric !== null) {
    return numeric !== 0;
  }
  const upper = value.trim().toLocaleUpperCase("tr-TR");
  if (upper === "DOĞRU" || upper === "TRUE") {
    return true;
  }
  if (upper === "YANLIŞ" || upper === "FALSE") {
    return false;
  }
  throw new FormulaError(ERROR_VALUE);
}

function compareValues(op: string, left: EvalValue, right: EvalValue): boolean {
  const leftNumber = tryNumber(left);
  const rightNumber = tryNumber(right);
  let comparison: number;
  if (leftNumber !== null && rightNumber !== null) {
    comparison =
      leftNumber < rightNumber ? -1 : leftNumber > rightNumber ? 1 : 0;
  } else {
    comparison = toDisplayString(left).localeCompare(
      toDisplayString(right),
      "tr-TR",
    );
  }
  switch (op) {
    case "=":
      return comparison === 0;
    case "<>":
      return comparison !== 0;
    case "<":
      return comparison < 0;
    case ">":
      return comparison > 0;
    case "<=":
      return comparison <= 0;
    case ">=":
      return comparison >= 0;
    default:
      throw new FormulaError(ERROR_SYNTAX);
  }
}

export type ValueResolver = {
  /** Sayfa kimliği ve hücre başvurusu için hesaplanmış değeri verir. */
  resolve(sheetId: string, ref: string): EvalValue;
  /** Formül metnini (başındaki "=" olmadan) verilen sayfa bağlamında hesaplar. */
  evaluate(sheetId: string, formulaText: string): EvalValue;
};

export function createResolver(workbook: Workbook): ValueResolver {
  const cache = new Map<string, EvalValue>();
  const visiting = new Set<string>();

  function sheetByName(name: string) {
    const wanted = name.trim().toLocaleLowerCase("tr-TR");
    return workbook.sheets.find(
      (sheet) => sheet.name.trim().toLocaleLowerCase("tr-TR") === wanted,
    );
  }

  function resolve(sheetId: string, ref: string): EvalValue {
    const key = `${sheetId}!${ref.toUpperCase()}`;
    if (cache.has(key)) {
      return cache.get(key);
    }
    if (visiting.has(key)) {
      throw new FormulaError(ERROR_CIRCLE);
    }
    const sheet = workbook.sheets.find((entry) => entry.id === sheetId);
    if (!sheet) {
      throw new FormulaError(ERROR_REF);
    }
    const cell = sheet.cells[ref.toUpperCase()];
    if (!cell) {
      cache.set(key, undefined);
      return undefined;
    }
    const raw = cell.v;
    const trimmed = raw.trim();
    if (!trimmed) {
      cache.set(key, undefined);
      return undefined;
    }
    let value: EvalValue;
    if (trimmed.startsWith("=")) {
      visiting.add(key);
      try {
        value = evaluate(sheetId, trimmed.slice(1));
      } finally {
        visiting.delete(key);
      }
    } else if (cell.fmt === "percent" && trimmed.includes("%")) {
      const parsed = parseNumberTr(trimmed.replace("%", ""));
      value = parsed === null ? raw : parsed / 100;
    } else {
      const upper = trimmed.toLocaleUpperCase("tr-TR");
      if (upper === "TRUE" || upper === "DOĞRU") {
        value = true;
      } else if (upper === "FALSE" || upper === "YANLIŞ") {
        value = false;
      } else {
        const numeric = parseNumberTr(trimmed);
        value = numeric === null ? raw : numeric;
      }
    }
    cache.set(key, value);
    return value;
  }

  function resolveRef(
    sheetName: string | undefined,
    currentSheetId: string,
    col: number,
    row: number,
  ): EvalValue {
    let sheetId = currentSheetId;
    if (sheetName !== undefined) {
      const sheet = sheetByName(sheetName);
      if (!sheet) {
        throw new FormulaError(ERROR_REF);
      }
      sheetId = sheet.id;
    }
    return resolve(sheetId, formatCellRef(col, row));
  }

  function expandRange(
    node: Extract<Node, { type: "range" }>,
    currentSheetId: string,
  ): EvalValue[] {
    let sheetId = currentSheetId;
    if (node.sheet !== undefined) {
      const sheet = sheetByName(node.sheet);
      if (!sheet) {
        throw new FormulaError(ERROR_REF);
      }
      sheetId = sheet.id;
    }
    const minCol = Math.min(node.from.col, node.to.col);
    const maxCol = Math.max(node.from.col, node.to.col);
    const minRow = Math.min(node.from.row, node.to.row);
    const maxRow = Math.max(node.from.row, node.to.row);
    const values: EvalValue[] = [];
    for (let row = minRow; row <= maxRow; row += 1) {
      for (let col = minCol; col <= maxCol; col += 1) {
        values.push(resolve(sheetId, formatCellRef(col, row)));
      }
    }
    return values;
  }

  function flattenArgs(args: Node[], currentSheetId: string): EvalValue[] {
    const values: EvalValue[] = [];
    for (const arg of args) {
      const evaluated = evalNode(arg, currentSheetId);
      if (Array.isArray(evaluated)) {
        values.push(...evaluated);
      } else {
        values.push(evaluated);
      }
    }
    return values;
  }

  function numericValues(values: EvalValue[]): number[] {
    const numbers: number[] = [];
    for (const value of values) {
      const numeric = tryNumber(value);
      if (numeric !== null) {
        numbers.push(numeric);
      }
    }
    return numbers;
  }

  function evalCall(
    node: Extract<Node, { type: "call" }>,
    currentSheetId: string,
  ): EvalValue {
    const name = FUNCTION_ALIASES[node.name] ?? node.name;
    if (name === "IF") {
      if (node.args.length < 2) {
        throw new FormulaError(ERROR_VALUE);
      }
      const condition = evalNode(node.args[0], currentSheetId);
      if (Array.isArray(condition)) {
        throw new FormulaError(ERROR_VALUE);
      }
      if (isTruthy(condition)) {
        return scalar(evalNode(node.args[1], currentSheetId));
      }
      if (node.args.length >= 3) {
        return scalar(evalNode(node.args[2], currentSheetId));
      }
      return false;
    }
    const values = flattenArgs(node.args, currentSheetId);
    switch (name) {
      case "SUM":
        return numericValues(values).reduce((sum, n) => sum + n, 0);
      case "AVERAGE": {
        const numbers = numericValues(values);
        if (numbers.length === 0) {
          throw new FormulaError(ERROR_DIV_ZERO);
        }
        return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
      }
      case "MIN": {
        const numbers = numericValues(values);
        return numbers.length ? Math.min(...numbers) : 0;
      }
      case "MAX": {
        const numbers = numericValues(values);
        return numbers.length ? Math.max(...numbers) : 0;
      }
      case "COUNT":
        return numericValues(values).length;
      case "COUNTA":
        return values.filter((value) => value !== undefined && value !== "")
          .length;
      case "ABS":
        return Math.abs(toNumber(values[0]));
      case "ROUND": {
        const digits = values.length > 1 ? Math.trunc(toNumber(values[1])) : 0;
        const factor = 10 ** digits;
        const raw = toNumber(values[0]) * factor;
        const rounded = raw >= 0 ? Math.floor(raw + 0.5) : Math.ceil(raw - 0.5);
        return rounded / factor;
      }
      default:
        throw new FormulaError(ERROR_NAME);
    }
  }

  function scalar(value: EvalValue | EvalValue[]): EvalValue {
    if (Array.isArray(value)) {
      throw new FormulaError(ERROR_VALUE);
    }
    return value;
  }

  function evalNode(
    node: Node,
    currentSheetId: string,
  ): EvalValue | EvalValue[] {
    switch (node.type) {
      case "num":
        return node.value;
      case "str":
        return node.value;
      case "bool":
        return node.value;
      case "empty":
        return undefined;
      case "ref":
        return resolveRef(node.sheet, currentSheetId, node.col, node.row);
      case "range":
        return expandRange(node, currentSheetId);
      case "unary": {
        const value = scalar(evalNode(node.arg, currentSheetId));
        if (node.op === "-") {
          return -toNumber(value);
        }
        return toNumber(value) / 100;
      }
      case "bin": {
        const left = scalar(evalNode(node.left, currentSheetId));
        const right = scalar(evalNode(node.right, currentSheetId));
        if (COMPARISON_OPS.has(node.op)) {
          return compareValues(node.op, left, right);
        }
        if (node.op === "&") {
          return toDisplayString(left) + toDisplayString(right);
        }
        const a = toNumber(left);
        const b = toNumber(right);
        switch (node.op) {
          case "+":
            return a + b;
          case "-":
            return a - b;
          case "*":
            return a * b;
          case "/":
            if (b === 0) {
              throw new FormulaError(ERROR_DIV_ZERO);
            }
            return a / b;
          case "%":
            if (b === 0) {
              throw new FormulaError(ERROR_DIV_ZERO);
            }
            return a % b;
          case "^":
            return Math.pow(a, b);
          default:
            throw new FormulaError(ERROR_SYNTAX);
        }
      }
      case "call":
        return evalCall(node, currentSheetId);
    }
  }

  function evaluate(sheetId: string, formulaText: string): EvalValue {
    const tokens = tokenize(formulaText);
    const ast = new Parser(tokens).parseAll();
    return scalar(evalNode(ast, sheetId));
  }

  return { resolve, evaluate };
}
