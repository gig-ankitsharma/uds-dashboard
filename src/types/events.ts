export type ON_CLICK_HTML_ELEMENT_TYPE<T extends HTMLElement> = (
  e: React.MouseEvent<T, MouseEvent>,
) => void;

export type ON_CHNAGE_HTML_INPUT_TYPE = (
  e: React.FormEvent<HTMLInputElement>,
) => void;
