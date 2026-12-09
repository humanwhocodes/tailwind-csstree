/**
 * @fileoverview The TailwindUtilityClass node.
 * Represents a Tailwind utility class in the AST, such as "bg-red-500"
 * or "hover:bg-blue-700".
 * @author Nicholas C. Zakas
 */

//-----------------------------------------------------------------------------
// Imports
//-----------------------------------------------------------------------------

import { tokenTypes } from "../token-types.js";

const SOLIDUS = 0x002f;
const ASTERISK = 0x002a;

//-----------------------------------------------------------------------------
// Type Definitions
//-----------------------------------------------------------------------------

/**
 * @import { NodeSyntaxConfig } from "@eslint/css-tree";
 */

/**
 * @import { CssNode, CssNodeCommon, ParserContext, Recognizer, Identifier } from "@eslint/css-tree";
 *
 * @typedef {Object} TailwindParserContextApplyExtensions
 * @property {(recognizer: Recognizer) => CssNode} TailwindThemeKey - Parses the key of the theme function.
 * @property {() => CssNode} TailwindUtilityClass - Parses a Tailwind utility class.
 * @property {() => Identifier} Identifier - Parses an identifier.
 *
 * @typedef {CssNodeCommon & { name: Identifier, variant: Identifier | null }} TailwindUtilityClassNode
 *
 * @typedef {ParserContext & TailwindParserContextApplyExtensions} TailwindParserApplyContext
 */

//-----------------------------------------------------------------------------
// Exports
//-----------------------------------------------------------------------------

/**
 * Name of the Tailwind utility class node.
 * @type {string}
 */
export const name = "TailwindUtilityClass";

/**
 * Structure of the Tailwind theme key node.
 * @type {NodeSyntaxConfig["structure"]}
 */
export const structure = {
	name: ["Identifier"],
	variant: ["Identifier", null],
};

/**
 * Parses a utility class name. Handles both plain identifiers and the
 * arbitrary value shorthand with parentheses, such as `max-w-(--my-width)`,
 * which is tokenized as a function token.
 * @param {TailwindParserApplyContext} parser
 * @returns {Identifier}
 */
function parseClassName(parser) {
	if (parser.tokenType !== tokenTypes.Function) {
		const start = parser.tokenStart;
		const end = parser.tokenEnd;
		const identifier = parser.Identifier();

		if (
			parser.tokenType === tokenTypes.Number &&
			parser.tokenStart === end &&
			parser.source[parser.tokenStart] === "."
		) {
			identifier.name += parser.source.slice(
				parser.tokenStart,
				parser.tokenEnd,
			);
			identifier.loc = parser.getLocation(start, parser.tokenEnd);
			parser.next();
		}

		return identifier;
	}

	const start = parser.tokenStart;
	let depth = 0;

	do {
		if (
			parser.tokenType === tokenTypes.Function ||
			parser.tokenType === tokenTypes.LeftParenthesis
		) {
			depth++;
		} else if (parser.tokenType === tokenTypes.RightParenthesis) {
			depth--;
		}

		parser.next();
	} while (depth > 0 && parser.tokenType !== tokenTypes.EOF);

	if (depth > 0) {
		parser.error("')' is expected", parser.tokenStart);
	}

	return {
		type: "Identifier",
		loc: parser.getLocation(start, parser.tokenStart),
		name: parser.source.slice(start, parser.tokenStart),
	};
}

/**
 * Parse method for Tailwind theme key node.
 * Handles Tailwind functions such as theme(colors.gray.900/75%) and theme(spacing[2.5]).
 * @this {TailwindParserApplyContext}
 * @type {NodeSyntaxConfig<TailwindUtilityClassNode>["parse"]}
 */
export function parse() {
	this.skipSC();
	const start = this.tokenStart;

	/** @returns {Identifier} */
	const parseClassOrVariant = () => {
		if (
			this.tokenType !== tokenTypes.Dimension &&
			this.tokenType !== tokenTypes.LeftSquareBracket &&
			!this.isDelim(ASTERISK)
		) {
			const className = parseClassName(this);
			if (this.tokenType === tokenTypes.LeftSquareBracket) {
				const bracketStart = this.tokenStart;
				let depth = 0;

				do {
					if (this.tokenType === tokenTypes.LeftSquareBracket) {
						depth++;
					} else if (
						this.tokenType === tokenTypes.RightSquareBracket
					) {
						depth--;
					}

					this.next();
				} while (depth > 0 && this.tokenType !== tokenTypes.EOF);

				className.name += this.source.slice(
					bracketStart,
					this.tokenStart,
				);
			}
			return className;
		}

		const variantStart = this.tokenStart;

		if (this.tokenType === tokenTypes.LeftSquareBracket) {
			let depth = 0;
			do {
				if (this.tokenType === tokenTypes.LeftSquareBracket) {
					depth++;
				} else if (this.tokenType === tokenTypes.RightSquareBracket) {
					depth--;
				}
				this.next();
			} while (depth > 0 && this.tokenType !== tokenTypes.EOF);
		} else {
			const isWildcard = this.isDelim(ASTERISK);
			this.next();
			if (isWildcard && this.isDelim(ASTERISK)) {
				this.next();
			}
		}

		/** @type {Identifier} */
		const variant = {
			type: "Identifier",
			loc: this.getLocation(variantStart, this.tokenStart),
			name: this.source.slice(variantStart, this.tokenStart),
		};

		if (this.tokenType !== tokenTypes.Colon) {
			this.error("Colon is expected after variant", 0);
		}

		return variant;
	};

	let className = parseClassOrVariant();
	// if next character is a :, then it's a variant
	/** @type {Identifier | null} */
	let variant = null;
	while (this.tokenType === tokenTypes.Colon) {
		this.next();
		if (variant) {
			variant.name += `:${className.name}`;
		} else {
			variant = className;
		}
		className = parseClassOrVariant();
	}

	// Handle slash notation for opacity (e.g., bg-red-500/50 or hover:bg-red-500/50)
	// Only try to parse slash if we see one
	if (this.isDelim(SOLIDUS)) {
		this.next(); // consume the '/'

		if (this.tokenType === tokenTypes.Ident) {
			const opacityValue = this.Identifier();
			className = {
				...className,
				name: className.name + "/" + opacityValue.name,
			};
		} else if (this.tokenType === tokenTypes.Number) {
			const opacityValue = this.source.slice(
				this.tokenStart,
				this.tokenEnd,
			);
			this.next(); // consume the number token
			className = {
				...className,
				name: className.name + "/" + opacityValue,
			};
		}
		// If we can't parse after /, don't throw an error, just continue
		// This will leave tokens unconsumed which should cause a parse error naturally
	}

	return {
		type: name,
		loc: this.getLocation(start, this.tokenStart),
		name: className,
		variant,
	};
}

/**
 * Generate method for Tailwind theme key node.
 * @type {NodeSyntaxConfig<TailwindUtilityClassNode>["generate"]}
 */
export function generate(node) {
	if (node.variant) {
		// @ts-ignore
		this.token(tokenTypes.Ident, node.variant.name);
		// @ts-ignore
		this.token(tokenTypes.Colon, ":");
	}

	// @ts-ignore
	this.token(tokenTypes.Ident, node.name.name);
}
