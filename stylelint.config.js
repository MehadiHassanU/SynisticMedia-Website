export default {
  extends: ["stylelint-config-standard"],
  rules: {
    // Design tokens must be the only place hex colors appear.
    "color-no-hex": true,
    "selector-class-pattern": null,
    "custom-property-pattern": null,
    "keyframes-name-pattern": null,
    "media-feature-range-notation": null,
    "alpha-value-notation": null,
    "color-function-notation": null,
    "value-keyword-case": null,
    "declaration-block-no-redundant-longhand-properties": null,
    "property-no-vendor-prefix": null,
    "selector-no-vendor-prefix": null,
    "comment-empty-line-before": null,
    "comment-whitespace-inside": null,
    "declaration-empty-line-before": null,
    "rule-empty-line-before": null,
    "at-rule-no-unknown": null,
  },
  overrides: [
    {
      files: ["src/styles/tokens.css"],
      rules: {
        "color-no-hex": null,
      },
    },
  ],
};
