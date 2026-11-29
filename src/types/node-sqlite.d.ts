declare module "node:sqlite" {
  export type SQLInputValue = string | number | bigint | null | NodeJS.ArrayBufferView;
  export type StatementResultingChanges = { changes: number | bigint; lastInsertRowid: number | bigint };
  export class StatementSync {
    get(...values: SQLInputValue[]): Record<string, unknown> | undefined;
    all(...values: SQLInputValue[]): Record<string, unknown>[];
    run(...values: SQLInputValue[]): StatementResultingChanges;
  }
  export class DatabaseSync {
    constructor(path: string, options?: { enableForeignKeyConstraints?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
