/**
 * @fileoverview Lexer matcher for Tailwind utility names.
 */

import { tokenTypes } from "../token-types.js";
import { matchDotPrefixedNumber } from "./theme-types.js";

/**
 * @param {{ type: number, value: string } | null} token
 * @param {(offset: number) => { type: number, value: string } | null} getNextToken
 * @returns {number}
 */
export function matchUtilityName(token, getNextToken) {
	if (token?.type !== tokenTypes.Ident) {
		return 0;
	}

	return matchDotPrefixedNumber(getNextToken(1)) ? 2 : 1;
}
