/**
 * @fileoverview Types for the Tailwind theme() function.
 * @author Nicholas C. Zakas
 */

import { tokenTypes } from "../token-types.js";

export const themeTypes = {
	"tw-theme-spacing":
		"<tw-theme-spacing-number> | <tw-theme-spacing-brackets> | <tw-theme-string>",
	"tw-theme-string": "theme(<string>)",
	"tw-theme-spacing-number":
		"theme(spacing [ '.' <integer> | <tw-theme-number> ])",
	"tw-theme-spacing-brackets": "theme(spacing '[' <number> ']' )",
	"tw-theme-color":
		"theme(colors '.' <ident-token> [ '.' [<ident-token> | <number>] | <tw-theme-number> ] [ / <percentage>]?) | theme(<string> [ / <percentage>]?)",
	"tw-theme-screens": "theme(screens '.' <ident-token>) | <tw-theme-string>",
};

/**
 * Matches a Number token only when its raw token value begins with a dot.
 * @param {{ type: number, value: string } | null} token
 * @returns {number}
 */
export function matchDotPrefixedNumber(token) {
	return token?.type === tokenTypes.Number && token.value.startsWith(".")
		? 1
		: 0;
}
