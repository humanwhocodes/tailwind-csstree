/**
 * @fileoverview Tests for the Tailwind 4 Syntax.
 * @author Nicholas C. Zakas
 */

//-----------------------------------------------------------------------------
// Imports
//-----------------------------------------------------------------------------

import assert from "node:assert";
import { tailwind4 } from "../src/tailwind4.js";
import { fork, walk } from "@eslint/css-tree";
import fs from "node:fs/promises";
import { createThemeFunctionTests } from "./helpers/theme-function-tests.js";

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

const filename = "./tests/fixtures/tailwind4.css";

//-----------------------------------------------------------------------------
// Tests
//-----------------------------------------------------------------------------

describe("Tailwind 4", function () {
	let parse, toPlainObject, lexer;
	beforeEach(() => {
		({ parse, toPlainObject, lexer } = fork(tailwind4));
	});

	it("tests that tailwind4 is a valid SyntaxExtension", () => {
		parse("a { color: var(--foo); }");
	});

	createThemeFunctionTests(fork(tailwind4));

	describe("@import", () => {
		describe("Parsing", () => {
			it("should parse @import", () => {
				const tree = toPlainObject(parse("@import 'tailwindcss';"));
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										type: "String",
										value: "tailwindcss",
										loc: null,
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with prefix()", () => {
				const tree = toPlainObject(
					parse("@import 'tailwindcss' prefix(tw);"),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										type: "String",
										value: "tailwindcss",
										loc: null,
									},
									{
										type: "Function",
										name: "prefix",
										children: [
											{
												type: "Identifier",
												name: "tw",
												loc: null,
											},
										],
										loc: null,
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with source()", () => {
				const tree = toPlainObject(
					parse("@import 'tailwindcss' source('..');"),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										type: "String",
										value: "tailwindcss",
										loc: null,
									},
									{
										type: "Function",
										name: "source",
										children: [
											{
												type: "String",
												value: "..",
												loc: null,
											},
										],
										loc: null,
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with source(none)", () => {
				const tree = toPlainObject(
					parse("@import 'tailwindcss' source(none);"),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										type: "String",
										value: "tailwindcss",
										loc: null,
									},
									{
										type: "Function",
										name: "source",
										children: [
											{
												type: "Identifier",
												name: "none",
												loc: null,
											},
										],
										loc: null,
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with source and prefix", () => {
				const tree = toPlainObject(
					parse("@import 'tailwindcss' source(none) prefix(tw);"),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										type: "String",
										value: "tailwindcss",
										loc: null,
									},
									{
										type: "Function",
										name: "source",
										children: [
											{
												type: "Identifier",
												name: "none",
												loc: null,
											},
										],
										loc: null,
									},
									{
										type: "Function",
										name: "prefix",
										children: [
											{
												type: "Identifier",
												name: "tw",
												loc: null,
											},
										],
										loc: null,
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with source, prefix and layer", () => {
				const tree = toPlainObject(
					parse(
						'@import "tailwindcss/utilities.css" source(none) prefix(tw) layer(utilities);',
					),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										type: "String",
										value: "tailwindcss/utilities.css",
										loc: null,
									},
									{
										type: "Function",
										name: "source",
										children: [
											{
												type: "Identifier",
												name: "none",
												loc: null,
											},
										],
										loc: null,
									},
									{
										type: "Function",
										name: "prefix",
										children: [
											{
												type: "Identifier",
												name: "tw",
												loc: null,
											},
										],
										loc: null,
									},
									{
										type: "Function",
										name: "layer",
										children: [
											{
												type: "Layer",
												name: "utilities",
												loc: null,
											},
										],
										loc: null,
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with layer", () => {
				const tree = toPlainObject(parse('@import "./foo.css" layer;'));
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								children: [
									{
										loc: null,
										type: "String",
										value: "./foo.css",
									},
									{
										loc: null,
										name: "layer",
										type: "Identifier",
									},
								],
								loc: null,
								type: "AtrulePrelude",
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with layer()", () => {
				const tree = toPlainObject(
					parse('@import "./foo.css" layer(utilities);'),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								children: [
									{
										loc: null,
										type: "String",
										value: "./foo.css",
									},
									{
										children: [
											{
												loc: null,
												name: "utilities",
												type: "Layer",
											},
										],
										loc: null,
										name: "layer",
										type: "Function",
									},
								],
								loc: null,
								type: "AtrulePrelude",
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with media query list", () => {
				const tree = toPlainObject(
					parse('@import url("bluish.css") print, screen;'),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								children: [
									{
										loc: null,
										type: "Url",
										value: "bluish.css",
									},
									{
										children: [
											{
												condition: null,
												loc: null,
												mediaType: "print",
												modifier: null,
												type: "MediaQuery",
											},
											{
												condition: null,
												loc: null,
												mediaType: "screen",
												modifier: null,
												type: "MediaQuery",
											},
										],
										loc: null,
										type: "MediaQueryList",
									},
								],
								loc: null,
								type: "AtrulePrelude",
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @import with complex media query", () => {
				const tree = toPlainObject(
					parse(
						'@import url("landscape.css") screen and (orientation: landscape);',
					),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "import",
							prelude: {
								children: [
									{
										loc: null,
										type: "Url",
										value: "landscape.css",
									},
									{
										children: [
											{
												condition: {
													children: [
														{
															kind: "media",
															loc: null,
															name: "orientation",
															type: "Feature",
															value: {
																loc: null,
																name: "landscape",
																type: "Identifier",
															},
														},
													],
													kind: "media",
													loc: null,
													type: "Condition",
												},
												loc: null,
												mediaType: "screen",
												modifier: null,
												type: "MediaQuery",
											},
										],
										loc: null,
										type: "MediaQueryList",
									},
								],
								loc: null,
								type: "AtrulePrelude",
							},
							block: null,
							loc: null,
						},
					],
				});
			});
		});

		describe("Validation", () => {
			[
				"@import 'tailwindcss';",
				"@import url('test.css');",
				"@import 'tailwindcss' prefix(tw);",
				"@import 'tailwindcss' source('..');",
				"@import 'tailwindcss' source(none);",
				"@import 'tailwindcss' source(none) prefix(tw);",
				'@import "tailwindcss/utilities.css" source(none) prefix(tw) layer(utilities);',
				'@import "./foo.css" layer;',
				'@import "./foo.css" layer(utilities);',
				'@import url("bluish.css") print, screen;',
				'@import url("landscape.css") screen and (orientation: landscape);',
			].forEach(prelude => {
				it("should allow valid prelude", () => {
					const tree = toPlainObject(parse(prelude));
					const { error } = lexer.matchAtrulePrelude(
						"import",
						tree.children[0].prelude,
					);
					assert.equal(error, null);
				});
			});

			[
				"@import 'foo' 'bar';",
				"@import 'tailwindcss' print, screen prefix(tw);",
				'@import url("landscape.css") screen and (orientation: landscape) layer(base);',
				// todo: fail with these
				// "@import 'tailwindcss' prefix(foo) prefix(bar);",
				// "@import 'tailwindcss' prefix('foo');",
				// "@import 'tailwindcss' prefix();",
				// "@import 'tailwindcss' prefix;",
				// "@import 'tailwindcss' source(foo);",
				// "@import 'tailwindcss' source;",
			].forEach(prelude => {
				it("should fail with invalid prelude", () => {
					const tree = toPlainObject(parse(prelude));
					const { error } = lexer.matchAtrulePrelude(
						"import",
						tree.children[0].prelude,
					);
					assert.notEqual(error, null);
				});
			});
		});
	});

	describe("@config", () => {
		it("should parse @config with a string value", () => {
			const tree = toPlainObject(parse("@config 'tailwind.config.js';"));
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "config",
						prelude: {
							type: "AtrulePrelude",
							loc: null,
							children: [
								{
									type: "String",
									value: "tailwind.config.js",
									loc: null,
								},
							],
						},
						block: null,
						loc: null,
					},
				],
			});
		});
	});

	describe("@plugin", () => {
		it("should parse @plugin with a string value", () => {
			const tree = toPlainObject(
				parse("@plugin 'tailwindcss/typography';"),
			);
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "plugin",
						prelude: {
							type: "AtrulePrelude",
							loc: null,
							children: [
								{
									type: "String",
									value: "tailwindcss/typography",
									loc: null,
								},
							],
						},
						block: null,
						loc: null,
					},
				],
			});
		});

		it("should parse @plugin with a block containing plugin-specific properties", () => {
			const tree = toPlainObject(
				parse(
					'@plugin "daisyui" { themes: light --default, dark --prefersdark; }',
				),
			);
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "plugin",
						prelude: {
							type: "AtrulePrelude",
							loc: null,
							children: [
								{
									type: "String",
									value: "daisyui",
									loc: null,
								},
							],
						},
						block: {
							type: "Block",
							loc: null,
							children: [
								{
									type: "Raw",
									value: " themes: light --default, dark --prefersdark;",
									loc: null,
								},
							],
						},
						loc: null,
					},
				],
			});
		});
	});

	describe("@theme", () => {
		it("should parse @theme with inline prelude", () => {
			const tree = toPlainObject(
				parse("@theme inline { --color-primary: #ff0000; }"),
			);
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "theme",
						prelude: {
							type: "AtrulePrelude",
							loc: null,
							children: [
								{
									type: "Identifier",
									name: "inline",
									loc: null,
								},
							],
						},
						block: {
							type: "Block",
							loc: null,
							children: [
								{
									type: "Declaration",
									loc: null,
									property: "--color-primary",
									value: {
										type: "Raw",
										value: " #ff0000",
										loc: null,
									},
									important: false,
								},
							],
						},
						loc: null,
					},
				],
			});
		});

		it("should parse @theme with static prelude", () => {
			const tree = toPlainObject(
				parse("@theme static { --color-primary: #ff0000; }"),
			);
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "theme",
						prelude: {
							type: "AtrulePrelude",
							loc: null,
							children: [
								{
									type: "Identifier",
									name: "static",
									loc: null,
								},
							],
						},
						block: {
							type: "Block",
							loc: null,
							children: [
								{
									type: "Declaration",
									loc: null,
									property: "--color-primary",
									value: {
										type: "Raw",
										value: " #ff0000",
										loc: null,
									},
									important: false,
								},
							],
						},
						loc: null,
					},
				],
			});
		});

		describe("Validation", () => {
			[
				"@theme { --color-primary: #ff0000; }",
				"@theme inline { --color-primary: #ff0000; }",
				"@theme static { --color-primary: #ff0000; }",
			].forEach(prelude => {
				it(`should allow valid prelude: ${prelude}`, () => {
					const tree = toPlainObject(parse(prelude));
					const { error } = lexer.matchAtrulePrelude(
						"theme",
						tree.children[0].prelude,
					);
					assert.equal(error, null);
				});
			});

			[
				"@theme colors { --color-primary: #ff0000; }",
				"@theme inline static { --color-primary: #ff0000; }",
				"@theme static inline { --color-primary: #ff0000; }",
			].forEach(prelude => {
				it(`should fail with invalid prelude: ${prelude}`, () => {
					const tree = toPlainObject(parse(prelude));
					const { error } = lexer.matchAtrulePrelude(
						"theme",
						tree.children[0].prelude,
					);
					assert.notEqual(error, null);
				});
			});
		});

		it("should parse @theme wildcard custom property reset", () => {
			const tree = toPlainObject(parse("@theme { --color-*: initial; }"));
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "theme",
						prelude: null,
						block: {
							type: "Block",
							loc: null,
							children: [
								{
									type: "Declaration",
									loc: null,
									property: "--color-*",
									value: {
										type: "Raw",
										value: " initial",
										loc: null,
									},
									important: false,
								},
							],
						},
						loc: null,
					},
				],
			});
		});

		it("should parse @keyframes inside @theme", () => {
			const errors = [];
			const tree = toPlainObject(
				parse(
					`
					@theme {
						--animate-fade: fade 1s;

						@keyframes fade {
							from {
								opacity: 0;
							}
							50% {
								opacity: 0.5;
							}
							to {
								opacity: 1;
							}
						}
						--color-*: initial;
					}
				`,
					{
						onParseError(error) {
							errors.push(error.message);
						},
					},
				),
			);
			const children = tree.children[0].block.children;

			assert.deepStrictEqual(errors, []);
			assert.equal(children[0].type, "Declaration");
			assert.equal(children[0].property, "--animate-fade");
			assert.equal(children[1].type, "Atrule");
			assert.equal(children[1].name, "keyframes");
			assert.deepStrictEqual(
				children[1].block.children.map(rule => rule.type),
				["Rule", "Rule", "Rule"],
			);
			assert.deepStrictEqual(
				children[1].block.children.map(
					rule => rule.block.children[0].property,
				),
				["opacity", "opacity", "opacity"],
			);
			assert.equal(children[2].type, "Declaration");
			assert.equal(children[2].property, "--color-*");
		});

		it("should preserve keyframe steps in different contexts", () => {
			const { generate } = fork(tailwind4);
			[
				"@theme{@keyframes fade{from{opacity:0}50%{opacity:.5}to{opacity:1}}--color-*: initial}",
				"@keyframes fade{from{opacity:0}50%{opacity:.5}to{opacity:1}}",
				"a{@keyframes fade{from{opacity:0}50%{opacity:.5}to{opacity:1}}}",
			].forEach(css => {
				const errors = [];
				const tree = parse(css, {
					onParseError(error) {
						errors.push(error.message);
					},
				});

				assert.deepStrictEqual(errors, []);
				assert.equal(generate(tree), css);
			});
		});
	});

	describe("@source", () => {
		describe("Parsing", () => {
			it("should parse @source", () => {
				const tree = toPlainObject(
					parse("@source '../node_modules/@acmecorp/ui-lib';"),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "source",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										type: "String",
										value: "../node_modules/@acmecorp/ui-lib",
										loc: null,
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @source not", () => {
				const tree = toPlainObject(
					parse('@source not "../src/components/legacy";'),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "source",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										type: "Identifier",
										name: "not",
										loc: null,
									},
									{
										type: "String",
										value: "../src/components/legacy",
										loc: null,
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @source inline()", () => {
				const tree = toPlainObject(
					parse(
						"@source inline('{hover:,}bg-red-{50,{100..900..100},950}');",
					),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "source",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										children: [
											{
												loc: null,
												type: "String",
												value: "{hover:,}bg-red-{50,{100..900..100},950}",
											},
										],
										loc: null,
										name: "inline",
										type: "Function",
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});

			it("should parse @source not inline()", () => {
				const tree = toPlainObject(
					parse('@source not inline("container");'),
				);
				assert.deepStrictEqual(tree, {
					type: "StyleSheet",
					loc: null,
					children: [
						{
							type: "Atrule",
							name: "source",
							prelude: {
								type: "AtrulePrelude",
								loc: null,
								children: [
									{
										loc: null,
										name: "not",
										type: "Identifier",
									},
									{
										children: [
											{
												loc: null,
												type: "String",
												value: "container",
											},
										],
										loc: null,
										name: "inline",
										type: "Function",
									},
								],
							},
							block: null,
							loc: null,
						},
					],
				});
			});
		});

		describe("Validation", () => {
			[
				"@source '../foo';",
				'@source not "./bar";',
				"@source inline('container');",
				"@source not inline('container');",
			].forEach(prelude => {
				it("should allow valid prelude", () => {
					const tree = toPlainObject(parse(prelude));
					const { error } = lexer.matchAtrulePrelude(
						"source",
						tree.children[0].prelude,
					);
					assert.equal(error, null);
				});
			});

			[
				"@source foo;",
				"@source 10;",
				"@source foo 'bar';",
				"@source foo inline('bar');",
				"@source not inline('bar') 'baz';",
				"@source foo('bar');",
			].forEach(prelude => {
				it("should fail with invalid prelude", () => {
					const tree = toPlainObject(parse(prelude));
					const { error } = lexer.matchAtrulePrelude(
						"source",
						tree.children[0].prelude,
					);
					assert.notEqual(error, null);
				});
			});
		});
	});

	describe("@utility", () => {
		it("should parse @utility with a valid prelude", () => {
			const tree = toPlainObject(
				parse(
					"@utility font-mono { font-feature-numeric: tabular-nums; }",
				),
			);
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "utility",
						prelude: {
							type: "AtrulePrelude",
							loc: null,
							children: [
								{
									type: "Identifier",
									name: "font-mono",
									loc: null,
								},
							],
						},
						block: {
							type: "Block",
							loc: null,
							children: [
								{
									type: "Declaration",
									loc: null,
									property: "font-feature-numeric",
									value: {
										type: "Value",
										children: [
											{
												type: "Identifier",
												name: "tabular-nums",
												loc: null,
											},
										],
										loc: null,
									},
									important: false,
								},
							],
						},
						loc: null,
					},
				],
			});
		});

		describe("Validation", () => {
			[
				"@utility font-mono {}",
				"@utility name-* {}",
				"@utility tab-* {}",
			].forEach(css => {
				it(`should allow ${css}`, () => {
					const tree = parse(css);
					const { error } = lexer.matchAtrulePrelude(
						"utility",
						tree.children.first.prelude,
					);
					assert.equal(error, null);
				});
			});

			[
				"@utility * {}",
				"@utility tab-** {}",
				"@utility tab-* extra {}",
			].forEach(css => {
				it(`should reject ${css}`, () => {
					const tree = parse(css);
					const { error } = lexer.matchAtrulePrelude(
						"utility",
						tree.children.first.prelude,
					);
					assert.notEqual(error, null);
				});
			});
		});

		it("should parse declarations before a nested rule as declarations, not as part of the selector", () => {
			const tree = toPlainObject(
				parse("@utility sf { color: red; & span { color: blue; } }"),
			);
			const block = tree.children[0].block;

			assert.equal(block.children.length, 2);
			assert.equal(block.children[0].type, "Declaration");
			assert.equal(block.children[0].property, "color");
			assert.equal(block.children[1].type, "Rule");
			assert.deepStrictEqual(
				block.children[1].prelude.children[0].children.map(
					child => child.type,
				),
				["NestingSelector", "Combinator", "TypeSelector"],
			);
		});

		it("should validate CSS-wide keywords in descriptors", () => {
			const tree = parse("@utility display-unset { display: unset; }");
			const declaration = tree.children.first.block.children.first;
			const { error } = lexer.matchAtruleDescriptor(
				"utility",
				declaration.property,
				declaration.value,
			);

			assert.strictEqual(error, null);
		});
	});

	describe("@variant", () => {
		it("should parse @variant with a valid prelude", () => {
			const tree = toPlainObject(
				parse("@variant hover { .example { color: blue; } }"),
			);
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "variant",
						prelude: {
							type: "AtrulePrelude",
							loc: null,
							children: [
								{
									type: "Identifier",
									name: "hover",
									loc: null,
								},
							],
						},
						block: {
							type: "Block",
							loc: null,
							children: [
								{
									type: "Rule",
									loc: null,
									prelude: {
										type: "SelectorList",
										loc: null,
										children: [
											{
												type: "Selector",
												loc: null,
												children: [
													{
														type: "ClassSelector",
														name: "example",
														loc: null,
													},
												],
											},
										],
									},
									block: {
										type: "Block",
										loc: null,
										children: [
											{
												type: "Declaration",
												loc: null,
												property: "color",
												value: {
													type: "Value",
													children: [
														{
															type: "Identifier",
															name: "blue",
															loc: null,
														},
													],
													loc: null,
												},
												important: false,
											},
										],
									},
								},
							],
						},
						loc: null,
					},
				],
			});
		});

		it("should parse declarations before a nested rule as declarations, not as part of the selector", () => {
			const tree = toPlainObject(
				parse("@variant hover { color: red; & span { color: blue; } }"),
			);
			const block = tree.children[0].block;

			assert.equal(block.children.length, 2);
			assert.equal(block.children[0].type, "Declaration");
			assert.equal(block.children[0].property, "color");
			assert.equal(block.children[1].type, "Rule");
			assert.deepStrictEqual(
				block.children[1].prelude.children[0].children.map(
					child => child.type,
				),
				["NestingSelector", "Combinator", "TypeSelector"],
			);
		});

		it("should validate CSS-wide keywords in descriptors", () => {
			const tree = parse("@variant hover { display: unset; }");
			const declaration = tree.children.first.block.children.first;
			const { error } = lexer.matchAtruleDescriptor(
				"variant",
				declaration.property,
				declaration.value,
			);

			assert.strictEqual(error, null);
		});
	});

	describe("@custom-variant", () => {
		it("should parse @custom-variant with an inline selector list", () => {
			const tree = toPlainObject(
				parse(
					"@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));",
				),
			);
			const atrule = tree.children[0];

			assert.equal(atrule.type, "Atrule");
			assert.equal(atrule.name, "custom-variant");
			assert.equal(atrule.block, null);
			assert.equal(atrule.prelude.type, "AtrulePrelude");
			assert.equal(atrule.prelude.children.length, 2);
			assert.equal(
				atrule.prelude.children[1].value,
				"(&:where([data-theme=dark], [data-theme=dark] *))",
			);
		});

		it("should parse @custom-variant with a block body using @slot", () => {
			const tree = toPlainObject(
				parse(
					'@custom-variant theme-midnight { &:where([data-theme="midnight"] *) { @slot; } }',
				),
			);
			const atrule = tree.children[0];

			assert.equal(atrule.type, "Atrule");
			assert.equal(atrule.name, "custom-variant");
			assert.equal(atrule.prelude.type, "AtrulePrelude");
			assert.equal(atrule.prelude.children[0].name, "theme-midnight");
			assert.equal(atrule.block.children[0].type, "Rule");
			assert.equal(
				atrule.block.children[0].block.children[0].name,
				"slot",
			);
		});

		it("should parse @custom-variant with a single inline selector", () => {
			const tree = toPlainObject(
				parse(
					'@custom-variant theme-midnight (&:where([data-theme="midnight"] *));',
				),
			);
			const atrule = tree.children[0];

			assert.equal(atrule.type, "Atrule");
			assert.equal(atrule.name, "custom-variant");
			assert.equal(atrule.block, null);
			assert.equal(atrule.prelude.type, "AtrulePrelude");
			assert.equal(atrule.prelude.children.length, 2);
			assert.equal(
				atrule.prelude.children[1].value,
				'(&:where([data-theme="midnight"] *))',
			);
		});

		it("should parse @custom-variant with nested at-rules in a block body", () => {
			const tree = toPlainObject(
				parse(
					"@custom-variant any-hover { @media (any-hover: hover) { &:hover { @slot; } } }",
				),
			);
			const atrule = tree.children[0];

			assert.equal(atrule.type, "Atrule");
			assert.equal(atrule.name, "custom-variant");
			assert.equal(atrule.prelude.type, "AtrulePrelude");
			assert.equal(atrule.prelude.children[0].name, "any-hover");
			assert.equal(atrule.block.children[0].name, "media");
			assert.equal(
				atrule.block.children[0].block.children[0].type,
				"Rule",
			);
		});

		describe("Validation", () => {
			[
				"@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));",
				'@custom-variant theme-midnight { &:where([data-theme="midnight"] *) { @slot; } }',
				'@custom-variant theme-midnight (&:where([data-theme="midnight"] *));',
				"@custom-variant any-hover { @media (any-hover: hover) { &:hover { @slot; } } }",
			].forEach(cssRule => {
				it(`should allow valid prelude: ${cssRule}`, () => {
					const tree = toPlainObject(parse(cssRule));
					const { error } = lexer.matchAtrulePrelude(
						"custom-variant",
						tree.children[0].prelude,
					);
					assert.equal(error, null);
				});
			});
		});
	});

	describe("@apply", () => {
		it("should parse bracketed variants before arbitrary utilities", () => {
			const { generate } = fork(tailwind4);
			for (const [variant, name] of [
				["data-[x=false]", "grid-rows-[0fr]"],
				["data-[x]", "grid-rows-[0fr]"],
				["hover:data-[x=false]:focus", "grid-rows-[0fr]!"],
				["data-[state=[open]]", "grid"],
			]) {
				const css = `.example { @apply ${variant}:${name}; }`;
				const errors = [];
				const result = parse(css, {
					positions: true,
					onParseError(error) {
						errors.push(error.message);
					},
				});
				assert.deepStrictEqual(errors, [], css);
				const prelude =
					result.children.first.block.children.first.prelude;
				const utility = prelude.children.first;
				assert.equal(utility.type, "TailwindUtilityClass");
				assert.equal(utility.variant.name, variant);
				assert.equal(utility.name.name, name);
				assert.equal(
					lexer.matchAtrulePrelude("apply", prelude).error,
					null,
				);
				assert.equal(
					generate(result),
					`.example{@apply ${variant}:${name};}`,
				);
			}
		});

		it("should parse decimal utilities with variants and important modifiers", () => {
			const { generate } = fork(tailwind4);
			for (const utility of [
				"px-3.5",
				"py-2.5",
				"bottom-7.5",
				"hover:px-3.5",
				"px-3.5!",
				"!px-3.5",
				"hover:px-3.5!",
				"px-3.5/50",
				"hover:px-3.5/50",
			]) {
				const errors = [];
				const result = parse(`a { @apply ${utility}; }`, {
					onParseError(error) {
						errors.push(error.message);
					},
				});
				assert.equal(
					lexer.matchAtrulePrelude(
						"apply",
						result.children.first.block.children.first.prelude,
					).error,
					null,
				);
				const atrule =
					toPlainObject(result).children[0].block.children[0];
				assert.deepStrictEqual(errors, [], utility);
				assert.equal(atrule.prelude.children.length, 1);
				assert.equal(
					atrule.prelude.children[0].type,
					"TailwindUtilityClass",
				);
				assert.equal(
					atrule.prelude.children[0].name.name,
					utility.replace(/^hover:/, ""),
				);
				assert.equal(
					lexer.matchAtrulePrelude("apply", utility).error,
					null,
				);
				assert.equal(generate(result), `a{@apply ${utility};}`);
			}
		});

		it("should include decimal suffixes in identifier locations", () => {
			for (const utility of ["px-3.5", "hover:px-3.5"]) {
				const css = `a {\n  @apply ${utility};\n}`;
				const tree = parse(css, { positions: true });
				const identifier =
					tree.children.first.block.children.first.prelude.children
						.first.name;
				assert.equal(
					css.slice(
						identifier.loc.start.offset,
						identifier.loc.end.offset,
					),
					"px-3.5",
				);
				assert.equal(identifier.loc.end.line, 2);
				assert.equal(
					identifier.loc.end.column - identifier.loc.start.column,
					6,
				);
			}
		});

		it("should reject separated decimal suffixes in @apply validation", () => {
			for (const value of [
				"px-3 .5",
				"px-3\t.5",
				"hover:px-3\n.5",
				"px-3/**/.5",
				"px-3 .5/50",
			]) {
				assert.notEqual(
					lexer.matchAtrulePrelude("apply", value).error,
					null,
					value,
				);
			}
			assert.equal(
				lexer.matchAtrulePrelude("apply", "px-3 py-2").error,
				null,
			);
		});

		it("should parse variants that do not start with a letter", () => {
			const { generate } = fork(tailwind4);
			for (const variant of [
				"2xl",
				"*",
				"**",
				"[&>img]",
				"[&:is(img,[role=img])]",
				"2xl:hover",
				"dark:*",
				"dark:[&>img]",
			]) {
				assert.equal(
					lexer.matchAtrulePrelude("apply", `${variant}:underline!`)
						.error,
					null,
				);
				const errors = [];
				const result = parse(`a { @apply ${variant}:underline!; }`, {
					onParseError(error) {
						errors.push(error.message);
					},
				});
				const tree = toPlainObject(result);
				assert.deepStrictEqual(errors, []);
				const utility =
					tree.children[0].block.children[0].prelude.children[0];
				assert.equal(utility.type, "TailwindUtilityClass");
				assert.equal(utility.variant.name, variant);
				assert.equal(utility.name.name, "underline!");
				assert.equal(
					generate(result),
					`a{@apply ${variant}:underline!;}`,
				);
			}
		});

		it("should parse @apply with valid classes", () => {
			const tree = toPlainObject(
				parse(
					".example { @apply bg-red-500 text-white focus:ring-3 grid-cols-[200px_auto]; }",
				),
			);
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Rule",
						loc: null,
						prelude: {
							type: "SelectorList",
							loc: null,
							children: [
								{
									type: "Selector",
									loc: null,
									children: [
										{
											type: "ClassSelector",
											name: "example",
											loc: null,
										},
									],
								},
							],
						},
						block: {
							type: "Block",
							loc: null,
							children: [
								{
									type: "Atrule",
									name: "apply",
									prelude: {
										type: "AtrulePrelude",
										loc: null,
										children: [
											{
												type: "Identifier",
												name: "bg-red-500",
												loc: null,
											},
											{
												type: "Identifier",
												name: "text-white",
												loc: null,
											},
											{
												type: "TailwindUtilityClass",
												loc: null,
												variant: {
													type: "Identifier",
													name: "focus",
													loc: null,
												},
												name: {
													type: "Identifier",
													name: "ring-3",
													loc: null,
												},
											},
											{
												type: "TailwindUtilityClass",
												loc: null,
												variant: null,
												name: {
													type: "Identifier",
													name: "grid-cols-[200px_auto]",
													loc: null,
												},
											},
										],
									},
									block: null,
									loc: null,
								},
							],
						},
					},
				],
			});
		});

		it("should parse @apply with responsive condition variants", () => {
			assert.doesNotThrow(() => {
				parse(".example { @apply sm:grid; }");
			});
		});

		it("should parse @apply with stacked variants", () => {
			const errors = [];
			const nodes = [];
			const result = parse(
				"a { @apply dark:hover:underline tw:hover:underline; }",
				{
					onParseError(error) {
						errors.push(error.message);
					},
				},
			);

			walk(result, {
				enter(node) {
					nodes.push(node.type);
				},
			});

			assert.deepStrictEqual(errors, []);
			assert.ok(!nodes.includes("Raw"));
			assert.strictEqual(
				lexer.matchAtrulePrelude(
					"apply",
					"dark:hover:underline tw:hover:underline",
				).error,
				null,
			);
		});

		it("should parse @apply with slash notation for opacity modifiers", () => {
			const testCases = [
				"a { @apply outline-ring/50; }",
				"a { @apply bg-blue-500/30; }",
				"a { @apply border-gray-200/50; }",
				"a { @apply border-border outline-ring/50; }",
				"@layer base { * { @apply border-border outline-ring/50; } }",
			];

			testCases.forEach(testCase => {
				const errors = [];
				const nodes = [];
				const result = parse(testCase, {
					onParseError(error) {
						errors.push(error.message);
					},
				});

				walk(result, {
					enter(node) {
						nodes.push(node.type);
					},
				});

				assert.deepStrictEqual(errors, []);
				assert.ok(nodes.includes("AtrulePrelude"));
				assert.ok(!nodes.includes("Raw"));
			});
		});

		it("should parse @apply with variants and slash notation", () => {
			const testCases = [
				"a { @apply hover:bg-blue-500/50; }",
				"a { @apply focus:outline-ring/30; }",
				"a { @apply active:border-red-500/25; }",
			];

			testCases.forEach(testCase => {
				const errors = [];
				const nodes = [];
				const result = parse(testCase, {
					onParseError(error) {
						errors.push(error.message);
					},
				});

				walk(result, {
					enter(node) {
						nodes.push(node.type);
					},
				});

				assert.deepStrictEqual(errors, []);
				assert.ok(nodes.includes("AtrulePrelude"));
				assert.ok(!nodes.includes("Raw"));
			});
		});

		it("should parse @apply with square bracket arbitrary values", () => {
			const testCases = [
				"a { @apply grid-cols-[200px_auto]; }",
				"a { @apply hover:grid-cols-[200px_auto]; }",
			];

			testCases.forEach(testCase => {
				assert.doesNotThrow(() => {
					const result = parse(testCase);
					assert.ok(result, `Should parse: ${testCase}`);
				}, `Should not throw parsing errors for: ${testCase}`);
			});
		});

		it("should parse @apply with parenthesized arbitrary value shorthand", () => {
			const testCases = [
				[
					"a { @apply max-w-(--my-width); }",
					null,
					"max-w-(--my-width)",
				],
				[
					"a { @apply lg:max-w-(--my-width); }",
					"lg",
					"max-w-(--my-width)",
				],
				[
					"a { @apply lg:hover:max-w-(--my-width); }",
					"lg:hover",
					"max-w-(--my-width)",
				],
				[
					"a { @apply bg-(color:--my-color)/50; }",
					null,
					"bg-(color:--my-color)/50",
				],
				[
					"a { @apply !max-w-(--my-width); }",
					null,
					"!max-w-(--my-width)",
				],
				[
					"a { @apply max-w-(--my-width)!; }",
					null,
					"max-w-(--my-width)!",
				],
			];

			testCases.forEach(([testCase, variant, className]) => {
				const tree = toPlainObject(parse(testCase));
				const utilityClass =
					tree.children[0].block.children[0].prelude.children[0];

				assert.strictEqual(utilityClass.type, "TailwindUtilityClass");
				assert.strictEqual(utilityClass.variant?.name ?? null, variant);
				assert.strictEqual(utilityClass.name.name, className);
			});
		});

		it("should parse @apply with parenthesized arbitrary value shorthand followed by other utilities", () => {
			const tree = toPlainObject(
				parse("a { @apply max-w-(--my-width) flex; }"),
			);
			const children =
				tree.children[0].block.children[0].prelude.children;

			assert.deepStrictEqual(
				children.map(child => child.name.name ?? child.name),
				["max-w-(--my-width)", "flex"],
			);
		});

		it("should preserve separators before important utilities after parenthesized shorthand", () => {
			[" ", "/**/"].forEach(separator => {
				const tree = toPlainObject(
					parse(`a { @apply max-w-(--x)${separator}!mt-2; }`),
				);
				const children =
					tree.children[0].block.children[0].prelude.children;

				assert.deepStrictEqual(
					children.map(child => child.name.name ?? child.name),
					["max-w-(--x)", "!mt-2"],
				);
			});
		});

		it("should reject detached important modifiers after parenthesized shorthand", () => {
			[" ", "/**/"].forEach(separator => {
				const errors = [];
				parse(`a { @apply max-w-(--x)${separator}!; }`, {
					onParseError(error) {
						errors.push(error.message);
					},
				});
				assert.notDeepStrictEqual(errors, []);
			});
		});

		it("should reject @apply with unclosed parenthesized arbitrary value", () => {
			const errors = [];
			parse("a { @apply max-w-(--my-width; }", {
				onParseError(error) {
					errors.push(error.message);
				},
			});
			assert.notDeepStrictEqual(errors, []);
		});

		it("should parse @apply with important utility modifiers", () => {
			[
				"a { @apply !flex; }",
				"a { @apply flex!; }",
				"a { @apply !flex mt-2; }",
				"a { @apply flex! mt-2; }",
			].forEach(testCase => {
				assert.doesNotThrow(() => {
					parse(testCase);
				});
			});
		});

		it("should reject @apply with double important utility modifiers", () => {
			const errors = [];
			parse("a { @apply !flex!; }", {
				onParseError(error) {
					errors.push(error.message);
				},
			});
			assert.notDeepStrictEqual(errors, []);
		});

		it("should reject @apply with spaced ! important", () => {
			const errors = [];
			parse("a { @apply flex ! important; }", {
				onParseError(error) {
					errors.push(error.message);
				},
			});
			assert.notDeepStrictEqual(errors, []);
		});

		it("should reject @apply with detached trailing !", () => {
			const errors = [];
			parse("a { @apply flex !; }", {
				onParseError(error) {
					errors.push(error.message);
				},
			});
			assert.notDeepStrictEqual(errors, []);
		});

		it("should reject @apply with detached trailing ! before utility", () => {
			const errors = [];
			parse("a { @apply flex ! mt-2; }", {
				onParseError(error) {
					errors.push(error.message);
				},
			});
			assert.notDeepStrictEqual(errors, []);
		});

		it("should reject @apply utility!important without whitespace", () => {
			const errors = [];
			parse("a { @apply flex!important; }", {
				onParseError(error) {
					errors.push(error.message);
				},
			});
			assert.notDeepStrictEqual(errors, []);
		});

		it("should reject @apply suffixed utility without separator", () => {
			const errors = [];
			parse("a { @apply flex!mt-2; }", {
				onParseError(error) {
					errors.push(error.message);
				},
			});
			assert.notDeepStrictEqual(errors, []);
		});

		it("should parse the original issue CSS without errors", () => {
			const originalCSS = `
@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
            `;

			// The original issue was that this would throw:
			// "Parsing error: Semicolon or block is expected"
			// Now it should parse successfully
			assert.doesNotThrow(() => {
				const result = parse(originalCSS);
				assert.ok(result, "Should return a valid AST");
			}, "Should not throw parsing errors");
		});
	});

	describe("@reference", () => {
		it("should parse @reference with a valid prelude", () => {
			const tree = toPlainObject(
				parse("@reference colors { primary: #00ff00; }"),
			);
			assert.deepStrictEqual(tree, {
				type: "StyleSheet",
				loc: null,
				children: [
					{
						type: "Atrule",
						name: "reference",
						prelude: {
							type: "AtrulePrelude",
							loc: null,
							children: [
								{
									type: "Identifier",
									name: "colors",
									loc: null,
								},
							],
						},
						block: {
							type: "Block",
							loc: null,
							children: [
								{
									type: "Declaration",
									loc: null,
									property: "primary",
									value: {
										type: "Value",
										children: [
											{
												type: "Hash",
												value: "00ff00",
												loc: null,
											},
										],
										loc: null,
									},
									important: false,
								},
							],
						},
						loc: null,
					},
				],
			});
		});
	});

	describe("Validation", () => {
		describe("Type Validation", () => {
			[
				"--alpha(#000 / 50%)",
				"--alpha(white / 70%)",
				"--alpha(rgba(0, 0, 0, 0.5) / 1%)",
			].forEach(value => {
				it(`should validate type <tw-alpha> with ${value}`, () => {
					const tree = parse(value, { context: "value" });
					assert.strictEqual(
						lexer.matchType("tw-alpha", tree).error,
						null,
					);
				});

				it(`should validate type <tw-any-color> with ${value}`, () => {
					const tree = parse(value, { context: "value" });
					assert.strictEqual(
						lexer.matchType("tw-any-color", tree).error,
						null,
					);
				});
			});

			["--spacing(4)", "--spacing(12)", "--spacing(0.5)"].forEach(
				value => {
					it(`should validate type <tw-spacing> with ${value}`, () => {
						const tree = parse(value, { context: "value" });
						assert.strictEqual(
							lexer.matchType("tw-spacing", tree).error,
							null,
						);
					});

					it(`should validate type <tw-any-spacing> with ${value}`, () => {
						const tree = parse(value, { context: "value" });
						assert.strictEqual(
							lexer.matchType("tw-any-spacing", tree).error,
							null,
						);
					});
				},
			);
		});

		describe("Property Validation", () => {
			it("should validate margin: --spacing(4)", () => {
				const tree = toPlainObject(
					parse("a { margin: --spacing(4); }"),
				);
				const { error } = lexer.matchDeclaration(
					tree.children[0].block.children[0],
				);
				assert.strictEqual(error, null);
			});

			it("should validate color: --alpha(#000 / 50%)", () => {
				const tree = toPlainObject(
					parse("a { color: --alpha(#000 / 50%); }"),
				);
				const { error } = lexer.matchDeclaration(
					tree.children[0].block.children[0],
				);
				assert.strictEqual(error, null);
			});
		});
	});

	describe("Canonical Tailwind 4 File", () => {
		it("should parse a canonical Tailwind 4 file", async () => {
			const file = await fs.readFile(filename, "utf8");
			const tree = toPlainObject(parse(file));

			assert.strictEqual(tree.type, "StyleSheet");
		});
	});
});
