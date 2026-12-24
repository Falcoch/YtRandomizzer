const js = require("@eslint/js");
const globals = require("globals");

module.exports =
[
    { ignores: ["dist/"] },
    js.configs.recommended,
    {
        files: ["*.js"],
        languageOptions: { sourceType: "commonjs", globals: globals.node }
    },
    {
        files: ["public/**/*.js"],
        languageOptions:
        {
            sourceType: "script",
            // YT is loaded at runtime by the YouTube iframe API
            globals: { ...globals.browser, YT: "readonly" }
        }
    }
];
