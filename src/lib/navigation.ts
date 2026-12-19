import type { MouseEvent } from "react";
import type { Section } from "@/config/copy";

export type Navigate = (event: MouseEvent<HTMLAnchorElement>, section: Section) => void;
