export type FSNodeType = "file" | "dir";

export interface FSNode {
  type: FSNodeType;
  content?: string;
  children?: Record<string, FSNode>;
}

export interface TerminalLink {
  label: string;
  href: string;
}

export interface TerminalHistoryEntry {
  cmd: string | null;
  output: string;
  links?: TerminalLink[];
}
