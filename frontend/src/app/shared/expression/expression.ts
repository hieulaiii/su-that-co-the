/**
 * Bộ phân tích biểu thức an toàn cho cấu hình mô hình tương tác (SPEC mục 5: không dùng eval).
 *
 * Ngữ pháp (thứ tự ưu tiên từ thấp đến cao):
 *   or      := and ( "||" and )*
 *   and     := compare ( "&&" compare )*
 *   compare := sum ( ("<" | "<=" | ">" | ">=" | "==" | "!=") sum )?
 *   sum     := product ( ("+" | "-") product )*
 *   product := unary ( ("*" | "/") unary )*
 *   unary   := ("-" | "!") unary | primary
 *   primary := number | identifier | identifier "(" args ")" | "(" or ")"
 *
 * Chỉ có số, biến trong scope và vài hàm toán học được khai báo sẵn → nội dung JSON
 * (do người soạn bài nhập) không thể chạy code tuỳ ý trong trình duyệt.
 * Giá trị logic biểu diễn bằng số: true = 1, false = 0.
 */

export type Scope = Readonly<Record<string, number>>;

type Node =
  | { kind: 'num'; value: number }
  | { kind: 'var'; name: string }
  | { kind: 'unary'; op: '-' | '!'; arg: Node }
  | { kind: 'binary'; op: string; left: Node; right: Node }
  | { kind: 'call'; name: string; args: Node[] };

export class ExpressionError extends Error {
  override readonly name = 'ExpressionError';
}

const FUNCTIONS: Readonly<Record<string, (...args: number[]) => number>> = {
  abs: Math.abs,
  round: Math.round,
  min: Math.min,
  max: Math.max,
};

const TOKEN = /\s*(\d+(?:\.\d+)?|[A-Za-z_]\w*|<=|>=|==|!=|&&|\|\||[-+*/()<>!,])/y;

function tokenize(source: string): string[] {
  const tokens: string[] = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < source.length) {
    if (/^\s*$/.test(source.slice(TOKEN.lastIndex))) break;
    const start = TOKEN.lastIndex;
    const match = TOKEN.exec(source);
    if (!match) {
      throw new ExpressionError(
        `Ký tự không hợp lệ ở vị trí ${start}: "${source.slice(start).trim()[0]}"`,
      );
    }
    tokens.push(match[1]);
  }
  return tokens;
}

class Parser {
  private pos = 0;

  constructor(private readonly tokens: string[]) {}

  parse(): Node {
    if (this.tokens.length === 0) throw new ExpressionError('Biểu thức rỗng');
    const node = this.or();
    if (this.pos < this.tokens.length) {
      throw new ExpressionError(`Thừa ký hiệu "${this.tokens[this.pos]}"`);
    }
    return node;
  }

  private peek(): string | undefined {
    return this.tokens[this.pos];
  }

  private take(...ops: string[]): string | undefined {
    const token = this.peek();
    if (token !== undefined && ops.includes(token)) {
      this.pos++;
      return token;
    }
    return undefined;
  }

  private expect(token: string): void {
    if (this.take(token) === undefined) {
      throw new ExpressionError(`Thiếu "${token}"`);
    }
  }

  private or(): Node {
    let node = this.and();
    while (this.take('||')) node = { kind: 'binary', op: '||', left: node, right: this.and() };
    return node;
  }

  private and(): Node {
    let node = this.compare();
    while (this.take('&&')) node = { kind: 'binary', op: '&&', left: node, right: this.compare() };
    return node;
  }

  private compare(): Node {
    const left = this.sum();
    const op = this.take('<', '<=', '>', '>=', '==', '!=');
    return op ? { kind: 'binary', op, left, right: this.sum() } : left;
  }

  private sum(): Node {
    let node = this.product();
    let op: string | undefined;
    while ((op = this.take('+', '-')))
      node = { kind: 'binary', op, left: node, right: this.product() };
    return node;
  }

  private product(): Node {
    let node = this.unary();
    let op: string | undefined;
    while ((op = this.take('*', '/')))
      node = { kind: 'binary', op, left: node, right: this.unary() };
    return node;
  }

  private unary(): Node {
    const op = this.take('-', '!');
    return op ? { kind: 'unary', op: op as '-' | '!', arg: this.unary() } : this.primary();
  }

  private primary(): Node {
    const token = this.peek();
    if (token === undefined) throw new ExpressionError('Biểu thức kết thúc giữa chừng');
    this.pos++;

    if (token === '(') {
      const node = this.or();
      this.expect(')');
      return node;
    }
    if (/^\d/.test(token)) return { kind: 'num', value: Number(token) };
    if (token === 'true' || token === 'false')
      return { kind: 'num', value: token === 'true' ? 1 : 0 };
    if (/^[A-Za-z_]/.test(token)) {
      if (this.take('(')) {
        if (!Object.hasOwn(FUNCTIONS, token))
          throw new ExpressionError(`Hàm không được hỗ trợ: ${token}`);
        const args: Node[] = [];
        if (!this.take(')')) {
          do args.push(this.or());
          while (this.take(','));
          this.expect(')');
        }
        return { kind: 'call', name: token, args };
      }
      return { kind: 'var', name: token };
    }
    throw new ExpressionError(`Không mong đợi "${token}"`);
  }
}

function evaluate(node: Node, scope: Scope): number {
  switch (node.kind) {
    case 'num':
      return node.value;
    case 'var': {
      // hasOwn: không cho truy cập thuộc tính kế thừa như "toString", "constructor"
      if (!Object.hasOwn(scope, node.name))
        throw new ExpressionError(`Biến chưa được định nghĩa: ${node.name}`);
      return scope[node.name];
    }
    case 'unary': {
      const value = evaluate(node.arg, scope);
      return node.op === '-' ? -value : value ? 0 : 1;
    }
    case 'call':
      return FUNCTIONS[node.name](...node.args.map((arg) => evaluate(arg, scope)));
    case 'binary': {
      const l = evaluate(node.left, scope);
      // && và || đánh giá ngắn mạch như JavaScript
      if (node.op === '&&') return l ? evaluate(node.right, scope) : 0;
      if (node.op === '||') return l ? l : evaluate(node.right, scope);
      const r = evaluate(node.right, scope);
      switch (node.op) {
        case '+':
          return l + r;
        case '-':
          return l - r;
        case '*':
          return l * r;
        case '/':
          return l / r;
        case '<':
          return Number(l < r);
        case '<=':
          return Number(l <= r);
        case '>':
          return Number(l > r);
        case '>=':
          return Number(l >= r);
        case '==':
          return Number(l === r);
        case '!=':
          return Number(l !== r);
      }
      throw new ExpressionError(`Toán tử lạ: ${node.op}`);
    }
  }
}

/** Biểu thức đã được phân tích sẵn, có thể đánh giá nhiều lần với scope khác nhau. */
export interface CompiledExpression {
  readonly source: string;
  evaluate(scope: Scope): number;
}

/** Phân tích một lần (ném ExpressionError nếu sai cú pháp), đánh giá nhiều lần. */
export function compileExpression(source: string): CompiledExpression {
  const ast = new Parser(tokenize(source)).parse();
  return { source, evaluate: (scope) => evaluate(ast, scope) };
}
