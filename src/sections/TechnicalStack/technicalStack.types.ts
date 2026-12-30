/** One line of the index: tools that were used in the same places, and those places. */
export interface SkillLine {
  tools: string[];
  usedIn: string[];
}

export interface TechnicalGroup {
  id: string;
  title: string;
  lines: SkillLine[];
  /** Every tool of the group, in the order of its lines. */
  skills: string[];
}

export interface TechnicalStackCopy {
  heading: string;
  /** Says how to read the index. */
  intro: string;
  groupLabel: string;
  groups: TechnicalGroup[];
}
