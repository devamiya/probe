export interface InteractiveElement {
  id: string;
  tagName: string;
  role: string;
  name: string;
  text: string;
  selector: string;
  placeholder?: string;
  value?: string;
  attributes: Record<string, string>;
  disabled: boolean;
}

export interface PageContext {
  url: string;
  title: string;
  interactiveElements: InteractiveElement[];
  accessibilityTree?: string;
}
