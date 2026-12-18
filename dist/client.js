window.__ModuleLoader__.load({id:"@ddraveller/smoother-dsh",factory(require){const module={exports:{}};
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// client-entry.js
var client_entry_exports = {};
__export(client_entry_exports, {
  apply: () => apply4
});
module.exports = __toCommonJS(client_entry_exports);

// modules/composer-sliders/client.js
var import_react3 = require("react");
var import_react_dom = require("react-dom");

// node_modules/lucide-react/dist/esm/createLucideIcon.js
var import_react2 = require("react");

// node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.js
var mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();

// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.js
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.js
var toCamelCase = (string) => string.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase()
);

// node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.js
var toPascalCase = (string) => {
  const camelCase = toCamelCase(string);
  return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};

// node_modules/lucide-react/dist/esm/Icon.js
var import_react = require("react");

// node_modules/lucide-react/dist/esm/defaultAttributes.js
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};

// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.js
var hasA11yProp = (props) => {
  for (const prop in props) {
    if (prop.startsWith("aria-") || prop === "role" || prop === "title") {
      return true;
    }
  }
  return false;
};

// node_modules/lucide-react/dist/esm/Icon.js
var Icon = (0, import_react.forwardRef)(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => (0, import_react.createElement)(
    "svg",
    {
      ref,
      ...defaultAttributes,
      width: size,
      height: size,
      stroke: color,
      strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
      className: mergeClasses("lucide", className),
      ...!children && !hasA11yProp(rest) && { "aria-hidden": "true" },
      ...rest
    },
    [
      ...iconNode.map(([tag2, attrs]) => (0, import_react.createElement)(tag2, attrs)),
      ...Array.isArray(children) ? children : [children]
    ]
  )
);

// node_modules/lucide-react/dist/esm/createLucideIcon.js
var createLucideIcon = (iconName, iconNode) => {
  const Component = (0, import_react2.forwardRef)(
    ({ className, ...props }, ref) => (0, import_react2.createElement)(Icon, {
      ref,
      iconNode,
      className: mergeClasses(
        `lucide-${toKebabCase(toPascalCase(iconName))}`,
        `lucide-${iconName}`,
        className
      ),
      ...props
    })
  );
  Component.displayName = toPascalCase(iconName);
  return Component;
};

// node_modules/lucide-react/dist/esm/icons/arrow-up-right.js
var __iconNode = [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }]
];
var ArrowUpRight = createLucideIcon("arrow-up-right", __iconNode);

// node_modules/lucide-react/dist/esm/icons/check.js
var __iconNode2 = [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]];
var Check = createLucideIcon("check", __iconNode2);

// node_modules/lucide-react/dist/esm/icons/chevron-down.js
var __iconNode3 = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]];
var ChevronDown = createLucideIcon("chevron-down", __iconNode3);

// node_modules/lucide-react/dist/esm/icons/chevron-left.js
var __iconNode4 = [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]];
var ChevronLeft = createLucideIcon("chevron-left", __iconNode4);

// node_modules/lucide-react/dist/esm/icons/chevron-right.js
var __iconNode5 = [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]];
var ChevronRight = createLucideIcon("chevron-right", __iconNode5);

// node_modules/lucide-react/dist/esm/icons/circle.js
var __iconNode6 = [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]];
var Circle = createLucideIcon("circle", __iconNode6);

// node_modules/lucide-react/dist/esm/icons/copy.js
var __iconNode7 = [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
];
var Copy = createLucideIcon("copy", __iconNode7);

// node_modules/lucide-react/dist/esm/icons/crop.js
var __iconNode8 = [
  ["path", { d: "M6 2v14a2 2 0 0 0 2 2h14", key: "ron5a4" }],
  ["path", { d: "M18 22V8a2 2 0 0 0-2-2H2", key: "7s9ehn" }]
];
var Crop = createLucideIcon("crop", __iconNode8);

// node_modules/lucide-react/dist/esm/icons/file-text.js
var __iconNode9 = [
  [
    "path",
    {
      d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
      key: "1oefj6"
    }
  ],
  ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
  ["path", { d: "M10 9H8", key: "b1mrlr" }],
  ["path", { d: "M16 13H8", key: "t4e002" }],
  ["path", { d: "M16 17H8", key: "z1uh3a" }]
];
var FileText = createLucideIcon("file-text", __iconNode9);

// node_modules/lucide-react/dist/esm/icons/grip-horizontal.js
var __iconNode10 = [
  ["circle", { cx: "12", cy: "9", r: "1", key: "124mty" }],
  ["circle", { cx: "19", cy: "9", r: "1", key: "1ruzo2" }],
  ["circle", { cx: "5", cy: "9", r: "1", key: "1a8b28" }],
  ["circle", { cx: "12", cy: "15", r: "1", key: "1e56xg" }],
  ["circle", { cx: "19", cy: "15", r: "1", key: "1a92ep" }],
  ["circle", { cx: "5", cy: "15", r: "1", key: "5r1jwy" }]
];
var GripHorizontal = createLucideIcon("grip-horizontal", __iconNode10);

// node_modules/lucide-react/dist/esm/icons/hand.js
var __iconNode11 = [
  ["path", { d: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2", key: "1fvzgz" }],
  ["path", { d: "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2", key: "1kc0my" }],
  ["path", { d: "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8", key: "10h0bg" }],
  [
    "path",
    {
      d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
      key: "1s1gnw"
    }
  ]
];
var Hand = createLucideIcon("hand", __iconNode11);

// node_modules/lucide-react/dist/esm/icons/image.js
var __iconNode12 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
];
var Image2 = createLucideIcon("image", __iconNode12);

// node_modules/lucide-react/dist/esm/icons/message-square-plus.js
var __iconNode13 = [
  [
    "path",
    {
      d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
      key: "18887p"
    }
  ],
  ["path", { d: "M12 8v6", key: "1ib9pf" }],
  ["path", { d: "M9 11h6", key: "1fldmi" }]
];
var MessageSquarePlus = createLucideIcon("message-square-plus", __iconNode13);

// node_modules/lucide-react/dist/esm/icons/minus.js
var __iconNode14 = [["path", { d: "M5 12h14", key: "1ays0h" }]];
var Minus = createLucideIcon("minus", __iconNode14);

// node_modules/lucide-react/dist/esm/icons/pencil.js
var __iconNode15 = [
  [
    "path",
    {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
      key: "1a8usu"
    }
  ],
  ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
];
var Pencil = createLucideIcon("pencil", __iconNode15);

// node_modules/lucide-react/dist/esm/icons/plus.js
var __iconNode16 = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
];
var Plus = createLucideIcon("plus", __iconNode16);

// node_modules/lucide-react/dist/esm/icons/refresh-cw.js
var __iconNode17 = [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
];
var RefreshCw = createLucideIcon("refresh-cw", __iconNode17);

// node_modules/lucide-react/dist/esm/icons/rotate-ccw.js
var __iconNode18 = [
  ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
];
var RotateCcw = createLucideIcon("rotate-ccw", __iconNode18);

// node_modules/lucide-react/dist/esm/icons/slash.js
var __iconNode19 = [["path", { d: "M22 2 2 22", key: "y4kqgn" }]];
var Slash = createLucideIcon("slash", __iconNode19);

// node_modules/lucide-react/dist/esm/icons/square.js
var __iconNode20 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
];
var Square = createLucideIcon("square", __iconNode20);

// node_modules/lucide-react/dist/esm/icons/undo-2.js
var __iconNode21 = [
  ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
  ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11", key: "f3b9sd" }]
];
var Undo2 = createLucideIcon("undo-2", __iconNode21);

// node_modules/lucide-react/dist/esm/icons/x.js
var __iconNode22 = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
];
var X = createLucideIcon("x", __iconNode22);

// modules/composer-sliders/model-favorites.js
var collator = new Intl.Collator(void 0, { numeric: true, sensitivity: "base" });
function favoriteKey(provider, model) {
  return JSON.stringify([provider, model]);
}
function hasFavorite(favorites, provider, model) {
  const key = favoriteKey(provider, model);
  return favorites.some((entry) => favoriteKey(entry.provider, entry.model) === key);
}
function toggleFavorite(favorites, provider, model) {
  const key = favoriteKey(provider, model);
  if (hasFavorite(favorites, provider, model)) {
    return favorites.filter((entry) => favoriteKey(entry.provider, entry.model) !== key);
  }
  return [...favorites, { provider, model }];
}
function resolveFavorites(groups, favorites) {
  if (favorites.length === 0) return [];
  const wanted = new Set(favorites.map((entry) => favoriteKey(entry.provider, entry.model)));
  const rows = [];
  for (const group of groups) {
    for (const item of group.models) {
      if (wanted.has(favoriteKey(group.id, item.id))) rows.push({ group, item });
    }
  }
  return rows.sort((a, b) => collator.compare(a.item.name ?? "", b.item.name ?? ""));
}
function matchesQuery(value, query) {
  const needle = query.trim().toLocaleLowerCase();
  let index = 0;
  for (const character of value.toLocaleLowerCase()) if (character === needle[index]) index++;
  return index === needle.length;
}

// modules/composer-sliders/compaction-threshold.js
var isRatio = (value) => Number.isFinite(value) && value > 0 && value <= 1;
var isTokens = (value) => Number.isInteger(value) && value >= 0;
function pressureThreshold(window2, output, policy) {
  if (!isTokens(window2) || !isTokens(output) || policy?.auto !== true || !isRatio(policy.ratio) || !isTokens(policy.headroom) || policy.retainRatio === void 0 === (policy.retainTokens === void 0)) return null;
  const budget = window2 - output;
  const threshold = Math.floor(Math.min(window2 * policy.ratio, budget - policy.headroom));
  const retained = policy.retainRatio === void 0 ? policy.retainTokens : isRatio(policy.retainRatio) && policy.retainRatio < policy.ratio ? Math.floor(budget * policy.retainRatio) : null;
  return isTokens(retained) && retained < threshold ? threshold : null;
}

// modules/composer-sliders/client.js
var NS = "local-composer-sliders";
var SLOT = "conversation.input.model";
var LABEL = `${SLOT}.${NS}.label`;
var OPTIONS = `${SLOT}.${NS}.options`;
var messages = {
  en: {
    model: "Model",
    models: "Models",
    settings: "Model settings",
    select: "Select model",
    search: "Search models",
    back: "Back",
    none: "No matching models",
    loading: "Loading\u2026",
    retry: "Retry",
    context: "Total context window",
    output: "Max output tokens",
    threshold: "Compaction ratio",
    tokens: "{count} tokens",
    contextHelp: "The total window includes input and reserved output.",
    formulaRule: "Threshold = floor(min(window \xD7 ratio, window \u2212 reserved output \u2212 headroom)).",
    formula: "floor(min({window} \xD7 {ratio}, {window} \u2212 {output} \u2212 {headroom})) = {result}",
    nextHelp: "Changing the compaction ratio does not change the ratio in this session.",
    gatedHelp: "Another plugin turned native auto-compaction off, so this ratio is stored but not used; it applies once native compaction runs again.",
    estimate: "Estimated compaction trigger",
    activeSession: "Current session",
    nextSession: "New sessions",
    afterResume: "Once native compaction resumes",
    activeEstimate: "The current configuration triggers compaction at around {amount} of total input.",
    autoOff: "Auto-compaction is off",
    originalValue: "Original value: {value}",
    restoreField: "Restore original: {field}",
    exact: "Custom value",
    unavailable: "Unavailable",
    reasoning: "Reasoning",
    default: "Default",
    noReasoning: "Not supported",
    acceleration: "Acceleration tier",
    accelerationHelp: "Injects the selected value into the service_tier request body parameter. It takes effect only when the upstream provider supports it.",
    decrease: "Decrease by one step",
    increase: "Increase by one step",
    favorites: "Favorites",
    favorite: "Add to favorites",
    unfavorite: "Remove from favorites",
    team: "Agent Teams",
    teamInfo: "Coordinate multiple agents around a shared task board.",
    disableTitle: "Disable Agent Teams?",
    disableText: "Disabling Agent Teams stops shared task tools and team coordination in this conversation and may affect cache reuse.",
    cancel: "Cancel",
    disable: "Disable",
    failure: "Change could not be completed: {message}",
    teamRememberFailure: "Current session changed, but the new-session default could not be saved.",
    working: "Saving\u2026",
    account: "DeepSeek Account",
    readFailure: "Model budget unavailable: {message}"
  },
  zh: {
    model: "\u6A21\u578B",
    models: "\u6A21\u578B\u5217\u8868",
    settings: "\u6A21\u578B\u8BBE\u7F6E",
    select: "\u9009\u62E9\u6A21\u578B",
    search: "\u641C\u7D22\u6A21\u578B",
    back: "\u8FD4\u56DE",
    none: "\u6CA1\u6709\u5339\u914D\u7684\u6A21\u578B",
    loading: "\u52A0\u8F7D\u4E2D\u2026",
    retry: "\u91CD\u8BD5",
    context: "\u603B\u4E0A\u4E0B\u6587\u7A97\u53E3",
    output: "\u6700\u5927\u8F93\u51FA token",
    threshold: "\u538B\u7F29\u6BD4\u4F8B",
    tokens: "{count} \u4E2A token",
    contextHelp: "\u603B\u4E0A\u4E0B\u6587\u7A97\u53E3\u5305\u542B\u8F93\u5165\u548C\u9884\u7559\u8F93\u51FA\u3002",
    formulaRule: "\u9608\u503C = \u5411\u4E0B\u53D6\u6574\uFF08min(\u603B\u7A97\u53E3 \xD7 \u538B\u7F29\u6BD4\u4F8B, \u603B\u7A97\u53E3 \u2212 \u9884\u7559\u8F93\u51FA \u2212 \u5B89\u5168\u4F59\u91CF)\uFF09\u3002",
    formula: "\u230Amin({window} \xD7 {ratio}, {window} \u2212 {output} \u2212 {headroom})\u230B = {result}",
    nextHelp: "\u8C03\u6574\u538B\u7F29\u6BD4\u4F8B\u4E0D\u4F1A\u6539\u53D8\u5F53\u524D\u4F1A\u8BDD\u6B63\u5728\u4F7F\u7528\u7684\u6BD4\u4F8B\u3002",
    gatedHelp: "\u81EA\u52A8\u538B\u7F29\u5F53\u524D\u5DF2\u5173\u95ED\uFF1B\u6BD4\u4F8B\u4F1A\u88AB\u4FDD\u5B58\uFF0C\u5F85\u81EA\u52A8\u538B\u7F29\u91CD\u65B0\u542F\u7528\u540E\u751F\u6548\u3002",
    estimate: "\u9884\u8BA1\u538B\u7F29\u89E6\u53D1\u70B9",
    activeSession: "\u5F53\u524D\u4F1A\u8BDD",
    nextSession: "\u65B0\u4F1A\u8BDD",
    afterResume: "\u81EA\u52A8\u538B\u7F29\u6062\u590D\u540E",
    activeEstimate: "\u5F53\u524D\u914D\u7F6E\u5728\u7EA6 {amount} \u603B\u8F93\u5165\u65F6\u89E6\u53D1\u538B\u7F29",
    autoOff: "\u5DF2\u5173\u95ED\u81EA\u52A8\u538B\u7F29",
    originalValue: "\u539F\u59CB\u503C\uFF1A{value}",
    restoreField: "\u6062\u590D\u539F\u59CB\u503C\uFF1A{field}",
    exact: "\u81EA\u5B9A\u4E49\u503C",
    unavailable: "\u4E0D\u53EF\u7528",
    reasoning: "\u63A8\u7406\u7B49\u7EA7",
    default: "\u9ED8\u8BA4",
    noReasoning: "\u4E0D\u652F\u6301",
    acceleration: "\u52A0\u901F\u6863\u4F4D",
    accelerationHelp: "\u5C06\u5728\u8BF7\u6C42\u4F53\u7684 service_tier \u53C2\u6570\u4E2D\u6CE8\u5165\u76F8\u5E94\u7684\u503C\uFF0C\u8BE5\u53C2\u6570\u9700\u8981\u4E0A\u6E38\u670D\u52A1\u5546\u652F\u6301\u624D\u80FD\u751F\u6548\u3002",
    decrease: "\u51CF\u5C11\u4E00\u6863",
    increase: "\u589E\u52A0\u4E00\u6863",
    favorites: "\u6536\u85CF",
    favorite: "\u6536\u85CF",
    unfavorite: "\u53D6\u6D88\u6536\u85CF",
    team: "\u667A\u80FD\u4F53\u56E2\u961F\u534F\u4F5C",
    teamInfo: "\u4F7F\u7528\u5171\u4EAB\u4EFB\u52A1\u677F\u534F\u8C03\u591A\u4E2A\u667A\u80FD\u4F53\u7684\u5206\u5DE5\u548C\u8FDB\u5EA6\u3002",
    disableTitle: "\u505C\u7528\u667A\u80FD\u4F53\u56E2\u961F\u534F\u4F5C\uFF1F",
    disableText: "\u505C\u7528\u540E\uFF0C\u672C\u5BF9\u8BDD\u5C06\u505C\u6B62\u4F7F\u7528\u5171\u4EAB\u4EFB\u52A1\u5DE5\u5177\u548C\u56E2\u961F\u534F\u8C03\u6307\u4EE4\uFF0C\u5E76\u53EF\u80FD\u5F71\u54CD\u7F13\u5B58\u590D\u7528\u3002",
    cancel: "\u53D6\u6D88",
    disable: "\u505C\u7528",
    failure: "\u66F4\u6539\u672A\u5B8C\u6210\uFF1A{message}",
    teamRememberFailure: "\u5F53\u524D\u4F1A\u8BDD\u5DF2\u66F4\u6539\uFF1B\u672A\u80FD\u4FDD\u5B58\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u503C\u3002",
    working: "\u4FDD\u5B58\u4E2D",
    account: "DeepSeek \u8D26\u53F7",
    readFailure: "\u65E0\u6CD5\u8BFB\u53D6\u6A21\u578B\u9884\u7B97\uFF1A{message}"
  }
};
var css = `
  .lcsl { min-width: 0; }
  .lcsl-trigger, .lcsl-panel button, .lcsl-dialog button { font: inherit; cursor: pointer; }
  .lcsl-trigger, .lcsl-panel button { border: 0; background: transparent; color: inherit; border-radius: 6px; }
  .lcsl-trigger { display: flex; align-items: center; gap: 5px; height: 28px; min-width: 0; max-width: 360px;
    padding: 0 6px 0 8px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
  .lcsl-trigger-label, .lcsl-effort { display: var(--dsh-composer-model-text-display, block); min-width: 0;
    overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .lcsl-trigger-icon { display: var(--dsh-composer-model-icon-display, none); }
  .lcsl-effort { flex-shrink: 1000; color: var(--dsw-alias-label-caption); }
  .lcsl-icon { flex: none; }
  .lcsl-panel { box-sizing: border-box; position: fixed; z-index: 1100; display: flex; flex-direction: column;
    width: min(320px, calc(100vw - 24px));
    max-height: min(375px, var(--lcsl-space, calc(100dvh - 96px))); overflow: hidden; padding: 4px;
    font-size: 13px; line-height: 1.5; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; box-shadow: var(--dsw-elevation-prominent); }
  .lcsl-pane { display: flex; flex-direction: column; flex: 1; min-height: 0; }
  .lcsl-pane-head { flex: none; }
  .lcsl-scroll { flex: 1; min-height: 0; overflow: auto; }
  .lcsl-panel > .lcsl-status { flex: none; }
  .lcsl-row, .lcsl-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 34px; }
  .lcsl-panel .lcsl-row { width: 100%; padding: 5px 8px; text-align: start; }
  .lcsl-panel button:not(:disabled):hover, .lcsl-trigger:not(:disabled):hover { background: var(--dsw-alias-interactive-bg-hover); }
  .lcsl button:focus-visible, .lcsl-panel :is(button, input, .lcsl-budget-head, .lcsl-help-budget):focus-visible, .lcsl-dialog button:focus-visible {
    outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: -2px; }
  .lcsl-panel button:disabled, .lcsl-trigger:disabled { cursor: default; color: var(--dsw-alias-label-dimmed); }
  .lcsl-value { display: inline-flex; align-items: center; gap: 4px; min-width: 0; color: var(--dsw-alias-label-secondary); }
  .lcsl-model-name { display: inline-block; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis;
    white-space: nowrap; vertical-align: middle; }
  .lcsl-badge { border-radius: 4px; padding: 0 3px; font-size: 11px;
    background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); }
  .lcsl-trigger > .lcsl-badge { flex: none; white-space: nowrap; padding: 0 5px; font-size: 12px; font-weight: 600;
    background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); }
  .lcsl-section { padding: 5px 8px; border-top: 1px solid var(--dsw-alias-border-l1); }
  .lcsl-section .lcsl-head { min-height: 24px; }
  .lcsl-accel-head { position: relative; }
  .lcsl-subtle { color: var(--dsw-alias-label-secondary); font-size: 12px; overflow-wrap: anywhere; }
  .lcsl-range-stage { position: relative; --lcsl-thumb-size: 16px; --lcsl-track-size: 6px; }
  .lcsl-range { position: relative; box-sizing: border-box; display: block; width: 100%; height: 28px;
    margin: 0; border-radius: 6px; cursor: pointer; }
  .lcsl-range-steps { display: flex; align-items: center; gap: 0; height: 25px; overflow: hidden;
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; background: var(--dsw-alias-bg-module-platform); }
  .lcsl-range-steps > .lcsl-range { flex: 1; min-width: 0; height: 23px; padding: 0 8px; }
  .lcsl-range-step-button { flex: none; width: 38px; height: 23px; display: inline-grid; place-items: center;
    border-radius: 0 !important; background: transparent !important; }
  .lcsl-range-step-button:first-child { border-inline-end: 1px solid var(--dsw-alias-border-l1) !important; }
  .lcsl-range-step-button:last-child { border-inline-start: 1px solid var(--dsw-alias-border-l1) !important; }
  @media (forced-colors: none) {
    .lcsl-range-stage { --lcsl-fill: var(--dsw-alias-state-business-primary);
      --lcsl-rail: color-mix(in srgb, var(--dsw-alias-label-secondary) 45%, var(--dsw-alias-bg-layer-2)); }
    .lcsl-range-stage[data-unset] { --lcsl-fill: var(--dsw-alias-label-secondary); }
    .lcsl-range { appearance: none; border: 0; background: transparent;
      --lcsl-thumb-halo: var(--dsw-alias-bg-layer-2); }
    .lcsl-range:not(:disabled, [aria-disabled='true']):hover { --lcsl-thumb-halo: var(--dsw-alias-state-business-tertiary); }
    .lcsl-range::-webkit-slider-runnable-track { height: var(--lcsl-track-size);
      background: linear-gradient(to right, var(--lcsl-fill) 0, var(--lcsl-fill) var(--lcsl-progress), var(--lcsl-rail) var(--lcsl-progress), var(--lcsl-rail) 100%);
      border-radius: 3px; }
    .lcsl-range::-webkit-slider-thumb { appearance: none; box-sizing: border-box;
      width: var(--lcsl-thumb-size); height: var(--lcsl-thumb-size);
      margin-block-start: calc((var(--lcsl-track-size) - var(--lcsl-thumb-size)) / 2);
      border: 2px solid var(--lcsl-fill); border-radius: 50%; background: var(--dsw-alias-bg-layer-2);
      box-shadow: 0 0 0 2px var(--lcsl-thumb-halo); }
    .lcsl-range::-moz-range-track { height: var(--lcsl-track-size);
      background: linear-gradient(to right, var(--lcsl-fill) 0, var(--lcsl-fill) var(--lcsl-progress), var(--lcsl-rail) var(--lcsl-progress), var(--lcsl-rail) 100%);
      border-radius: 3px; }
    .lcsl-range::-moz-range-progress { background: transparent; }
    .lcsl-range::-moz-range-thumb { box-sizing: border-box; width: var(--lcsl-thumb-size); height: var(--lcsl-thumb-size);
      border: 2px solid var(--lcsl-fill); border-radius: 50%; background: var(--dsw-alias-bg-layer-2);
      box-shadow: 0 0 0 2px var(--lcsl-thumb-halo); }
  }
  .lcsl-range:disabled { cursor: default; }
  .lcsl-range[aria-disabled='true'], .lcsl-panel button[aria-disabled='true'] { cursor: progress; }
  .lcsl-range-meta { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
  .lcsl-range-meta .lcsl-value { color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 650; }
  .lcsl-save-spinner { display: inline-block; flex: none; width: 14px; height: 14px; border: 2px solid currentColor;
    border-inline-end-color: transparent; border-radius: 50%; animation: lcsl-spin 700ms linear infinite; }
  .lcsl-budget-saving { flex: none; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 400; }
  @keyframes lcsl-spin { to { transform: rotate(360deg); } }
  .lcsl-section[data-saving] { opacity: .5; transition: opacity 120ms ease; }
  .lcsl-budget-head { position: relative; flex-wrap: wrap; gap: 0 8px; margin-block-end: 3px; }
  .lcsl-restore-help { position: relative; display: inline-flex; }
  .lcsl-panel .lcsl-restore { display: inline-grid; place-items: center; padding: 0; width: 26px; min-height: 26px; }
  .lcsl-restore-help > .lcsl-help-text { inset-inline: auto 0; width: max-content;
    max-width: min(200px, calc(100vw - 60px)); padding: 4px 8px; font-size: 12px; }
  .lcsl-panel .lcsl-help-button { min-height: 24px; padding: 0 2px; text-align: start;
    text-decoration: underline; text-underline-offset: 3px; }
  .lcsl-panel .lcsl-next-note { color: var(--dsw-alias-label-secondary); font-size: 12px; }
  .lcsl-help-text { position: absolute; z-index: 1; inset-inline: 0; inset-block-start: 100%; padding: 8px;
    max-height: min(150px, var(--lcsl-space, 150px)); overflow: auto; overflow-wrap: anywhere;
    color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; box-shadow: var(--dsw-elevation-prominent); }
  .lcsl-budget-head > .lcsl-range-meta { margin-inline-start: auto; }
  .lcsl-head > .lcsl-value { margin-inline-start: auto; }
  .lcsl-help-budget { box-sizing: border-box; padding: 10px;
    max-height: min(260px, max(72px, calc(var(--lcsl-space, 375px) - 64px))); }
  .lcsl-help-line { display: block; }
  .lcsl-help-title { font-weight: 650; }
  .lcsl-help-rule, .lcsl-help-formula { margin-block-start: 3px; color: var(--dsw-alias-label-secondary); }
  .lcsl-help-case { display: block; margin-block-start: 8px; padding-block-start: 8px; border-block-start: 1px solid var(--dsw-alias-border-l1); }
  .lcsl-help-formula { font-variant-numeric: tabular-nums; }
  .lcsl-value { font-variant-numeric: tabular-nums; }
  .lcsl-controls { display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap; }
  .lcsl-controls button, .lcsl-nav, .lcsl-dialog button { min-height: 26px; padding: 2px 8px; }
  .lcsl-effort-viewport { width: 100%; overflow-x: auto; overscroll-behavior-inline: contain; scrollbar-width: none;
    margin: 3px auto 0; }
  .lcsl-effort-viewport::-webkit-scrollbar { display: none; }
  .lcsl-effort-group { display: flex; justify-content: center; width: max-content; min-width: 100%; }
  .lcsl-effort-group button { flex: none; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;
    min-width: 61px; height: 27px; padding: 0 4px; border: 1px solid var(--dsw-alias-border-l1); text-align: center;
    background: var(--dsw-alias-bg-module-platform); font-weight: 600; }
  .lcsl-effort-group button + button { border-inline-start: 0; }
  .lcsl-effort-group button:first-child { border-radius: 7px 0 0 7px; }
  .lcsl-effort-group button:last-child { border-radius: 0 7px 7px 0; }
  .lcsl-effort-group button[aria-pressed='true'] { color: var(--dsw-alias-state-business-primary); background: var(--dsw-alias-state-business-tertiary); }
  .lcsl-search { box-sizing: border-box; width: calc(100% - 16px); min-height: 30px; margin: 4px 8px;
    padding: 4px 8px; font: inherit; color: inherit; background: var(--dsw-alias-bg-module-platform);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; }
  .lcsl-provider, .lcsl-status { margin: 0; padding: 5px 8px; }
  .lcsl-provider { display: flex; align-items: center; gap: 8px; padding-inline-end: 0;
    color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; }
  .lcsl-provider::after { content: ''; flex: 1; height: 1px; background: var(--dsw-alias-border-l1); }
  .lcsl-error { color: var(--dsw-alias-state-error-primary); overflow-wrap: anywhere; }
  .lcsl-confirmed { color: var(--dsw-alias-state-business-primary); }
  .lcsl-row-tail { display: inline-flex; align-items: center; gap: 2px; flex: none; }
  .lcsl-fav-label { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .lcsl-fav-label > .lcsl-model-name { min-width: 0; }
  .lcsl-fav-provider { flex: none; max-width: 45%; overflow: hidden; white-space: nowrap;
    color: var(--dsw-alias-label-caption); font-size: 11px; text-overflow: ellipsis; }
  .lcsl-star-hit { display: inline-flex; align-items: center; justify-content: center; flex: none;
    width: 26px; height: 26px; margin: -6px -4px -6px 0; border-radius: 6px; cursor: pointer; }
  .lcsl-panel button:disabled .lcsl-star-hit { cursor: default; }
  .lcsl-star { color: var(--dsw-alias-label-caption); transition: transform 120ms ease, color 120ms ease; }
  .lcsl-star-on { color: #ffd400; }
  .lcsl-star-hit:hover .lcsl-star { color: var(--dsw-alias-label-primary); transform: scale(1.12); }
  .lcsl-star-hit:hover .lcsl-star-on { color: #ffd400; filter: brightness(1.15); }
  .lcsl-switch { position: relative; flex: none; width: 30px; height: 18px; border-radius: 12px;
    background: var(--dsw-alias-bg-overlay); }
  .lcsl-switch::after { content: ''; position: absolute; top: 3px; left: 3px; width: 12px;
    height: 12px; border-radius: 50%; background: var(--dsw-alias-bg-base); }
  [aria-checked='true'] > .lcsl-switch { background: var(--dsw-alias-state-business-primary); }
  [aria-checked='true'] > .lcsl-switch::after { left: 15px; }
  .lcsl-dialog { box-sizing: border-box; max-width: min(380px, calc(100vw - 32px)); padding: 16px;
    color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; font: inherit; }
  .lcsl-dialog::backdrop { background: var(--dsw-alias-bg-mask-1); }
  .lcsl-dialog h2 { font-size: 16px; margin: 0; }
  .lcsl-dialog .lcsl-controls { justify-content: flex-end; }
  .lcsl-dialog button { border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; color: inherit;
    background: var(--dsw-alias-bg-module-platform); }
  @media (pointer: coarse) {
    .lcsl-panel .lcsl-row { min-height: 44px; }
    .lcsl-range-steps { min-height: 31px; height: 31px; }
    .lcsl-range-steps > .lcsl-range, .lcsl-range-step-button { min-height: 29px; height: 29px; }
    .lcsl-search { font-size: 16px; }
    .lcsl-star-hit { width: 32px; height: 32px; }
  }
`;
async function request(identity, action, values = {}, signal) {
  const response = await fetch("/api/local-composer-sliders", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...identity, action, ...values }),
    signal
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) throw new Error(result?.error ?? `HTTP ${response.status}`);
  return result;
}
function icon(path, size = 14) {
  return (0, import_react3.createElement)(
    "svg",
    { className: "lcsl-icon", width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": true },
    (0, import_react3.createElement)("path", { d: path, stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
  );
}
var down = "m4 6 4 4 4-4";
var right = "m6 4 4 4-4 4";
var back = "m10 4-4 4 4 4";
var check = "m3 8 3 3 7-7";
var starPath = "M8 1.7 9.59 6.02 14.18 6.19 10.57 9.03 11.82 13.46 8 10.9 4.18 13.46 5.43 9.03 1.82 6.19 6.41 6.02z";
function favoriteStar(filled) {
  return (0, import_react3.createElement)("svg", {
    className: `lcsl-star${filled ? " lcsl-star-on" : ""}`,
    width: 16,
    height: 16,
    viewBox: "0 0 16 16",
    fill: filled ? "currentColor" : "none",
    "aria-hidden": true
  }, (0, import_react3.createElement)("path", { d: starPath, stroke: "currentColor", strokeWidth: 1.4, strokeLinejoin: "round" }));
}
var providerRank = (id) => id === "deepseek-account" ? 0 : id === "deepseek-official" ? 1 : 2;
var sameRoute = (current, provider, model) => current != null && current.provider === provider && current.model === model;
function RangeControl({
  id,
  label,
  choices,
  value,
  anchor = choices.indexOf(value),
  describe,
  display = describe,
  stepLabels,
  disabled,
  busy,
  status,
  hideHeading,
  labelledBy,
  describedBy,
  proposed = value,
  onPreview,
  onCommit
}) {
  const input = (0, import_react3.useRef)(null);
  const commit = (0, import_react3.useRef)(null);
  const [preview, setPreview] = (0, import_react3.useState)(null);
  const previewAt = (index2) => {
    setPreview(index2);
    onPreview?.(index2 === null ? null : choices[index2]);
  };
  commit.current = (index2) => {
    if (!busy && !disabled) onCommit(choices[index2]);
    previewAt(null);
  };
  (0, import_react3.useLayoutEffect)(() => setPreview(null), [value, anchor, choices.length, busy]);
  (0, import_react3.useLayoutEffect)(() => {
    const node = input.current;
    const settle = () => commit.current(node.valueAsNumber);
    node.addEventListener("change", settle);
    return () => node.removeEventListener("change", settle);
  }, []);
  const showingPreview = !busy && preview !== null && preview < choices.length;
  const shown = showingPreview ? choices[preview] : proposed;
  const index = showingPreview ? preview : proposed === value ? anchor : choices.indexOf(proposed);
  const progress = choices.length > 1 ? `${Math.max(0, index) / (choices.length - 1) * 100}%` : "0%";
  return (0, import_react3.createElement)(
    "div",
    null,
    !hideHeading && (0, import_react3.createElement)(
      "div",
      { className: "lcsl-head" },
      (0, import_react3.createElement)("label", { htmlFor: id }, label),
      (0, import_react3.createElement)(
        "span",
        { className: "lcsl-range-meta" },
        status,
        (0, import_react3.createElement)("span", { className: "lcsl-value", title: describe(shown) }, display(shown))
      )
    ),
    (0, import_react3.createElement)(
      "div",
      { className: "lcsl-range-stage", "data-unset": !showingPreview && !choices.includes(value) ? "" : void 0 },
      (0, import_react3.createElement)(
        "div",
        { className: "lcsl-range-steps" },
        (0, import_react3.createElement)("button", {
          type: "button",
          className: "lcsl-range-step-button",
          "aria-label": stepLabels.decrease,
          disabled: disabled || busy || index <= 0,
          onClick: () => commit.current(index - 1)
        }, "\u2212"),
        (0, import_react3.createElement)("input", {
          ref: input,
          id,
          className: "lcsl-range",
          type: "range",
          min: 0,
          max: choices.length - 1,
          step: 1,
          style: { "--lcsl-progress": progress },
          value: index,
          disabled,
          "aria-disabled": busy || void 0,
          "aria-valuetext": describe(shown),
          "aria-labelledby": labelledBy,
          "aria-describedby": describedBy,
          onPointerDown: (event) => {
            if (busy) event.preventDefault();
          },
          onPointerCancel: onPreview ? () => previewAt(null) : void 0,
          onKeyDown: (event) => {
            if (busy && /^(Arrow|Home$|End$|Page)/.test(event.key)) event.preventDefault();
          },
          onChange: (event) => {
            if (!busy) previewAt(event.currentTarget.valueAsNumber);
          }
        }),
        (0, import_react3.createElement)("button", {
          type: "button",
          className: "lcsl-range-step-button",
          "aria-label": stepLabels.increase,
          disabled: disabled || busy || index >= choices.length - 1,
          onClick: () => commit.current(index + 1)
        }, "+")
      )
    )
  );
}
function NumericRangeControl({ id, minimum, maximum, value, proposed, step: step3, describe, stepLabels, disabled, busy, labelledBy, describedBy, onPreview, onCommit }) {
  const input = (0, import_react3.useRef)(null);
  const preview = (0, import_react3.useRef)(null);
  const shown = preview.current ?? proposed;
  const snapped = Math.min(maximum, Math.max(minimum, minimum + Math.round((shown - minimum) / step3) * step3));
  const progress = maximum > minimum ? `${(snapped - minimum) / (maximum - minimum) * 100}%` : "100%";
  const commit = (next) => {
    if (!busy && !disabled) onCommit(Math.min(maximum, Math.max(minimum, next)));
    preview.current = null;
    onPreview(null);
  };
  (0, import_react3.useLayoutEffect)(() => {
    preview.current = null;
  }, [value, proposed, busy]);
  (0, import_react3.useLayoutEffect)(() => {
    const node = input.current;
    const settle = () => commit(node.valueAsNumber);
    node.addEventListener("change", settle);
    return () => node.removeEventListener("change", settle);
  }, []);
  return (0, import_react3.createElement)(
    "div",
    { className: "lcsl-range-stage" },
    (0, import_react3.createElement)(
      "div",
      { className: "lcsl-range-steps" },
      (0, import_react3.createElement)("button", {
        type: "button",
        className: "lcsl-range-step-button",
        "aria-label": stepLabels.decrease,
        disabled: disabled || busy || snapped <= minimum,
        onClick: () => commit(snapped - step3)
      }, "\u2212"),
      (0, import_react3.createElement)("input", {
        ref: input,
        id,
        className: "lcsl-range",
        type: "range",
        min: minimum,
        max: maximum,
        step: step3,
        style: { "--lcsl-progress": progress },
        value: snapped,
        disabled,
        "aria-disabled": busy || void 0,
        "aria-valuetext": describe(shown),
        "aria-labelledby": labelledBy,
        "aria-describedby": describedBy,
        onPointerDown: (event) => {
          if (busy) event.preventDefault();
        },
        onPointerCancel: onPreview ? () => {
          preview.current = null;
          onPreview(null);
        } : void 0,
        onKeyDown: (event) => {
          if (busy && /^(Arrow|Home$|End$|Page)/.test(event.key)) event.preventDefault();
        },
        onChange: (event) => {
          if (busy) return;
          preview.current = event.currentTarget.valueAsNumber;
          onPreview(preview.current);
        }
      }),
      (0, import_react3.createElement)("button", {
        type: "button",
        className: "lcsl-range-step-button",
        "aria-label": stepLabels.increase,
        disabled: disabled || busy || snapped >= maximum,
        onClick: () => commit(snapped + step3)
      }, "+")
    )
  );
}
function BudgetHelp({ id, label, text, note, help, setHelp, restore }) {
  const trigger = (0, import_react3.useRef)(null);
  const wrapper = (0, import_react3.useRef)(null);
  const open = help === id;
  const timer = (0, import_react3.useRef)(null);
  const close = () => setHelp((current) => current === id ? null : current);
  const show = () => {
    clearTimeout(timer.current);
    setHelp(id);
  };
  (0, import_react3.useEffect)(() => () => clearTimeout(timer.current), []);
  const rich = !note && !restore;
  return (0, import_react3.createElement)(
    "span",
    {
      ref: wrapper,
      className: restore ? "lcsl-budget-help lcsl-restore-help" : "lcsl-budget-help",
      onPointerEnter: (event) => {
        if (event.pointerType !== "touch") show();
      },
      onPointerLeave: () => {
        if (!wrapper.current?.contains(document.activeElement)) timer.current = setTimeout(close, 200);
      },
      onBlur: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }
    },
    (0, import_react3.createElement)("button", {
      ref: trigger,
      id,
      type: "button",
      ...restore ? {
        className: "lcsl-restore",
        "aria-label": label,
        "aria-describedby": `${id}-help`,
        disabled: restore.locked,
        "aria-disabled": restore.busy || void 0,
        onClick: () => {
          if (!restore.busy) {
            close();
            restore.commit();
          }
        }
      } : {
        className: `lcsl-help-button${note ? " lcsl-next-note" : ""}`,
        "aria-controls": `${id}-help`,
        "aria-expanded": open,
        "aria-details": open && rich ? `${id}-help` : void 0,
        onClick: show
      },
      onFocus: show
    }, restore ? (0, import_react3.createElement)(RotateCcw, { size: 15, "aria-hidden": true }) : label),
    (0, import_react3.createElement)("span", {
      id: `${id}-help`,
      className: `lcsl-help-text${rich ? " lcsl-help-budget" : ""}`,
      role: "tooltip",
      hidden: !open,
      tabIndex: rich && open ? 0 : void 0,
      onKeyDown: (event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        trigger.current?.focus({ preventScroll: true });
        close();
      }
    }, text)
  );
}
function BudgetField({
  id,
  label,
  helpLabel,
  note,
  current,
  shown,
  stops,
  sliderMin,
  sliderMax,
  step: step3,
  stepLabels,
  savingLabel,
  disabled,
  busy,
  saving,
  unavailable,
  display,
  describe,
  renderRestore,
  onPreview,
  onCommit
}) {
  const head = (0, import_react3.useRef)(null);
  const refocus = (0, import_react3.useRef)(false);
  const helpId = helpLabel?.props?.id;
  const choices = sliderMin === null ? current === null ? [] : [.../* @__PURE__ */ new Set([...stops, current])].sort((a, b) => a - b) : [];
  const hasRange = sliderMin !== null ? sliderMax >= sliderMin : choices.length > 1;
  (0, import_react3.useLayoutEffect)(() => {
    if (!hasRange && refocus.current && document.activeElement === document.body) head.current?.focus({ preventScroll: true });
    if (!busy) refocus.current = false;
  }, [hasRange, busy]);
  return (0, import_react3.createElement)(
    "div",
    { className: "lcsl-section", "data-saving": saving || void 0 },
    (0, import_react3.createElement)(
      "div",
      { ref: head, className: "lcsl-head lcsl-budget-head", tabIndex: -1 },
      helpLabel ?? (hasRange ? (0, import_react3.createElement)("label", { htmlFor: id }, label) : (0, import_react3.createElement)("span", null, label)),
      saving && (0, import_react3.createElement)("span", { className: "lcsl-budget-saving", role: "status" }, savingLabel),
      note,
      (0, import_react3.createElement)(
        "span",
        { className: "lcsl-range-meta" },
        renderRestore?.(() => {
          head.current.focus({ preventScroll: true });
          onCommit(null);
        }),
        (0, import_react3.createElement)(
          "span",
          { className: "lcsl-value", title: shown === null ? void 0 : describe(shown) },
          shown === null ? unavailable : display(shown)
        ),
        saving && (0, import_react3.createElement)("span", { className: "lcsl-save-spinner", role: "status", "aria-label": savingLabel })
      )
    ),
    sliderMin !== null && hasRange && (0, import_react3.createElement)(NumericRangeControl, {
      id,
      minimum: sliderMin,
      maximum: sliderMax,
      value: current,
      proposed: shown,
      step: step3,
      describe,
      stepLabels,
      disabled,
      busy,
      labelledBy: helpId,
      describedBy: helpId ? `${helpId}-help` : void 0,
      onPreview: (value) => onPreview(value),
      onCommit: (value) => {
        refocus.current = document.activeElement?.id === id;
        onCommit(value);
      }
    }),
    sliderMin === null && hasRange && (0, import_react3.createElement)(RangeControl, {
      id,
      choices,
      value: current,
      proposed: shown,
      hideHeading: true,
      describe,
      stepLabels,
      disabled,
      busy,
      onPreview,
      labelledBy: helpId,
      describedBy: helpId ? `${helpId}-help` : void 0,
      onCommit: (value) => {
        if (value !== shown && choices.includes(value)) {
          refocus.current = document.activeElement?.id === id;
          onCommit(value);
        }
      }
    })
  );
}
function BudgetControls({ id, t, data, status, pending, locked, busy, help, setHelp, onCommit }) {
  const [preview, setPreview] = (0, import_react3.useState)(null);
  const { context, output, compaction } = data ?? {};
  const changedEntry = (field2) => preview?.field === field2 ? preview : status === "saving" ? pending?.[field2] : null;
  const proposed = (field2, current) => changedEntry(field2)?.value ?? current ?? null;
  const window2 = proposed("context", context?.current);
  const maxTokens = proposed("output", output?.current);
  const ratio = proposed("threshold", compaction?.next?.ratio);
  const ratioDisplay = ratio ?? compaction?.active?.ratio ?? null;
  const number = new Intl.NumberFormat();
  const percent = new Intl.NumberFormat(void 0, { style: "percent", maximumFractionDigits: 2 });
  const tokens = (count) => t("tokens", { count: number.format(count) });
  const displayTokens = (count) => count % 1e6 === 0 ? `${count / 1e6}M` : count % 1e3 === 0 ? `${count / 1e3}K` : number.format(count);
  const unavailable = t(status === "loading" ? "loading" : "unavailable");
  const hint = (id2, label, text, note) => (0, import_react3.createElement)(BudgetHelp, { id: id2, label: t(label), text, note, help, setHelp });
  const field = (name, state, shown, display, describe, helpLabel, note) => (0, import_react3.createElement)(BudgetField, {
    id: `${id}-${name}`,
    label: t(name),
    helpLabel,
    note,
    current: state?.current ?? null,
    shown,
    stops: state?.stops ?? [],
    sliderMin: state?.sliderMin ?? null,
    sliderMax: state?.sliderMax ?? null,
    step: 1e3,
    stepLabels: { decrease: t("decrease"), increase: t("increase") },
    savingLabel: t("working"),
    disabled: locked || !state?.canEdit,
    saving: status === "saving" && pending?.[name] !== void 0,
    busy,
    unavailable,
    display,
    describe: (value) => state?.sliderMin === null && state?.stops.length && !state.stops.includes(value) ? `${describe(value)}. ${t("exact")}` : describe(value),
    renderRestore: state?.canRestore ? (commit) => (0, import_react3.createElement)(BudgetHelp, {
      id: `${id}-${name}-restore`,
      label: t("restoreField", { field: t(name) }),
      text: t("originalValue", { value: describe(state.max) }),
      help,
      setHelp,
      restore: { locked, busy, commit }
    }) : void 0,
    onPreview: (value) => setPreview(value === null ? null : { field: name, value }),
    onCommit: (value) => {
      setPreview(null);
      onCommit(name, value);
    }
  });
  const active = compaction?.active;
  const next = compaction?.next && { ...compaction.next, ratio };
  const futureOutput = maxTokens ?? (output?.current === null && context?.current != null ? 0 : null);
  const effectiveOutput = output?.hasSessionOverride ? output.effective : changedEntry("output")?.value !== void 0 && changedEntry("output").value !== null ? futureOutput : output?.effective === void 0 ? futureOutput : output.effective;
  const gated = active?.auto === false;
  const currentThreshold = pressureThreshold(window2, effectiveOutput, active);
  const nextThreshold = pressureThreshold(window2, futureOutput, next);
  const showNext = next && (Boolean(changedEntry("threshold")) || active?.ratio !== next.ratio || active?.auto !== next.auto || currentThreshold !== nextThreshold);
  const summary = (label, policy, reservation, threshold) => (0, import_react3.createElement)(
    "span",
    { className: "lcsl-help-case" },
    (0, import_react3.createElement)("strong", { className: "lcsl-help-line" }, t(label)),
    threshold !== null ? (0, import_react3.createElement)("span", { className: "lcsl-help-line lcsl-help-formula" }, t("formula", {
      window: number.format(window2),
      ratio: percent.format(policy.ratio),
      output: number.format(reservation),
      headroom: number.format(policy.headroom),
      result: tokens(threshold)
    })) : (0, import_react3.createElement)("span", { className: "lcsl-help-line" }, policy?.auto === false ? t("autoOff") : unavailable),
    label === "activeSession" && threshold !== null && (0, import_react3.createElement)(
      "span",
      { className: "lcsl-help-line lcsl-help-title" },
      t("activeEstimate", { amount: threshold >= 1e3 ? `${Math.round(threshold / 1e3)}K` : number.format(threshold) })
    )
  );
  const contextHelp = (0, import_react3.createElement)(
    "span",
    null,
    (0, import_react3.createElement)("strong", { className: "lcsl-help-line lcsl-help-title" }, t("estimate")),
    (0, import_react3.createElement)("span", { className: "lcsl-help-line" }, t("contextHelp")),
    (0, import_react3.createElement)("span", { className: "lcsl-help-line lcsl-help-rule" }, t("formulaRule")),
    summary("activeSession", active, effectiveOutput, currentThreshold),
    showNext && summary(gated ? "afterResume" : "nextSession", next, futureOutput, nextThreshold)
  );
  return (0, import_react3.createElement)(
    "div",
    null,
    field("context", context, window2, displayTokens, tokens, hint(`${id}-context-label`, "context", contextHelp)),
    field("output", output, maxTokens, displayTokens, tokens),
    field(
      "threshold",
      { current: compaction?.next?.ratio, stops: compaction?.choices ?? [], canEdit: true },
      ratioDisplay,
      percent.format,
      percent.format,
      hint(`${id}-threshold-note`, "threshold", t(gated ? "gatedHelp" : "nextHelp"))
    )
  );
}
function ReasoningControl({ id, t, reasoning, effective, locked, busy, saving, onCommit }) {
  const viewport = (0, import_react3.useRef)(null);
  const levels = reasoning?.efforts ?? [];
  const supportsDefault = reasoning != null && reasoning.defaultEffort === void 0;
  const values = [...supportsDefault ? [void 0] : [], ...levels.map((level) => level.id)];
  const describe = (value) => value === void 0 ? t("default") : levels.find((level) => level.id === value)?.name ?? value;
  (0, import_react3.useLayoutEffect)(() => {
    const container = viewport.current;
    const selected = container?.querySelector('[aria-pressed="true"]');
    if (!container || !selected) return;
    const viewportRect = container.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();
    container.scrollTo({
      left: container.scrollLeft + selectedRect.left - viewportRect.left - (container.clientWidth - selectedRect.width) / 2,
      behavior: "smooth"
    });
  }, [effective, reasoning?.efforts]);
  return (0, import_react3.createElement)(
    "div",
    { className: "lcsl-section" },
    (0, import_react3.createElement)(
      "div",
      null,
      (0, import_react3.createElement)(
        "div",
        { className: "lcsl-head" },
        (0, import_react3.createElement)("span", null, t("reasoning")),
        saving && (0, import_react3.createElement)("span", { className: "lcsl-budget-saving", role: "status" }, t("working")),
        (0, import_react3.createElement)("span", { className: "lcsl-value" }, reasoning ? describe(effective) : t("noReasoning")),
        saving && (0, import_react3.createElement)("span", { className: "lcsl-save-spinner", role: "status", "aria-label": t("working") })
      ),
      (0, import_react3.createElement)(
        "div",
        { ref: viewport, className: "lcsl-effort-viewport" },
        (0, import_react3.createElement)("div", { className: "lcsl-effort-group", role: "group", "aria-label": t("reasoning") }, values.map((value) => (0, import_react3.createElement)("button", {
          key: value ?? "",
          type: "button",
          disabled: locked || busy || values.length === 0,
          "aria-pressed": value === effective,
          onClick: () => {
            if (value !== effective) onCommit(value);
          }
        }, describe(value))))
      )
    )
  );
}
function AccelerationControl({ id, t, acceleration, locked, busy, saving, help, setHelp, onCommit }) {
  const choices = [null, "fast", "ultrafast"];
  const describe = (value) => value === null ? t("default") : value;
  return (0, import_react3.createElement)(
    "div",
    { className: "lcsl-section" },
    (0, import_react3.createElement)(
      "div",
      null,
      (0, import_react3.createElement)(
        "div",
        { className: "lcsl-head lcsl-accel-head" },
        (0, import_react3.createElement)(BudgetHelp, { id: `${id}-label`, label: t("acceleration"), text: t("accelerationHelp"), help, setHelp }),
        saving && (0, import_react3.createElement)("span", { className: "lcsl-budget-saving", role: "status" }, t("working")),
        (0, import_react3.createElement)("span", { className: "lcsl-value" }, describe(acceleration)),
        saving && (0, import_react3.createElement)("span", { className: "lcsl-save-spinner", role: "status", "aria-label": t("working") })
      ),
      (0, import_react3.createElement)(
        "div",
        { className: "lcsl-effort-viewport" },
        (0, import_react3.createElement)(
          "div",
          { className: "lcsl-effort-group", role: "group", "aria-label": t("acceleration") },
          choices.map((value) => (0, import_react3.createElement)("button", {
            key: value ?? "default",
            type: "button",
            disabled: locked || busy,
            "aria-pressed": value === acceleration,
            onClick: () => {
              if (value !== acceleration) onCommit(value);
            }
          }, describe(value)))
        )
      )
    )
  );
}
function Picker({ available, directory, locked, modelAccess, renderSlot, resolveText, sessionId, t }) {
  const id = (0, import_react3.useId)();
  const root = (0, import_react3.useRef)(null);
  const trigger = (0, import_react3.useRef)(null);
  const panel = (0, import_react3.useRef)(null);
  const modelRow = (0, import_react3.useRef)(null);
  const search = (0, import_react3.useRef)(null);
  const backButton = (0, import_react3.useRef)(null);
  const operation = (0, import_react3.useRef)(null);
  const writingBudget = (0, import_react3.useRef)(null);
  const budgetPending = (0, import_react3.useRef)(null);
  const [pane, setPane] = (0, import_react3.useState)(null);
  const [help, setHelp] = (0, import_react3.useState)(null);
  const [query, setQuery] = (0, import_react3.useState)("");
  const [busyTask, setBusyTask] = (0, import_react3.useState)(null);
  const busy = busyTask !== null;
  const [error, setError] = (0, import_react3.useState)(null);
  const [read, setRead] = (0, import_react3.useState)({});
  const [reload, setReload] = (0, import_react3.useState)(0);
  const [favorites, setFavorites] = (0, import_react3.useState)([]);
  const favoritesRef = (0, import_react3.useRef)(null);
  const favoritesVersion = (0, import_react3.useRef)(0);
  const favoriteWrites = (0, import_react3.useRef)(Promise.resolve());
  const subscribe2 = (0, import_react3.useMemo)(() => (fn) => directory.store.subscribe(fn), [directory]);
  const snapshot3 = (0, import_react3.useMemo)(() => () => directory.store.getSnapshot(), [directory]);
  const state = (0, import_react3.useSyncExternalStore)(subscribe2, snapshot3);
  const groups = (0, import_react3.useMemo)(() => [...state.groups].sort((a, b) => providerRank(a.id) - providerRank(b.id)), [state.groups]);
  const current = state.current;
  const provider = groups.find((group) => group.id === current?.provider);
  const model = provider?.models.find((item) => item.id === current?.model);
  const reasoning = model?.reasoning;
  const effective = current?.reasoningEffort ?? reasoning?.defaultEffort;
  const effortLabel = effective === void 0 ? reasoning ? t("default") : state.retainedEffort : reasoning?.efforts.find((level) => level.id === effective)?.name ?? effective;
  const route = JSON.stringify([sessionId, current?.provider, current?.model]);
  const open = pane !== null;
  const mutationBusy = busy || state.pending !== null;
  const controlsLocked = locked || !modelAccess;
  const blocked = controlsLocked || mutationBusy;
  const data = read.route === route ? read.data : null;
  const readStatus = read.route === route ? read.status : model ? "loading" : "unavailable";
  const identity = (modelId) => ({ sessionId, provider: modelId.provider, model: modelId.model });
  const failure = (error2) => t("failure", { message: error2?.message ?? String(error2) });
  const dismiss = () => {
    setHelp(null);
    setPane(null);
    trigger.current?.focus();
  };
  const load = () => {
    void directory.load().catch(() => {
    });
  };
  (0, import_react3.useEffect)(() => () => {
    operation.current?.abort();
    clearTimeout(budgetPending.current?.timer);
    budgetPending.current = null;
  }, []);
  (0, import_react3.useEffect)(() => {
    if (budgetPending.current && budgetPending.current.route !== route) {
      clearTimeout(budgetPending.current.timer);
      budgetPending.current = null;
    }
  }, [route]);
  (0, import_react3.useEffect)(() => {
    if (!open || !modelAccess || !current || writingBudget.current === route || budgetPending.current?.route === route) return;
    const controller = new AbortController();
    setRead({ route, status: "loading" });
    request({ sessionId, provider: current.provider, model: current.model }, "read", {}, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) setRead({ route, status: "ready", data: result });
      },
      (error2) => {
        if (!controller.signal.aborted) setRead({ route, status: "error", error: error2.message });
      }
    );
    return () => controller.abort();
  }, [open, modelAccess, route, reload]);
  (0, import_react3.useEffect)(() => {
    if (!open || favoritesRef.current !== null) return;
    const controller = new AbortController();
    request({}, "favorites", {}, controller.signal).then(
      (result) => {
        if (controller.signal.aborted) return;
        favoritesRef.current = result.favorites;
        setFavorites(result.favorites);
      },
      (error2) => {
        if (!controller.signal.aborted) console.warn(`Composer sliders: favorites could not be read: ${error2.message}`);
      }
    );
    return () => controller.abort();
  }, [open]);
  (0, import_react3.useLayoutEffect)(() => {
    if (!open) return;
    const position = () => {
      if (!panel.current || !trigger.current) return;
      const rect = trigger.current.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const cardWidth = panel.current.offsetWidth;
      const above = rect.top - 18;
      const below = height - rect.bottom - 18;
      const placeAbove = above >= Math.min(375, below);
      panel.current.style.left = `${Math.max(12, Math.min(width - cardWidth - 12, rect.right - cardWidth))}px`;
      panel.current.style.top = placeAbove ? "" : `${rect.bottom + 6}px`;
      panel.current.style.bottom = placeAbove ? `${height - rect.top + 6}px` : "";
      panel.current.style.setProperty("--lcsl-space", `${Math.max(80, placeAbove ? above : below)}px`);
    };
    position();
    const outside = (event) => {
      if (!root.current?.contains(event.target) && !panel.current?.contains(event.target)) {
        setHelp(null);
        setPane(null);
      }
    };
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  (0, import_react3.useLayoutEffect)(() => {
    if (pane === "root") modelRow.current?.focus();
    if (pane === "models") (window.matchMedia("(pointer: coarse)").matches ? backButton.current : search.current ?? backButton.current)?.focus();
  }, [pane]);
  const run = async (action, task) => {
    if (blocked || operation.current !== null) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusyTask(task);
    setError(null);
    try {
      await action(controller.signal);
    } catch (error2) {
      if (!controller.signal.aborted) setError(failure(error2));
    } finally {
      operation.current = null;
      if (!controller.signal.aborted) setBusyTask(null);
    }
  };
  const select = async (selection) => {
    const result = await directory.select(selection);
    if (!result.ok) throw new Error(result.error.message);
  };
  const chooseModel = (group, option) => {
    if (blocked) return;
    if (sameRoute(current, group.id, option.id)) {
      dismiss();
      return;
    }
    const openedPane = backButton.current;
    const target = { provider: group.id, model: option.id };
    void run(async (signal) => {
      const saved = await request(identity(target), "read", {}, signal).catch(() => null);
      const latest = snapshot3().current;
      if (signal.aborted || latest !== current && !sameRoute(latest, current?.provider, current?.model)) return;
      const options = snapshot3().groups.find((item) => item.id === group.id)?.models.find((item) => item.id === option.id)?.reasoning;
      const effort = options?.efforts.some((level) => level.id === saved?.effort) ? saved.effort : options?.defaultEffort;
      await select({ ...target, ...effort === void 0 ? {} : { reasoningEffort: effort } });
      if (!signal.aborted && backButton.current === openedPane) dismiss();
    }, "model");
  };
  const toggleFavoriteEntry = (group, option) => {
    const list = favoritesRef.current;
    if (controlsLocked || list === null) return;
    const next = toggleFavorite(list, group.id, option.id);
    const version = ++favoritesVersion.current;
    favoritesRef.current = next;
    setFavorites(next);
    const save2 = favoriteWrites.current.then(() => request({}, "rememberFavorites", { favorites: next }));
    favoriteWrites.current = save2.catch(() => {
    });
    save2.catch(() => {
      console.warn("Composer sliders: favorites could not be saved.");
      if (favoritesVersion.current !== version) return;
      void request({}, "favorites", {}).then(
        (result) => {
          if (favoritesVersion.current !== version) return;
          favoritesRef.current = result.favorites;
          setFavorites(result.favorites);
        },
        () => {
          if (favoritesVersion.current !== version) return;
          favoritesRef.current = list;
          setFavorites(list);
        }
      );
    });
  };
  const chooseEffort = (effort) => {
    if (!current) return;
    void run(async (signal) => {
      const selection = { provider: current.provider, model: current.model };
      await select({ ...selection, ...effort === void 0 ? {} : { reasoningEffort: effort } });
      await request(identity(selection), "rememberEffort", { effort: effort ?? null }, signal);
    }, "effort");
  };
  const chooseAcceleration = (acceleration) => {
    if (!current) return;
    void run(async (signal) => {
      const selection = { provider: current.provider, model: current.model };
      const result = await request(identity(selection), "acceleration", { tier: acceleration }, signal);
      if (!signal.aborted) {
        setRead((previous) => previous.route === route ? { ...previous, status: "ready", data: { ...previous.data, acceleration: result.acceleration } } : previous);
      }
    }, "acceleration");
  };
  const chooseBudget = (field, value) => {
    const queued = budgetPending.current;
    const pendingField = queued?.route === route ? queued.entries[field] : void 0;
    const expected = pendingField?.expected ?? (field === "threshold" ? data?.compaction?.next?.ratio : data?.[field]?.current);
    if (!current || expected == null || readStatus !== "ready" && !(readStatus === "saving" && queued?.route === route)) return;
    const payload = field === "context" ? { window: value } : field === "output" ? { maxTokens: value } : { ratio: value, expectedRatio: expected };
    clearTimeout(queued?.timer);
    const entries = { ...queued?.route === route ? queued.entries : {}, [field]: { value, expected, payload } };
    const next = { route, entries, timer: null };
    const flush = () => {
      if (budgetPending.current !== next) return;
      if (blocked || operation.current !== null) {
        next.timer = setTimeout(flush, 50);
        return;
      }
      budgetPending.current = null;
      void run(async (signal) => {
        writingBudget.current = route;
        try {
          let result;
          for (const [name, entry] of Object.entries(next.entries)) {
            result = await request(identity(current), name, entry.payload, signal);
          }
          if (!signal.aborted) setRead((previous) => previous.route === route ? { route, status: "ready", data: result } : previous);
        } catch (error2) {
          if (!signal.aborted) {
            const latest = await request(identity(current), "read", {}, signal).then(
              (result) => ({ route, status: "ready", data: result }),
              (failure2) => ({ route, status: "error", error: failure2.message })
            );
            if (!signal.aborted) setRead((previous) => previous.route === route ? latest : previous);
          }
          throw error2;
        } finally {
          writingBudget.current = null;
        }
      }, "budget");
    };
    next.timer = setTimeout(flush, 500);
    budgetPending.current = next;
    setRead((previous) => previous.route === route ? { ...previous, status: "saving", pending: Object.fromEntries(Object.entries(entries).map(([name, entry]) => [name, { field: name, value: entry.value }])) } : previous);
  };
  const modelName = model?.name ?? current?.model ?? t("select");
  const groupName = (group) => group.id === "deepseek-account" ? t("account") : group.name;
  const label = (group, item, placement, selected) => {
    if (!item || !group) return modelName;
    const badge = item.badge && (0, import_react3.createElement)("span", { className: "lcsl-badge" }, resolveText(item.badge.text));
    return (0, import_react3.createElement)(
      "span",
      { className: "lcsl-model-name", "data-provider-id": group.id, "data-model-id": item.id },
      renderSlot(LABEL, { provider: { id: group.id, name: groupName(group) }, model: item, placement, selected }, {
        fallback: placement === "trigger" ? (0, import_react3.createElement)("span", null, badge, badge && " ", item.name) : (0, import_react3.createElement)("span", null, item.name, badge && " ", badge)
      })
    );
  };
  const filtered = groups.map((group) => ({
    ...group,
    models: group.models.filter((item) => matchesQuery(item.name, query) || matchesQuery(item.id, query))
  })).filter((group) => group.models.length > 0);
  const favoriteRows = resolveFavorites(groups, favorites).filter(({ item }) => matchesQuery(item.name, query) || matchesQuery(item.id, query));
  const optionRow = (group, item, favoriteRow = false) => {
    const selected = sameRoute(current, group.id, item.id);
    const favorited = hasFavorite(favorites, group.id, item.id);
    const name = label(group, item, "option", selected);
    return (0, import_react3.createElement)(
      "button",
      {
        key: favoriteKey(group.id, item.id),
        type: "button",
        className: "lcsl-row lcsl-option",
        disabled: controlsLocked,
        "aria-disabled": mutationBusy || void 0,
        "aria-pressed": selected,
        title: item.name,
        onClick: () => chooseModel(group, item)
      },
      favoriteRow ? (0, import_react3.createElement)(
        "span",
        { className: "lcsl-fav-label" },
        (0, import_react3.createElement)("span", { className: "lcsl-fav-provider" }, `${groupName(group)} \xB7`),
        name
      ) : name,
      (0, import_react3.createElement)(
        "span",
        { className: "lcsl-row-tail" },
        selected && (0, import_react3.createElement)("span", { className: "lcsl-confirmed" }, icon(check)),
        (0, import_react3.createElement)("span", {
          className: "lcsl-star-hit",
          title: t(favorited ? "unfavorite" : "favorite"),
          onClick: (event) => {
            event.preventDefault();
            event.stopPropagation();
            toggleFavoriteEntry(group, item);
          }
        }, favoriteStar(favorited))
      )
    );
  };
  const modelCount = groups.reduce((count, group) => count + group.models.length, 0);
  const show = () => {
    setError(null);
    setHelp(null);
    setQuery("");
    setPane("root");
    load();
  };
  const onKeyDown = (event) => {
    if (event.nativeEvent.isComposing || event.defaultPrevented || event.target.closest("dialog[open]")) return;
    if (open && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (help) setHelp(null);
      else if (pane === "models") setPane("root");
      else dismiss();
    } else if (pane === "models" && event.target === search.current && event.key === "Enter") {
      const first = favoriteRows[0] ?? (filtered[0] ? { group: filtered[0], item: filtered[0].models[0] } : null);
      if (first) {
        event.preventDefault();
        chooseModel(first.group, first.item);
      }
    } else if (pane === "models" && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      const rows = [...panel.current.querySelectorAll('.lcsl-option:not(:disabled):not([aria-disabled="true"])')];
      if (!rows.length) return;
      event.preventDefault();
      const index = rows.indexOf(document.activeElement);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      rows[index < 0 ? direction > 0 ? 0 : rows.length - 1 : (index + direction + rows.length) % rows.length].focus();
    }
  };
  const title = [modelName, effortLabel].filter(Boolean).join(" \xB7 ");
  if (!available) return null;
  return (0, import_react3.createElement)(
    "div",
    { ref: root, className: "lcsl", onKeyDown },
    (0, import_react3.createElement)("style", null, css),
    (0, import_react3.createElement)(
      "button",
      {
        ref: trigger,
        className: "lcsl-trigger",
        type: "button",
        disabled: locked || !modelAccess,
        title,
        "aria-label": `${t("settings")}: ${title}`,
        "aria-expanded": open,
        "aria-controls": open ? id : void 0,
        "aria-busy": busy || state.pending !== null,
        onClick: open ? dismiss : show
      },
      (0, import_react3.createElement)("span", { className: "lcsl-trigger-icon" }, icon("M3 4h10v8H3zM5 7h6M5 9h4", 16)),
      provider && (0, import_react3.createElement)("span", { className: "lcsl-badge" }, groupName(provider)),
      (0, import_react3.createElement)("span", { className: "lcsl-trigger-label" }, label(provider, model, "trigger", true)),
      effortLabel && (0, import_react3.createElement)("span", { className: "lcsl-effort" }, effortLabel),
      icon(down)
    ),
    !open && error && (0, import_react3.createElement)("span", { className: "lcsl-status lcsl-error", role: "alert" }, error),
    open && (0, import_react_dom.createPortal)((0, import_react3.createElement)(
      "div",
      {
        ref: panel,
        id,
        className: "lcsl-panel",
        role: "group",
        "aria-label": t("settings"),
        onPointerDown: (event) => {
          if (!event.target.closest(".lcsl-budget-help")) setHelp(null);
        }
      },
      pane === "root" ? (0, import_react3.createElement)("div", { className: "lcsl-pane" }, (0, import_react3.createElement)(
        "div",
        { className: "lcsl-scroll" },
        (0, import_react3.createElement)(
          "button",
          {
            ref: modelRow,
            className: "lcsl-row",
            type: "button",
            disabled: blocked,
            onClick: () => {
              setHelp(null);
              setQuery("");
              setPane("models");
            }
          },
          (0, import_react3.createElement)("span", null, t("model")),
          (0, import_react3.createElement)("span", { className: "lcsl-value" }, label(provider, model, "menu", true), icon(right))
        ),
        (0, import_react3.createElement)(BudgetControls, {
          key: route,
          id,
          t,
          data,
          status: readStatus,
          pending: read.pending,
          locked: controlsLocked,
          busy: mutationBusy,
          help,
          setHelp,
          onCommit: chooseBudget
        }),
        readStatus === "error" && (0, import_react3.createElement)(
          "div",
          { className: "lcsl-status lcsl-error", role: "status" },
          t("readFailure", { message: read.error }),
          " ",
          (0, import_react3.createElement)("button", { type: "button", onClick: () => setReload((n) => n + 1) }, t("retry"))
        ),
        error && (0, import_react3.createElement)("p", { className: "lcsl-status lcsl-error", role: "alert" }, error),
        (0, import_react3.createElement)(ReasoningControl, {
          id: `${id}-effort`,
          t,
          reasoning,
          effective,
          locked: controlsLocked,
          busy: mutationBusy,
          saving: busyTask === "effort",
          onCommit: chooseEffort
        }),
        (0, import_react3.createElement)(AccelerationControl, {
          id: `${id}-acceleration`,
          t,
          acceleration: data?.acceleration ?? null,
          locked: controlsLocked || readStatus !== "ready",
          busy: mutationBusy,
          saving: busyTask === "acceleration",
          help,
          setHelp,
          onCommit: chooseAcceleration
        }),
        renderSlot(OPTIONS, { locked: blocked, dismiss, reportFailure: setError })
      )) : (0, import_react3.createElement)(
        "div",
        { className: "lcsl-pane" },
        (0, import_react3.createElement)(
          "div",
          { className: "lcsl-pane-head" },
          (0, import_react3.createElement)("button", { ref: backButton, className: "lcsl-nav", type: "button", onClick: () => setPane("root") }, icon(back), " ", t("back")),
          modelCount > 4 && (0, import_react3.createElement)("input", {
            ref: search,
            className: "lcsl-search",
            type: "search",
            value: query,
            "aria-label": t("search"),
            placeholder: t("search"),
            onChange: (event) => setQuery(event.currentTarget.value)
          })
        ),
        (0, import_react3.createElement)(
          "div",
          { className: "lcsl-scroll" },
          state.status === "loading" && (0, import_react3.createElement)("p", { className: "lcsl-status", role: "status" }, t("loading")),
          state.error && !error && (0, import_react3.createElement)(
            "p",
            { className: "lcsl-status lcsl-error", role: "status" },
            state.error,
            " ",
            (0, import_react3.createElement)("button", { type: "button", onClick: load }, t("retry"))
          ),
          state.failures.map((failure2) => (0, import_react3.createElement)(
            "p",
            { key: failure2.id, className: "lcsl-status lcsl-error" },
            `${groupName(failure2)}: ${failure2.message}`,
            " ",
            (0, import_react3.createElement)("button", { type: "button", onClick: load }, t("retry"))
          )),
          favoriteRows.length > 0 && (0, import_react3.createElement)(
            "section",
            { key: "favorites", "aria-label": t("favorites") },
            (0, import_react3.createElement)("p", { className: "lcsl-provider" }, t("favorites")),
            favoriteRows.map(({ group, item }) => optionRow(group, item, true))
          ),
          filtered.map((group) => (0, import_react3.createElement)(
            "section",
            { key: group.id, "aria-label": groupName(group) },
            (0, import_react3.createElement)("p", { className: "lcsl-provider" }, groupName(group)),
            group.models.map((item) => optionRow(group, item))
          )),
          filtered.length === 0 && favoriteRows.length === 0 && state.status === "ready" && (0, import_react3.createElement)("p", { className: "lcsl-status", role: "status" }, t("none"))
        )
      ),
      busyTask === "model" && (0, import_react3.createElement)("p", { className: "lcsl-status lcsl-subtle", role: "status" }, t("working")),
      pane !== "root" && error && (0, import_react3.createElement)("p", { className: "lcsl-status lcsl-error", role: "alert" }, error)
    ), document.body)
  );
}
function TeamToggle({ locked, dismiss, reportFailure, sessionId, t, setEnabled, useAccess, useProjection, useSession, useSessions }) {
  const mode = useProjection("agentTeam");
  const projection = useProjection("modelSelection");
  const allowed = useAccess("agentTeams/setEnabled");
  const child = useSession((snapshot3) => snapshot3.subagent !== null);
  const listedChild = useSessions((state) => state.byId[sessionId]?.origin === "subagent");
  const dialog = (0, import_react3.useRef)(null);
  const title = (0, import_react3.useId)();
  const [saving, setSaving] = (0, import_react3.useState)(false);
  const [confirmationError, setConfirmationError] = (0, import_react3.useState)(null);
  if (mode === void 0 || child || listedChild) return null;
  const change = async (enabled, confirm = false) => {
    if (locked || saving || !allowed || projection === void 0) return;
    if (!enabled && !confirm && projection.lastUsed !== null) {
      setConfirmationError(null);
      dialog.current?.showModal();
      return;
    }
    setSaving(true);
    let changed = false;
    try {
      const result = await setEnabled(sessionId, enabled);
      if (!result.ok) throw new Error(result.error.message);
      changed = true;
      await request({ sessionId }, "rememberTeam", { enabled });
      if (confirm) {
        dialog.current?.close();
        dismiss();
      }
    } catch (error) {
      const caption = changed ? t("teamRememberFailure") : t("failure", { message: error.message });
      if (confirm) setConfirmationError(caption);
      else reportFailure(caption);
    } finally {
      setSaving(false);
    }
  };
  return (0, import_react3.createElement)(
    "div",
    { className: "lcsl-section" },
    (0, import_react3.createElement)("button", {
      type: "button",
      className: "lcsl-row",
      role: "switch",
      "aria-checked": mode.enabled,
      "aria-busy": saving,
      title: t("teamInfo"),
      disabled: locked || saving || !allowed || projection === void 0,
      onClick: () => {
        void change(!mode.enabled);
      }
    }, t("team"), (0, import_react3.createElement)("span", { className: "lcsl-switch", "aria-hidden": true })),
    (0, import_react3.createElement)(
      "dialog",
      { ref: dialog, className: "lcsl-dialog", "aria-labelledby": title, onCancel: (event) => {
        if (saving) event.preventDefault();
      } },
      (0, import_react3.createElement)("h2", { id: title }, t("disableTitle")),
      (0, import_react3.createElement)("p", null, t("disableText")),
      confirmationError && (0, import_react3.createElement)("p", { className: "lcsl-error", role: "alert" }, confirmationError),
      (0, import_react3.createElement)(
        "div",
        { className: "lcsl-controls" },
        (0, import_react3.createElement)("button", { type: "button", autoFocus: true, disabled: saving, onClick: () => dialog.current?.close() }, t("cancel")),
        (0, import_react3.createElement)(
          "button",
          { type: "button", disabled: saving, onClick: () => {
            void change(false, true);
          } },
          t(saving ? "working" : confirmationError ? "retry" : "disable")
        )
      )
    )
  );
}
function ModelSeat(props) {
  const modelAccess = props.useAccess("session/selectModel");
  return (0, import_react3.createElement)(Picker, { ...props, key: props.sessionId, modelAccess });
}
var inject = ["slots", "sessions", "locale", "modelDirectories"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, messages));
  ctx.slots.inject(SLOT, () => ctx.slots.register({
    name: SLOT,
    locale: NS,
    priority: -50,
    children: { [LABEL]: { kind: "single", scope: "session", inline: true }, [OPTIONS]: { kind: "list", scope: "session" } },
    inject: (sessionId) => ({
      available: ctx.sessions.subagentAddress(sessionId) === void 0,
      directory: ctx.modelDirectories.directoryFor(sessionId),
      resolveText: (text) => ctx.locale.resolveText(text)
    })
  }, ModelSeat));
  ctx.inject(["remote", "remote.agentTeams"], (scope) => {
    scope.slots.inject(OPTIONS, () => scope.slots.register({
      name: OPTIONS,
      id: "agent-team",
      locale: NS,
      priority: -50,
      inject: () => ({ setEnabled: (id, enabled) => scope.remote.agentTeams.setEnabled(id, enabled) })
    }, TeamToggle));
  });
}

// modules/chat-image-editor/entry.js
var import_react4 = __toESM(require("react"), 1);
var import_react_dom2 = require("react-dom");

// modules/chat-image-editor/locale/en.json
var en_default = {
  meta: {
    title: "Chat image editor",
    description: "Select an unsent still image to annotate or crop it. Point comments add a compact image-attachment block to the message draft without painting the text into the image; re-editing replaces the block. Supports still PNG, JPEG, and WebP; edits replace the draft image once ready and never send the message."
  },
  ui: {
    "rail.attachments": "Draft attachments",
    "rail.image": "Image",
    "rail.previous": "Previous attachments",
    "rail.next": "Next attachments",
    "rail.file": "File",
    "rail.preview": "Preview: {name}",
    "rail.edit": "Edit: {name}",
    "rail.remove": "Remove: {name}",
    "rail.retry": "Retry: {name}",
    "rail.uploading": "Uploading: {name}",
    "rail.uploadError": "Upload failed",
    "rail.close": "Close",
    "rail.drop": "Drop to add attachments",
    "rail.dropBlocked": "Attachments are unavailable",
    "rail.limits": "Up to {count} images, {size} each",
    "rail.full": "Image attachments are full. The original is unchanged. Free one slot and edit again.",
    "rail.notAdded": "The edit could not be added. The original is unchanged. Check the attachment size or count and retry.",
    "rail.uploadFailed": "The edit could not be uploaded. The original is unchanged. Try again.",
    "rail.sourceChanged": "The draft changed or is not editable. This image could not be replaced.",
    "rail.notesUnavailable": "The comments could not be added to the message draft. Open a conversation and save again.",
    "rail.notesInsertFailed": "The comments could not be added to the message draft. The original image is still available; try again.",
    "editor.title": "Edit image",
    "editor.pan": "Pan",
    "editor.panShortcut": "Pan (right-drag the image in any tool)",
    "editor.rectangle": "Rectangle",
    "editor.ellipse": "Ellipse",
    "editor.arrow": "Arrow",
    "editor.line": "Line",
    "editor.freehand": "Freehand",
    "editor.text": "Point note",
    "editor.crop": "Crop",
    "editor.colors": "Choose a color",
    "editor.undo": "Undo",
    "editor.strokeWidth": "Line width",
    "editor.strokeWidthHelp": "Line width (1\xD7 is the default)",
    "editor.strokeWidthDecrease": "Decrease line width",
    "editor.strokeWidthIncrease": "Increase line width",
    "editor.zoomIn": "Zoom in",
    "editor.zoomOut": "Zoom out",
    "editor.zoomReset": "Reset zoom",
    "editor.copy": "Copy to clipboard",
    "editor.copied": "Copied to clipboard",
    "editor.copyFailed": "Copy failed",
    "editor.cancel": "Cancel",
    "editor.done": "Done",
    "editor.apply": "Apply",
    "editor.saving": "Saving\u2026",
    "editor.loading": "Loading image\u2026",
    "editor.canvas": "Image canvas",
    "editor.canvasHelp": "Use the arrow keys to move the cursor, then Enter or Space to select a point.",
    "editor.panHelp": "Drag the image to move it, or scroll with the arrow keys.",
    "editor.freehandHelp": "Press Enter or Space to start a stroke. Draw with the arrow keys, then press Enter or Space to finish.",
    "editor.lineHelp": "Drag to draw a straight line. Press Enter or Space to set the start, move with the arrow keys, then press Enter or Space to finish.",
    "editor.textLabel": "Point note",
    "editor.textPlaceholder": "Add a point note\u2026",
    "editor.textHelp": "Click an empty spot to add a point; drag a numbered point to move it, or click to expand or collapse its note. Notes go into a compact image-attachment block in the message draft, not the image; re-editing replaces the block and removing all notes deletes it. Enter saves; Shift+Enter adds a line.",
    "editor.noteMarker": "Image note {number}; use arrow keys to move",
    "editor.noteMarkerHelp": "Drag or use the arrow keys to move; hold Shift for fine movement. Click to expand or collapse the note.",
    "editor.noteMoved": "Image note {number} moved.",
    "editor.red": "Red",
    "editor.yellow": "Yellow",
    "editor.green": "Green",
    "editor.blue": "Blue",
    "editor.white": "White",
    "editor.black": "Black",
    "editor.animated": "Animated images cannot be edited.",
    "editor.loadError": "This image could not be opened.",
    "editor.exportError": "Could not export the image. It may be too large.",
    "editor.saveError": "The edited image could not be saved."
  }
};

// modules/chat-image-editor/locale/zh.json
var zh_default = {
  meta: {
    title: "\u804A\u5929\u56FE\u7247\u7F16\u8F91",
    description: "\u70B9\u5F85\u53D1\u9001\u7684\u9759\u6001\u56FE\u7247\u7F29\u7565\u56FE\u5373\u53EF\u6807\u6CE8\u548C\u88C1\u526A\u3002\u70B9\u4F4D\u5907\u6CE8\u4F1A\u4EE5\u56FE\u7247\u9644\u4EF6\u5757\u548C\u7D27\u51D1\u5750\u6807\u683C\u5F0F\u5199\u5165\u804A\u5929\u8349\u7A3F\uFF0C\u4E0D\u4F1A\u70D9\u8FDB\u56FE\u7247\uFF1B\u91CD\u65B0\u7F16\u8F91\u4F1A\u66F4\u65B0\u539F\u5757\u3002\u652F\u6301\u9759\u6001 PNG\u3001JPEG\u3001WebP\uFF1B\u7F16\u8F91\u7248\u786E\u8BA4\u53EF\u7528\u540E\u66FF\u6362\u8349\u7A3F\u56FE\u7247\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u53D1\u9001\u3002"
  },
  ui: {
    "rail.attachments": "\u5F85\u53D1\u9001\u9644\u4EF6",
    "rail.image": "\u56FE\u7247",
    "rail.previous": "\u4E0A\u4E00\u7EC4\u9644\u4EF6",
    "rail.next": "\u4E0B\u4E00\u7EC4\u9644\u4EF6",
    "rail.file": "\u6587\u4EF6",
    "rail.preview": "\u9884\u89C8\uFF1A{name}",
    "rail.edit": "\u7F16\u8F91\uFF1A{name}",
    "rail.remove": "\u79FB\u9664\uFF1A{name}",
    "rail.retry": "\u91CD\u8BD5\uFF1A{name}",
    "rail.uploading": "\u6B63\u5728\u4E0A\u4F20\uFF1A{name}",
    "rail.uploadError": "\u4E0A\u4F20\u5931\u8D25",
    "rail.close": "\u5173\u95ED",
    "rail.drop": "\u677E\u5F00\u4EE5\u6DFB\u52A0\u9644\u4EF6",
    "rail.dropBlocked": "\u5F53\u524D\u65E0\u6CD5\u6DFB\u52A0\u9644\u4EF6",
    "rail.limits": "\u6700\u591A {count} \u5F20\u56FE\u7247\uFF0C\u6BCF\u5F20\u4E0D\u8D85\u8FC7 {size}",
    "rail.full": "\u56FE\u7247\u9644\u4EF6\u5DF2\u6EE1\uFF0C\u539F\u56FE\u672A\u6539\u52A8\u3002\u8BF7\u5148\u817E\u51FA\u4E00\u4E2A\u4F4D\u7F6E\uFF0C\u518D\u7F16\u8F91\u3002",
    "rail.notAdded": "\u672A\u80FD\u6DFB\u52A0\u7F16\u8F91\u7248\uFF0C\u539F\u56FE\u672A\u6539\u52A8\u3002\u8BF7\u68C0\u67E5\u9644\u4EF6\u5927\u5C0F\u6216\u6570\u91CF\u540E\u91CD\u8BD5\u3002",
    "rail.uploadFailed": "\u7F16\u8F91\u7248\u672A\u80FD\u4E0A\u4F20\uFF0C\u539F\u56FE\u672A\u6539\u52A8\u3002\u8BF7\u91CD\u8BD5\u3002",
    "rail.sourceChanged": "\u8349\u7A3F\u5DF2\u53D8\u66F4\u6216\u5F53\u524D\u4E0D\u53EF\u7F16\u8F91\uFF0C\u65E0\u6CD5\u66FF\u6362\u8FD9\u5F20\u56FE\u7247\u3002",
    "rail.notesUnavailable": "\u5907\u6CE8\u65E0\u6CD5\u5199\u5165\u804A\u5929\u8349\u7A3F\u3002\u8BF7\u5148\u6253\u5F00\u4F1A\u8BDD\uFF0C\u518D\u91CD\u65B0\u4FDD\u5B58\u3002",
    "rail.notesInsertFailed": "\u5907\u6CE8\u672A\u80FD\u5199\u5165\u6D88\u606F\u8349\u7A3F\uFF0C\u539F\u56FE\u4ECD\u4FDD\u7559\u3002\u8BF7\u91CD\u8BD5\u3002",
    "editor.title": "\u7F16\u8F91\u56FE\u7247",
    "editor.pan": "\u62D6\u52A8",
    "editor.panShortcut": "\u62D6\u52A8\uFF08\u4EFB\u610F\u5DE5\u5177\u4E0B\u90FD\u53EF\u4EE5\u6309\u4F4F\u9F20\u6807\u53F3\u952E\u62D6\u52A8\u56FE\u7247\uFF09",
    "editor.rectangle": "\u77E9\u5F62",
    "editor.ellipse": "\u692D\u5706",
    "editor.arrow": "\u7BAD\u5934",
    "editor.line": "\u76F4\u7EBF",
    "editor.freehand": "\u753B\u7B14",
    "editor.text": "\u70B9\u4F4D\u5907\u6CE8",
    "editor.crop": "\u88C1\u526A",
    "editor.colors": "\u9009\u62E9\u989C\u8272",
    "editor.undo": "\u64A4\u9500",
    "editor.strokeWidth": "\u7EBF\u5BBD",
    "editor.strokeWidthHelp": "\u7EBF\u5BBD\uFF081\xD7 \u4E3A\u9ED8\u8BA4\u7C97\u7EC6\uFF09",
    "editor.strokeWidthDecrease": "\u51CF\u5C0F\u7EBF\u5BBD",
    "editor.strokeWidthIncrease": "\u589E\u5927\u7EBF\u5BBD",
    "editor.zoomIn": "\u653E\u5927",
    "editor.zoomOut": "\u7F29\u5C0F",
    "editor.zoomReset": "\u91CD\u7F6E\u7F29\u653E",
    "editor.copy": "\u590D\u5236\u5230\u526A\u8D34\u677F",
    "editor.copied": "\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F",
    "editor.copyFailed": "\u590D\u5236\u5931\u8D25",
    "editor.cancel": "\u53D6\u6D88",
    "editor.done": "\u5B8C\u6210",
    "editor.apply": "\u786E\u5B9A",
    "editor.saving": "\u6B63\u5728\u4FDD\u5B58\u2026",
    "editor.loading": "\u6B63\u5728\u52A0\u8F7D\u56FE\u7247\u2026",
    "editor.canvas": "\u56FE\u7247\u7ED8\u677F",
    "editor.canvasHelp": "\u65B9\u5411\u952E\u79FB\u52A8\u5149\u6807\uFF0CEnter \u6216\u7A7A\u683C\u9009\u62E9\u4F4D\u7F6E\u3002",
    "editor.panHelp": "\u62D6\u62FD\u56FE\u7247\u8C03\u6574\u4F4D\u7F6E\uFF0C\u6216\u7528\u65B9\u5411\u952E\u6EDA\u52A8\u3002",
    "editor.freehandHelp": "\u6309 Enter \u6216\u7A7A\u683C\u5F00\u59CB\u753B\u7EBF\uFF0C\u7528\u65B9\u5411\u952E\u753B\u7EBF\uFF0C\u518D\u6309 Enter \u6216\u7A7A\u683C\u7ED3\u675F\u3002",
    "editor.lineHelp": "\u62D6\u52A8\u7ED8\u5236\u76F4\u7EBF\uFF1B\u6309 Enter \u6216\u7A7A\u683C\u786E\u5B9A\u8D77\u70B9\uFF0C\u7528\u65B9\u5411\u952E\u79FB\u52A8\u5149\u6807\uFF0C\u518D\u6309 Enter \u6216\u7A7A\u683C\u5B8C\u6210\u3002",
    "editor.textLabel": "\u70B9\u4F4D\u5907\u6CE8",
    "editor.textPlaceholder": "\u6DFB\u52A0\u70B9\u4F4D\u5907\u6CE8\u2026",
    "editor.textHelp": "\u5728\u56FE\u7247\u7A7A\u767D\u5904\u70B9\u51FB\u6DFB\u52A0\u70B9\u4F4D\uFF1B\u62D6\u52A8\u7F16\u53F7\u70B9\u4F4D\u53EF\u79FB\u52A8\uFF0C\u70B9\u51FB\u53EF\u5C55\u5F00\u6216\u6536\u8D77\u5907\u6CE8\u6846\u3002\u5907\u6CE8\u4F1A\u4EE5\u56FE\u7247\u9644\u4EF6\u5757\u548C\u7D27\u51D1\u5750\u6807\u683C\u5F0F\u5199\u5165\u804A\u5929\u8349\u7A3F\uFF0C\u4E0D\u4F1A\u7ED8\u5236\u8FDB\u56FE\u7247\uFF1B\u91CD\u65B0\u7F16\u8F91\u4F1A\u66F4\u65B0\u539F\u5757\uFF0C\u5220\u9664\u5168\u90E8\u5907\u6CE8\u4F1A\u79FB\u9664\u6574\u5757\u3002Enter \u4FDD\u5B58\uFF0CShift+Enter \u6362\u884C\u3002",
    "editor.noteMarker": "\u70B9\u4F4D\u5907\u6CE8 {number}\uFF0C\u6309\u65B9\u5411\u952E\u79FB\u52A8",
    "editor.noteMarkerHelp": "\u62D6\u52A8\u6216\u4F7F\u7528\u65B9\u5411\u952E\u79FB\u52A8\uFF1BShift+\u65B9\u5411\u952E\u5FAE\u8C03\uFF1B\u70B9\u51FB\u70B9\u4F4D\u5C55\u5F00\u6216\u6536\u8D77\u5907\u6CE8\u6846\u3002",
    "editor.noteMoved": "\u70B9\u4F4D\u5907\u6CE8 {number} \u5DF2\u79FB\u52A8\u3002",
    "editor.red": "\u7EA2\u8272",
    "editor.yellow": "\u9EC4\u8272",
    "editor.green": "\u7EFF\u8272",
    "editor.blue": "\u84DD\u8272",
    "editor.white": "\u767D\u8272",
    "editor.black": "\u9ED1\u8272",
    "editor.animated": "\u4E0D\u652F\u6301\u7F16\u8F91\u52A8\u56FE\u3002",
    "editor.loadError": "\u65E0\u6CD5\u8BFB\u53D6\u8FD9\u5F20\u56FE\u7247\u3002",
    "editor.exportError": "\u65E0\u6CD5\u5BFC\u51FA\u56FE\u7247\uFF0C\u56FE\u7247\u53EF\u80FD\u8FC7\u5927\u3002",
    "editor.saveError": "\u65E0\u6CD5\u4FDD\u5B58\u7F16\u8F91\u540E\u7684\u56FE\u7247\u3002"
  }
};

// modules/chat-image-editor/editor-document.js
var colors = { red: "#ed3434", yellow: "#ffce3a", green: "#24bf75", blue: "#3079f3", white: "#fff", black: "#161616" };
var directions = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] };
var strokeWidthRange = { min: 0.25, max: 3, step: 0.25 };
var MAX_PREVIEW_SIDE = 1440;
var MAX_ZOOM_SIDE = 4096;
function clampPoint({ x, y }, { x: left, y: top, width, height }) {
  return { x: Math.max(left, Math.min(left + width, x)), y: Math.max(top, Math.min(top + height, y)) };
}
function cropBounds(start, end, viewport) {
  const a = clampPoint(start, viewport);
  const b = clampPoint(end, viewport);
  if (a.x === b.x || a.y === b.y) return null;
  const x = Math.floor(Math.min(a.x, b.x));
  const y = Math.floor(Math.min(a.y, b.y));
  return { x, y, width: Math.ceil(Math.max(a.x, b.x)) - x, height: Math.ceil(Math.max(a.y, b.y)) - y };
}
function previewSize(width, height, zoom = 1) {
  const cap = Math.min(MAX_ZOOM_SIDE, Math.max(MAX_PREVIEW_SIDE, Math.round(MAX_PREVIEW_SIDE * zoom)));
  const scale = Math.min(1, cap / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
function pointInView(point, view) {
  return Boolean(view) && point.x >= view.x && point.x <= view.x + view.width && point.y >= view.y && point.y <= view.y + view.height;
}
function notesForView(operations, view) {
  return operations.filter((op) => op.kind === "note" && op.text.trim() && pointInView(op.a, view)).map((op) => ({ ...op, a: { x: op.a.x - view.x, y: op.a.y - view.y }, view: { x: 0, y: 0, width: view.width, height: view.height } }));
}
function notesChanged(notes, previousNotes) {
  if (notes.length !== previousNotes.length) return true;
  return notes.some((note, index) => {
    const previous = previousNotes[index];
    return !previous || previous.id !== note.id || previous.text.trim() !== note.text.trim() || previous.a.x !== note.a.x || previous.a.y !== note.a.y || previous.view.width !== note.view.width || previous.view.height !== note.view.height;
  });
}
function pendingNoteOperations(list, active, view) {
  if (!active) return list;
  const value = active.value.trim();
  if (active.index === null) return value ? [...list.filter((op) => op.kind !== "note-move" || op.id !== active.noteId), { kind: "note", id: active.noteId, a: active.point, text: value, view }] : list.filter((op) => op.kind !== "note-move" || op.id !== active.noteId);
  const index = list.findIndex((op) => op.kind === "note" && op.id === active.noteId);
  if (index < 0) return list;
  if (!value) return list.filter((op, current) => current !== index && !(op.kind === "note-move" && op.id === active.noteId));
  return list.map((op, current) => current === index ? { ...op, text: value } : op);
}
function moveNoteOperations(operations, noteId, point) {
  return operations.map((op) => op.kind === "note" && op.id === noteId ? { ...op, a: point } : op);
}
function notePointFromPointer(pointerPoint, offset, view) {
  return clampPoint({ x: pointerPoint.x + offset.x, y: pointerPoint.y + offset.y }, view);
}
function recordNoteMove(operations, noteId, from, to) {
  if (from.x === to.x && from.y === to.y) return operations;
  return [...operations, { kind: "note-move", id: noteId, from }];
}
function sameOperations(a, b) {
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}
function pushHistory(state, operations, kind) {
  return [...state.history, { operations, kind }];
}
function createEditorDocument({ width = null, height = null, initialNotes = [] } = {}) {
  return {
    width,
    height,
    initialNotes,
    operations: initialNotes.map((note) => ({ ...note, a: { ...note.a } })),
    history: [],
    nextNoteId: Math.max(0, ...initialNotes.map((note) => note.id || 0)) + 1,
    tool: "rectangle",
    color: "red",
    strokeWidth: 1,
    editing: null,
    pointer: null,
    anchor: null,
    cursor: null,
    keyboardStroke: null,
    draft: null,
    noteDrag: null,
    suppressNoteClick: null
  };
}
function viewOf(state) {
  return state.operations.findLast((op) => op.kind === "crop")?.view ?? (state.width == null ? null : { x: 0, y: 0, width: state.width, height: state.height });
}
function hasChanges(state, list) {
  const view = viewOf(state);
  if (!view || !list) return false;
  return list.some((op) => op.kind !== "note" && op.kind !== "note-move") || notesChanged(notesForView(list, view), state.initialNotes);
}
function snapshot(state) {
  const view = viewOf(state);
  const editing = state.editing;
  const activeIndex = editing?.index === null ? -1 : state.operations.findIndex((op) => op.kind === "note" && op.id === editing?.noteId);
  const visibleOperations = activeIndex >= 0 ? state.operations.filter((_, index) => index !== activeIndex) : state.operations;
  let preview = state.draft;
  if (editing?.value.trim()) {
    if (editing.index === null) preview = { kind: "note", id: editing.noteId, a: editing.point, text: editing.value, view };
    else preview = activeIndex >= 0 ? { ...state.operations[activeIndex], text: editing.value } : null;
  }
  const visibleNotes = view ? state.operations.filter((op) => op.kind === "note" && pointInView(op.a, view)) : [];
  return {
    ...state,
    view,
    visibleNotes,
    draggingNoteId: state.noteDrag?.moved ? state.noteDrag.noteId : null,
    overlay: view ? {
      operations: visibleOperations,
      preview,
      anchor: editing ? null : state.anchor,
      cursor: editing ? null : state.cursor
    } : null,
    dirty: view ? hasChanges(state, pendingNoteOperations(state.operations, editing, view)) : false
  };
}
function makeOperation(state, a, b, points) {
  const kind = state.tool;
  if (["rectangle", "ellipse", "crop"].includes(kind) && (a.x === b.x || a.y === b.y)) return null;
  if ((kind === "arrow" || kind === "line") && a.x === b.x && a.y === b.y) return null;
  const view = viewOf(state);
  const edge = Math.min(view.width, view.height);
  return { kind, a, b, points, color: colors[state.color], weight: Math.max(1, edge / 135 * state.strokeWidth), size: Math.max(8, Math.round(edge / 18)), view };
}
function resetGesture(state) {
  return { ...state, pointer: null, keyboardStroke: null, anchor: null, draft: null };
}
function setNotePoint(state, noteId, point) {
  const editing = state.editing?.noteId === noteId ? { ...state.editing, point } : state.editing;
  return { ...state, editing, operations: moveNoteOperations(state.operations, noteId, point) };
}
function cancelMarkerDrag(state, noteId) {
  const drag = state.noteDrag;
  if (!drag || drag.noteId !== noteId) return state;
  let next = { ...state, noteDrag: null };
  if (drag.moved) next = setNotePoint(next, drag.noteId, drag.origin);
  return next;
}
function finishEditState(state) {
  const active = state.editing;
  if (!active) return { state, effects: [] };
  let next = cancelMarkerDrag(state, active.noteId);
  const before = next.operations;
  next = { ...next, editing: null, anchor: null, draft: null };
  next = { ...next, operations: pendingNoteOperations(before, active, viewOf(next)) };
  if (!sameOperations(before, next.operations)) next = { ...next, history: pushHistory(next, before, "note") };
  const effects = [];
  if (active.value.trim()) effects.push({ type: "clearError" });
  effects.push({ type: "focusBoard" });
  return { state: next, effects };
}
function cancelEditState(state) {
  const active = state.editing;
  if (!active) return { state, effects: [], cancelled: false };
  let next = cancelMarkerDrag(state, active.noteId);
  next = { ...next, editing: null };
  if (active.index === null) next = { ...next, operations: next.operations.filter((op) => op.kind !== "note-move" || op.id !== active.noteId) };
  return { state: next, effects: [{ type: "focusBoard" }], cancelled: true };
}
function toggleNoteState(state, noteId) {
  const active = state.editing;
  if (active?.noteId === noteId) return finishEditState(state);
  const finished = active ? finishEditState(state) : { state, effects: [] };
  const list = finished.state.operations;
  const index = list.findIndex((op) => op.kind === "note" && op.id === noteId);
  if (index < 0) return finished;
  const operation = list[index];
  return {
    state: { ...finished.state, editing: { index, noteId, point: operation.a, value: operation.text } },
    effects: finished.effects
  };
}
function commitOperation(state, op) {
  if (!op) return { state, effects: [], committed: false };
  let committed = op;
  let cursor = state.cursor;
  if (op.kind === "crop") {
    const view = viewOf(state);
    const box = cropBounds(op.a, op.b, view);
    if (!box || box.width === view.width && box.height === view.height) return { state, effects: [], committed: false };
    committed = { kind: "crop", view: box };
    if (cursor) cursor = clampPoint(cursor, box);
  }
  const next = {
    ...state,
    cursor,
    anchor: null,
    draft: null,
    operations: [...state.operations, committed],
    history: pushHistory(state, state.operations, "operation")
  };
  return { state: next, effects: [{ type: "clearError" }], committed: true };
}
function selectPointState(state, point) {
  if (state.tool === "freehand") return commitOperation(state, makeOperation(state, point, point, [point]));
  if (state.tool === "text") {
    const editing = { index: null, noteId: state.nextNoteId, point, value: "" };
    return { state: { ...state, editing, nextNoteId: state.nextNoteId + 1 }, effects: [] };
  }
  if (state.anchor) {
    const result = commitOperation(state, makeOperation(state, state.anchor, point));
    if (result.committed) return result;
    return { state: { ...state, anchor: point, draft: null }, effects: [] };
  }
  return { state: { ...state, anchor: point }, effects: [] };
}
function step(state, intent) {
  switch (intent.type) {
    case "load":
      return { state: { ...state, width: intent.width, height: intent.height }, effects: [] };
    case "tool":
      return { state: { ...resetGesture(state), tool: intent.tool }, effects: [] };
    case "color":
      return state.color === intent.color ? { state, effects: [] } : { state: { ...state, color: intent.color }, effects: [] };
    case "stroke-width": {
      if (!Number.isFinite(intent.value)) return { state, effects: [] };
      const value = Math.min(strokeWidthRange.max, Math.max(strokeWidthRange.min, intent.value));
      return value === state.strokeWidth ? { state, effects: [] } : { state: { ...state, strokeWidth: value }, effects: [] };
    }
    case "pointer-down": {
      if (state.pointer) return { state, effects: [] };
      const wasEditing = Boolean(state.editing);
      const finished = wasEditing ? finishEditState(state) : { state, effects: [] };
      let next = finished.state;
      const effects = [...finished.effects];
      if (wasEditing && next.tool === "text") return { state: next, effects };
      if (next.keyboardStroke) next = resetGesture(next);
      const pointer = { pointerId: intent.pointerId, start: intent.point, points: [intent.point], moved: false };
      next = { ...next, pointer, cursor: null };
      if (next.tool === "freehand") next = { ...next, draft: makeOperation(next, intent.point, intent.point, pointer.points) };
      return { state: next, effects };
    }
    case "pointer-move": {
      if (state.tool === "text") return { state, effects: [] };
      if (state.pointer && state.pointer.pointerId !== intent.pointerId) return { state, effects: [] };
      let next = state;
      if (state.pointer) {
        const pointer2 = state.pointer;
        const moved = pointer2.moved || Boolean(intent.moved);
        const points = state.tool === "freehand" ? [...pointer2.points, intent.point] : pointer2.points;
        next = { ...state, pointer: { ...pointer2, moved, points } };
      }
      const pointer = next.pointer;
      const start = next.anchor ?? (pointer?.moved || next.tool === "freehand" ? pointer?.start : null);
      if (start) next = { ...next, draft: makeOperation(next, start, intent.point, pointer?.points) };
      return { state: next, effects: [] };
    }
    case "pointer-up": {
      if (!state.pointer || state.pointer.pointerId !== intent.pointerId) return { state, effects: [] };
      const pointer = state.pointer;
      let next = { ...state, pointer: null, draft: null };
      let result;
      if (next.tool === "freehand") {
        let points = pointer.points;
        const last = points.at(-1);
        if (intent.point.x !== last.x || intent.point.y !== last.y) points = [...points, intent.point];
        result = commitOperation(next, makeOperation(next, pointer.start, intent.point, points));
      } else if (next.tool !== "text" && (pointer.moved || intent.moved)) {
        result = commitOperation(next, makeOperation(next, next.anchor ?? pointer.start, intent.point));
      } else {
        result = selectPointState(next, intent.point);
      }
      return { state: result.state, effects: result.effects };
    }
    case "pointer-cancel":
      if (!state.pointer || state.pointer.pointerId !== intent.pointerId) return { state, effects: [] };
      return { state: { ...state, pointer: null, draft: null }, effects: [] };
    case "pointer-leave":
      if (state.pointer || !state.draft) return { state, effects: [] };
      return { state: { ...state, draft: null }, effects: [] };
    case "blur": {
      let next = { ...state, cursor: null, keyboardStroke: null };
      const pointerActive = intent.pointerActive ?? Boolean(state.pointer);
      if (!pointerActive) next = { ...next, draft: null };
      return { state: next, effects: [] };
    }
    case "key": {
      if (state.pointer || state.tool === "pan") return { state, effects: [] };
      const dir = directions[intent.key];
      const isKeyUp = Boolean(intent.up);
      if (intent.repeat && intent.key === "Enter") return { state, effects: [] };
      const view = viewOf(state);
      if (dir) {
        if (isKeyUp) return { state, effects: [] };
        const dx = intent.shiftKey ? 1 : Math.max(1, view.width / 40);
        const dy = intent.shiftKey ? 1 : Math.max(1, view.height / 40);
        const cursor = clampPoint({ x: intent.current.x + dir[0] * dx, y: intent.current.y + dir[1] * dy }, view);
        let next2 = { ...state, cursor };
        if (state.keyboardStroke && (cursor.x !== intent.current.x || cursor.y !== intent.current.y)) {
          const points = [...state.keyboardStroke, cursor];
          next2 = { ...next2, keyboardStroke: points, draft: makeOperation(next2, points[0], cursor, points) };
        } else if (state.anchor) {
          next2 = { ...next2, draft: makeOperation(next2, state.anchor, cursor) };
        }
        return { state: next2, effects: [] };
      }
      if (intent.key === "Enter" && isKeyUp) return { state, effects: [] };
      if (intent.key === " " && !isKeyUp) return { state, effects: [] };
      if (intent.key !== " " && intent.key !== "Enter") return { state, effects: [] };
      let next = { ...state, cursor: intent.current };
      if (next.tool !== "freehand") return selectPointState(next, intent.current);
      if (state.keyboardStroke) {
        const points = state.keyboardStroke;
        return commitOperation({ ...next, keyboardStroke: null }, makeOperation(next, points[0], intent.current, points));
      }
      const stroke = [intent.current];
      return { state: { ...next, keyboardStroke: stroke, draft: makeOperation(next, intent.current, intent.current, stroke) }, effects: [] };
    }
    case "note-click": {
      if (state.noteDrag) return { state, effects: [] };
      const next = { ...state, suppressNoteClick: null };
      if (state.suppressNoteClick === intent.noteId && intent.detail > 0) return { state: next, effects: [] };
      return toggleNoteState(next, intent.noteId);
    }
    case "note-drag-start": {
      if (state.noteDrag) return { state, effects: [] };
      const noteDrag = {
        pointerId: intent.pointerId,
        noteId: intent.noteId,
        origin: intent.point,
        offset: { x: intent.point.x - intent.rawPoint.x, y: intent.point.y - intent.rawPoint.y },
        moved: false,
        before: state.operations
      };
      return { state: { ...state, noteDrag }, effects: [] };
    }
    case "note-drag-move": {
      const drag = state.noteDrag;
      if (!drag || drag.pointerId !== intent.pointerId) return { state, effects: [] };
      if (!drag.moved && !intent.moved) return { state, effects: [] };
      const next = drag.moved ? state : { ...state, noteDrag: { ...drag, moved: true } };
      const point = notePointFromPointer(intent.rawPoint, next.noteDrag.offset, viewOf(next));
      return { state: setNotePoint(next, next.noteDrag.noteId, point), effects: [] };
    }
    case "note-drag-end": {
      const drag = state.noteDrag;
      if (!drag || drag.pointerId !== intent.pointerId) return { state, effects: [] };
      const moved = drag.moved || Boolean(intent.moved);
      let next = { ...state, noteDrag: null };
      if (!moved) return { state: next, effects: [] };
      const point = notePointFromPointer(intent.rawPoint, drag.offset, viewOf(next));
      next = setNotePoint(next, drag.noteId, point);
      const movingDraft = next.editing?.noteId === drag.noteId && next.editing.index === null;
      if (!movingDraft) {
        const operations = recordNoteMove(next.operations, drag.noteId, drag.origin, point);
        if (operations !== next.operations) {
          next = { ...next, operations, history: pushHistory(next, drag.before, "note-move") };
        }
      }
      next = { ...next, suppressNoteClick: drag.noteId };
      const effects = [];
      if (point.x !== drag.origin.x || point.y !== drag.origin.y) effects.push({ type: "announceNoteMoved", noteId: drag.noteId });
      if (next.editing?.noteId === drag.noteId) effects.push({ type: "scrollNoteIntoView" });
      return { state: next, effects };
    }
    case "note-drag-cancel": {
      const drag = state.noteDrag;
      if (!drag || drag.pointerId !== intent.pointerId) return { state, effects: [] };
      let next = { ...state, noteDrag: null };
      if (drag.moved) next = setNotePoint(next, drag.noteId, drag.origin);
      return { state: next, effects: [] };
    }
    case "note-key": {
      if (state.noteDrag) return { state, effects: [] };
      const dir = directions[intent.key];
      if (!dir) return { state, effects: [] };
      const view = viewOf(state);
      const stepSize = intent.shiftKey ? 1 : Math.max(1, Math.min(view.width, view.height) / 40);
      const point = clampPoint({ x: intent.point.x + dir[0] * stepSize, y: intent.point.y + dir[1] * stepSize }, view);
      if (point.x === intent.point.x && point.y === intent.point.y) return { state, effects: [] };
      let next = setNotePoint(state, intent.noteId, point);
      if (!(next.editing?.noteId === intent.noteId && next.editing.index === null)) {
        next = {
          ...next,
          operations: recordNoteMove(next.operations, intent.noteId, intent.point, point),
          history: pushHistory(next, state.operations, "note-move")
        };
      }
      return { state: next, effects: [{ type: "reveal", point }, { type: "announceNoteMoved", noteId: intent.noteId }] };
    }
    case "edit-change":
      if (!state.editing) return { state, effects: [] };
      return { state: { ...state, editing: { ...state.editing, value: intent.value } }, effects: [] };
    case "edit-finish":
      return finishEditState(state);
    case "edit-cancel":
      return cancelEditState(state);
    case "undo": {
      let next = resetGesture(state);
      const entry = next.history.at(-1);
      if (next.editing) {
        if (entry?.kind === "note-move") {
          next = { ...next, operations: entry.operations, history: next.history.slice(0, -1) };
          const restored = next.operations.find((op) => op.kind === "note" && op.id === next.editing.noteId);
          if (restored) next = { ...next, editing: { ...next.editing, point: restored.a } };
          return { state: next, effects: [{ type: "clearError" }] };
        }
        return cancelEditState(next);
      }
      if (!entry) return { state: next, effects: [] };
      next = { ...next, operations: entry.operations, history: next.history.slice(0, -1) };
      return { state: next, effects: [{ type: "clearError" }] };
    }
    case "save": {
      const view = viewOf(state);
      if (!view) return { state, effects: [] };
      const next = pendingNoteOperations(state.operations, state.editing, view);
      if (!hasChanges(state, next)) return { state, effects: [] };
      const after = {
        ...resetGesture(state),
        operations: next,
        editing: null,
        ...sameOperations(state.operations, next) ? {} : { history: pushHistory(state, state.operations, "note") }
      };
      const notes = notesForView(next, view);
      const commentsChanged = notesChanged(notes, state.initialNotes);
      return {
        state: after,
        effects: [
          { type: "clearError" },
          { type: "save", input: { view, operations: next, notes, commentsChanged } }
        ]
      };
    }
    default:
      return { state, effects: [] };
  }
}

// modules/chat-image-editor/editor.js
var MAX_ZOOM = 8;
var MAX_EXPORT_SIDE = 8192;
var MAX_EXPORT_PIXELS = 32 * 1024 * 1024;
var tools = { pan: Hand, rectangle: Square, ellipse: Circle, arrow: ArrowUpRight, line: Slash, freehand: Pencil, text: MessageSquarePlus, crop: Crop };
var pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
var tag = (bytes, offset, length = 4) => String.fromCharCode(...bytes.subarray(offset, offset + length));
var readBytes = async (file, offset, length) => new Uint8Array(await file.slice(offset, offset + length).arrayBuffer());
function isEditableImage(file) {
  return file?.type === "image/png" || file?.type === "image/jpeg" || file?.type === "image/webp";
}
async function inspectImageFormat(file) {
  const head = await readBytes(file, 0, 30);
  if (["GIF87a", "GIF89a"].includes(tag(head, 0, 6))) return "animated";
  if (file.type === "image/png" && pngSignature.every((byte, i) => head[i] === byte)) {
    let offset = 8;
    let windowStart = 0;
    let bytes = head;
    while (offset + 12 <= file.size) {
      if (offset + 8 > windowStart + bytes.length) {
        windowStart = offset;
        bytes = await readBytes(file, offset, 4096);
      }
      const i = offset - windowStart;
      const length = new DataView(bytes.buffer).getUint32(i);
      const chunk = tag(bytes, i + 4);
      const end = offset + length + 12;
      if (end > file.size || length > 2147483647) break;
      if (offset === 8 && (chunk !== "IHDR" || length !== 13)) break;
      if (chunk === "acTL" && length === 8) return "animated";
      if (chunk === "IDAT") return "static";
      if (chunk === "IEND") break;
      offset = end;
    }
  }
  if (file.type === "image/jpeg" && head[0] === 255 && head[1] === 216 && head[2] === 255) return "static";
  if (file.type === "image/webp" && head.length >= 20 && tag(head, 0) === "RIFF" && tag(head, 8) === "WEBP") {
    const size = new DataView(head.buffer);
    const riffEnd = size.getUint32(4, true) + 8;
    const chunkSize = size.getUint32(16, true);
    if (riffEnd <= file.size && 20 + chunkSize + chunkSize % 2 <= riffEnd) {
      const chunk = tag(head, 12);
      if (chunk === "VP8X" && chunkSize === 10) return head[20] & 2 ? "animated" : "static";
      if ((chunk === "VP8 " || chunk === "VP8L") && chunkSize > 0) return "static";
    }
  }
  return "invalid";
}
var scrollbarSide;
function scrollbarGutter() {
  if (scrollbarSide == null) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;top:-9999px;inline-size:100px;block-size:100px;overflow:scroll;scrollbar-width:thin";
    document.body.appendChild(probe);
    scrollbarSide = probe.offsetWidth - probe.clientWidth;
    probe.remove();
  }
  return scrollbarSide;
}
var noteBlockStart = (imageName) => `[image-attachment: ${JSON.stringify(imageName)}]`;
var noteBlockEnd = "[/image-attachment]";
var legacyNoteBlockStart = (imageName) => `\u3010Smoother DSH \u56FE\u7247\u6279\u6CE8\uFF1A${JSON.stringify(imageName)}\u3011`;
var legacyNoteBlockEnd = (imageName) => `\u3010/Smoother DSH \u56FE\u7247\u6279\u6CE8\uFF1A${JSON.stringify(imageName)}\u3011`;
function findNoteBlock(draft, imageNames) {
  for (const imageName of imageNames) {
    const formats = [
      { start: noteBlockStart(imageName), end: noteBlockEnd },
      { start: legacyNoteBlockStart(imageName), end: legacyNoteBlockEnd(imageName) },
      { start: legacyNoteBlockStart(imageName), end: "\u3010/Smoother DSH \u56FE\u7247\u6279\u6CE8\u3011" }
    ];
    for (const format of formats) {
      const start = draft.indexOf(format.start);
      if (start < 0) continue;
      const markerEnd = draft.indexOf(format.end, start + format.start.length);
      if (markerEnd < 0) continue;
      let end = markerEnd + format.end.length;
      let trailing = "";
      while (draft[end] === "\n" && trailing.length < 2) trailing += draft[end++];
      if (!trailing.length && draft.slice(end, end + 2) === "\r\n") {
        trailing = "\r\n";
        end += 2;
      }
      if (trailing === "\r\n" && draft.slice(end, end + 2) === "\r\n") {
        trailing += "\r\n";
        end += 2;
      }
      return { start, end, trailing };
    }
  }
  return null;
}
function detectOffset(offset, occurrences) {
  let shift = 0;
  for (const occurrence of occurrences) {
    if (!occurrence || !Number.isFinite(occurrence.offset) || !Number.isFinite(occurrence.length)) continue;
    if (occurrence.offset >= offset) break;
    if (occurrence.offset + occurrence.length <= offset) shift += Math.max(0, occurrence.length - 1);
    else return Math.max(0, occurrence.offset - shift + 1);
  }
  return Math.max(0, offset - shift);
}
function commentInsertion(text, draft, span, imageName, previousName = "", occurrences = []) {
  const existing = findNoteBlock(draft, [...new Set([imageName, previousName].filter(Boolean))]);
  const chips = [...occurrences].filter((item) => item && Number.isFinite(item.offset) && Number.isFinite(item.length)).sort((a, b) => a.offset - b.offset);
  const toDetect = (offset) => detectOffset(offset, chips);
  if (existing) {
    if (!text) {
      let start = existing.start;
      const separator = draft.slice(start - 4, start) === "\r\n\r\n" ? "\r\n\r\n" : draft.slice(Math.max(0, start - 2), start);
      if (start >= separator.length && (separator === "\n\n" || separator === "\r\n\r\n")) start -= separator.length;
      const before = draft.slice(0, start);
      const after = draft.slice(existing.end);
      return {
        text: before.trim() && after.trim() ? "\n\n" : "",
        span: { ...span, start: toDetect(start), end: toDetect(existing.end) }
      };
    }
    return {
      text: `${text}${existing.trailing}`,
      span: { ...span, start: toDetect(existing.start), end: toDetect(existing.end) }
    };
  }
  if (!text) return null;
  return {
    text: `${draft.trim() ? "\n\n" : ""}${text}

`,
    span: span ? { ...span, start: span.end, end: span.end } : null
  };
}
function noteContext(notes, imageName) {
  if (!notes.length) return "";
  const lines = notes.map((note) => {
    const x = (note.a.x / note.view.width * 100).toFixed(1);
    const y = (note.a.y / note.view.height * 100).toFixed(1);
    return `(${x}%, ${y}%): ${JSON.stringify(note.text.trim())}`;
  });
  return `[image-attachment: ${JSON.stringify(imageName)}]
${lines.join("\n")}
[/image-attachment]`;
}
function drawAnnotations(ctx, operations) {
  for (const op of operations) {
    if (op.kind === "crop" || op.kind === "note" || op.kind === "note-move") continue;
    const { a, b, color, weight } = op;
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = weight;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.beginPath();
    if (op.kind === "rectangle") {
      ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
    } else if (op.kind === "ellipse") {
      ctx.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(a.x - b.x) / 2, Math.abs(a.y - b.y) / 2, 0, 0, Math.PI * 2);
    } else if (op.kind === "arrow") {
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      const head = Math.min(weight * 5, Math.hypot(b.x - a.x, b.y - a.y) / 2);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.moveTo(b.x - head * Math.cos(angle - Math.PI / 6), b.y - head * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(b.x - head * Math.cos(angle + Math.PI / 6), b.y - head * Math.sin(angle + Math.PI / 6));
    } else if (op.kind === "line") {
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    } else if (op.points.length === 1) {
      ctx.arc(a.x, a.y, weight / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    } else {
      ctx.moveTo(a.x, a.y);
      for (const point of op.points) ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();
  }
}
function drawBase(canvas, image, view) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, view.x, view.y, view.width, view.height, 0, 0, canvas.width, canvas.height);
  return true;
}
function drawOverlay(canvas, view, operations, draft, anchor, cursor) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const sx = canvas.width / view.width;
  const sy = canvas.height / view.height;
  const unit = 1 / Math.min(sx, sy);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(sx, 0, 0, sy, -view.x * sx, -view.y * sy);
  drawAnnotations(ctx, operations);
  if (draft?.kind === "crop") {
    const box = cropBounds(draft.a, draft.b, view);
    if (box) {
      ctx.beginPath();
      ctx.rect(view.x, view.y, view.width, view.height);
      ctx.rect(box.x, box.y, box.width, box.height);
      ctx.fillStyle = "#0008";
      ctx.fill("evenodd");
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = unit * 2;
      ctx.setLineDash([unit * 5, unit * 4]);
      ctx.strokeRect(box.x, box.y, box.width, box.height);
      ctx.setLineDash([]);
    }
  } else if (draft) {
    drawAnnotations(ctx, [draft]);
  }
  for (const p of [anchor, cursor]) {
    if (!p) continue;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5 * unit, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#171717";
    ctx.lineWidth = 2 * unit;
    ctx.fill();
    ctx.stroke();
  }
}
async function exportPng(image, original, view, operations) {
  const { width, height } = view;
  if (Math.max(width, height) > MAX_EXPORT_SIDE || width * height > MAX_EXPORT_PIXELS) throw new Error("Canvas size limit");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  try {
    if (!drawBase(canvas, image, view)) throw new Error("Canvas context unavailable");
    const ctx = canvas.getContext("2d");
    ctx.translate(-view.x, -view.y);
    drawAnnotations(ctx, operations);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("PNG encoding failed");
    const name = original.name.replace(/\.[^.]+$/, "") || "image";
    const stem = /-edited$/i.test(name) ? name : `${name}-edited`;
    return new File([blob], `${stem}.png`, { type: "image/png" });
  } finally {
    canvas.width = canvas.height = 0;
  }
}
function createEditor(React2, createPortal3) {
  const { createElement: h3, useEffect: useEffect2, useId: useId3, useLayoutEffect: useLayoutEffect3, useRef: useRef3, useState: useState3 } = React2;
  return function Editor({ attachment, t, onClose, onSave, busy, error, dismissFailed, initialNotes = [] }) {
    const dialog = useRef3(null);
    const cancelButton = useRef3(null);
    const base = useRef3(null);
    const board = useRef3(null);
    const boardBox = useRef3(null);
    const viewport = useRef3(null);
    const zoomAnchor = useRef3(null);
    const pan = useRef3(null);
    const pointerClient = useRef3(null);
    const noteDragClient = useRef3(null);
    const noteDragElement = useRef3(null);
    const announcementId = useRef3(0);
    const savingLock = useRef3(false);
    const noteInput = useRef3(null);
    const paletteTimer = useRef3(null);
    const toastTimer = useRef3(null);
    const copyingLock = useRef3(false);
    const id = useId3();
    const file = attachment.file;
    const [source, setSource] = useState3(null);
    const [doc, setDoc] = useState3(() => createEditorDocument({ initialNotes }));
    const docRef = useRef3(doc);
    docRef.current = doc;
    const [zoom, setZoom] = useState3(1);
    const [moveAnnouncement, setMoveAnnouncement] = useState3("");
    const [saving, setSaving] = useState3(false);
    const [localError, setLocalError] = useState3("");
    const [paletteOpen, setPaletteOpen] = useState3(false);
    const [toast, setToast] = useState3("");
    const [copying, setCopying] = useState3(false);
    const image = source?.file === file ? source.image : null;
    const snap = snapshot(doc);
    const view = snap.view;
    const editing = snap.editing;
    const visibleNotes = snap.visibleNotes;
    const draggingNoteId = snap.draggingNoteId;
    const tool = doc.tool;
    const color = doc.color;
    const strokeWidth = doc.strokeWidth;
    const operations = doc.operations;
    const history = doc.history;
    const size = view && previewSize(view.width, view.height, zoom);
    const locked = busy || saving;
    const canDraw = Boolean(image && view && localError !== "loadError");
    const label = (key, values) => t("editor." + key, values);
    const paintSettingsDisabled = !canDraw || locked || ["crop", "pan", "text"].includes(tool);
    useEffect2(() => () => {
      clearTimeout(paletteTimer.current);
      clearTimeout(toastTimer.current);
    }, []);
    useEffect2(() => {
      if (!paintSettingsDisabled) return;
      clearTimeout(paletteTimer.current);
      setPaletteOpen(false);
    }, [paintSettingsDisabled]);
    function applyEffects(effects, state) {
      for (const effect of effects) {
        if (effect.type === "focusBoard") board.current?.focus({ preventScroll: true });
        else if (effect.type === "clearError") setLocalError("");
        else if (effect.type === "reveal") requestAnimationFrame(() => revealPoint(effect.point));
        else if (effect.type === "announceNoteMoved") announceNoteMoved(effect.noteId, state);
        else if (effect.type === "scrollNoteIntoView") requestAnimationFrame(() => noteInput.current?.scrollIntoView({ block: "nearest", inline: "nearest" }));
        else if (effect.type === "save") void saveExport(effect.input);
      }
    }
    function send(intent) {
      const before = docRef.current;
      const result = step(before, intent);
      const after = result.state;
      if (after !== before) {
        docRef.current = after;
        setDoc(after);
      }
      if (before.pointer && !after.pointer) {
        const pointerId = before.pointer.pointerId;
        if (board.current?.hasPointerCapture?.(pointerId)) board.current.releasePointerCapture(pointerId);
        pointerClient.current = null;
      }
      if (before.noteDrag && !after.noteDrag) {
        const pointerId = before.noteDrag.pointerId;
        const element = noteDragElement.current;
        if (element?.hasPointerCapture?.(pointerId)) element.releasePointerCapture(pointerId);
        noteDragElement.current = null;
        noteDragClient.current = null;
      }
      applyEffects(result.effects, after);
      return result;
    }
    function announceNoteMoved(noteId, state) {
      const visible = snapshot(state).visibleNotes;
      const noteIndex = visible.findIndex((op) => op.id === noteId);
      const number = noteIndex >= 0 ? noteIndex + 1 : visible.length + 1;
      const message2 = label("noteMoved", { number });
      const announcement = ++announcementId.current;
      setMoveAnnouncement("");
      requestAnimationFrame(() => {
        if (announcement === announcementId.current) setMoveAnnouncement(message2);
      });
    }
    async function saveExport(input) {
      savingLock.current = true;
      setSaving(true);
      let output;
      try {
        output = await exportPng(image, file, input.view, input.operations);
      } catch {
        setLocalError("exportError");
      }
      try {
        if (output) await onSave(output, input.commentsChanged, input.notes);
      } catch {
        setLocalError("saveError");
      } finally {
        savingLock.current = false;
        setSaving(false);
      }
    }
    function save2() {
      if (!image || locked || savingLock.current) return;
      send({ type: "save" });
    }
    function copyToast(key) {
      clearTimeout(toastTimer.current);
      setToast(key);
      toastTimer.current = setTimeout(() => setToast(""), 1800);
    }
    async function copyToClipboard() {
      if (!image || !view || locked || copyingLock.current) return;
      copyingLock.current = true;
      setCopying(true);
      try {
        const output = await exportPng(image, file, view, operations);
        if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error("Clipboard unavailable");
        await navigator.clipboard.write([new ClipboardItem({ "image/png": output })]);
        copyToast("copied");
      } catch {
        copyToast("copyFailed");
      } finally {
        copyingLock.current = false;
        setCopying(false);
      }
    }
    function hoverPalette() {
      if (paintSettingsDisabled) return;
      clearTimeout(paletteTimer.current);
      paletteTimer.current = setTimeout(() => setPaletteOpen(true), 120);
    }
    function leavePalette() {
      clearTimeout(paletteTimer.current);
      paletteTimer.current = setTimeout(() => setPaletteOpen(false), 150);
    }
    function pickColor(key) {
      clearTimeout(paletteTimer.current);
      setPaletteOpen(false);
      send({ type: "color", color: key });
    }
    function revealPoint(point) {
      const box = boardBox.current?.getBoundingClientRect();
      const vp = viewport.current;
      const rect = vp?.getBoundingClientRect();
      if (!box || !vp || !rect) return;
      const x = box.left + (point.x - view.x) / view.width * box.width;
      const y = box.top + (point.y - view.y) / view.height * box.height;
      const inset = 24;
      if (x < rect.left + inset) vp.scrollLeft += x - rect.left - inset;
      else if (x > rect.left + vp.clientWidth - inset) vp.scrollLeft += x - rect.left - vp.clientWidth + inset;
      if (y < rect.top + inset) vp.scrollTop += y - rect.top - inset;
      else if (y > rect.top + vp.clientHeight - inset) vp.scrollTop += y - rect.top - vp.clientHeight + inset;
    }
    useLayoutEffect3(() => {
      const node = dialog.current;
      node.style.setProperty("--dsh-ie-sb", scrollbarGutter() + "px");
      cancelButton.current.setAttribute("autofocus", "");
      node.showModal();
      return () => {
        if (node.open) node.close();
      };
    }, []);
    useEffect2(() => {
      let alive = true;
      let url;
      let decoded;
      const fresh = createEditorDocument({ initialNotes });
      docRef.current = fresh;
      setDoc(fresh);
      setLocalError("");
      void (async () => {
        try {
          const format = await inspectImageFormat(file);
          if (!alive) return;
          if (format !== "static") {
            setLocalError(format === "animated" ? "animated" : "loadError");
            return;
          }
          url = URL.createObjectURL(file);
          decoded = new Image();
          decoded.src = url;
          await decoded.decode();
          if (!decoded.naturalWidth || !decoded.naturalHeight) throw new Error("Image has no size");
          if (alive) {
            setSource({ image: decoded, file });
            send({ type: "load", width: decoded.naturalWidth, height: decoded.naturalHeight });
          }
        } catch {
          if (alive) setLocalError("loadError");
        }
      })();
      return () => {
        alive = false;
        decoded?.removeAttribute("src");
        if (url) URL.revokeObjectURL(url);
      };
    }, [file]);
    function applyZoom(next, clientX, clientY) {
      const value = Math.min(MAX_ZOOM, Math.max(1, next));
      if (value === zoom || !boardBox.current || !viewport.current) return;
      const box = boardBox.current.getBoundingClientRect();
      const vp = viewport.current;
      const rect = vp.getBoundingClientRect();
      const x = clientX ?? rect.left + vp.clientWidth / 2;
      const y = clientY ?? rect.top + vp.clientHeight / 2;
      zoomAnchor.current = { fx: (x - box.left) / box.width, fy: (y - box.top) / box.height, x, y };
      setZoom(value);
    }
    useLayoutEffect3(() => {
      const a = zoomAnchor.current;
      zoomAnchor.current = null;
      if (!a || !viewport.current || !boardBox.current) return;
      const box = boardBox.current.getBoundingClientRect();
      viewport.current.scrollLeft += box.left + a.fx * box.width - a.x;
      viewport.current.scrollTop += box.top + a.fy * box.height - a.y;
    }, [zoom]);
    useLayoutEffect3(() => {
      setZoom(1);
    }, [view?.x, view?.y, view?.width, view?.height]);
    useEffect2(() => {
      const vp = viewport.current;
      if (!vp || !canDraw) return;
      const wheel = (event) => {
        if (event.target instanceof Element && event.target.closest(".dsh-ie-note")) return;
        if (locked || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        event.preventDefault();
        const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? vp.clientHeight : 1;
        applyZoom(zoom * Math.exp(-event.deltaY * scale * 2e-3), event.clientX, event.clientY);
      };
      vp.addEventListener("wheel", wheel, { passive: false });
      return () => vp.removeEventListener("wheel", wheel);
    }, [canDraw, locked, zoom]);
    const paint = () => {
      if (!board.current || !snap.view || !snap.overlay) return;
      drawOverlay(board.current, snap.view, snap.overlay.operations, snap.overlay.preview, snap.overlay.anchor, snap.overlay.cursor);
    };
    useLayoutEffect3(() => {
      if (!image || !view || !base.current) return;
      if (!drawBase(base.current, image, view)) setLocalError("loadError");
    }, [image, view?.x, view?.y, view?.width, view?.height, size?.width, size?.height]);
    useLayoutEffect3(() => {
      paint();
    });
    useLayoutEffect3(() => {
      const input = noteInput.current;
      if (!input) return;
      input.focus();
      input.scrollIntoView({ block: "nearest", inline: "nearest" });
      input.setSelectionRange(input.value.length, input.value.length);
    }, [editing?.noteId]);
    function rawPointAtClient(clientX, clientY) {
      const rect = board.current.getBoundingClientRect();
      return {
        x: view.x + (clientX - rect.left) / rect.width * view.width,
        y: view.y + (clientY - rect.top) / rect.height * view.height
      };
    }
    function pointAtClient(clientX, clientY) {
      return clampPoint(rawPointAtClient(clientX, clientY), view);
    }
    function pointAt(event) {
      return pointAtClient(event.clientX, event.clientY);
    }
    function markerPointerDown(event, noteId, point) {
      event.stopPropagation();
      if (locked || savingLock.current || docRef.current.noteDrag || !event.isPrimary || event.button !== 0) return;
      const rawPoint = rawPointAtClient(event.clientX, event.clientY);
      const result = send({ type: "note-drag-start", pointerId: event.pointerId, noteId, point, rawPoint });
      if (result.state.noteDrag?.pointerId === event.pointerId) {
        noteDragClient.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
        noteDragElement.current = event.currentTarget;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
    function markerPointerMove(event) {
      event.stopPropagation();
      const drag = docRef.current.noteDrag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const client = noteDragClient.current;
      const moved = Boolean(client && Math.hypot(event.clientX - client.x, event.clientY - client.y) >= 4);
      if (!drag.moved && !moved) return;
      send({ type: "note-drag-move", pointerId: event.pointerId, rawPoint: rawPointAtClient(event.clientX, event.clientY), moved });
    }
    function finishMarkerDrag(event, cancelled = false) {
      event.stopPropagation();
      const drag = docRef.current.noteDrag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (cancelled) {
        send({ type: "note-drag-cancel", pointerId: event.pointerId });
        return;
      }
      const client = noteDragClient.current;
      const moved = Boolean(client && Math.hypot(event.clientX - client.x, event.clientY - client.y) >= 4);
      send({ type: "note-drag-end", pointerId: event.pointerId, rawPoint: rawPointAtClient(event.clientX, event.clientY), moved });
    }
    function markerKeyDown(event, noteId, point) {
      if (docRef.current.noteDrag) return;
      const direction = directions[event.key];
      if (!direction) return;
      event.preventDefault();
      send({ type: "note-key", noteId, point, key: event.key, shiftKey: event.shiftKey });
    }
    function markerProps(noteId, point) {
      return {
        onPointerDown: (event) => markerPointerDown(event, noteId, point),
        onPointerMove: markerPointerMove,
        onPointerUp: finishMarkerDrag,
        onPointerCancel: (event) => finishMarkerDrag(event, true),
        onLostPointerCapture: (event) => finishMarkerDrag(event, true),
        onKeyDown: (event) => markerKeyDown(event, noteId, point),
        onClick: (event) => {
          event.stopPropagation();
          if (docRef.current.noteDrag) return;
          send({ type: "note-click", noteId, detail: event.detail });
        }
      };
    }
    function pointerDown(event) {
      if (locked || savingLock.current || docRef.current.pointer || pan.current || !event.isPrimary) return;
      const rightDrag = event.pointerType === "mouse" && event.button === 2;
      if (!rightDrag && event.button !== 0) return;
      if (rightDrag || docRef.current.tool === "pan") {
        const vp = viewport.current;
        if (!vp) return;
        if (rightDrag) event.preventDefault();
        pan.current = {
          pointerId: event.pointerId,
          rightDrag,
          x: event.clientX,
          y: event.clientY,
          scrollLeft: vp.scrollLeft,
          scrollTop: vp.scrollTop
        };
        event.currentTarget.setPointerCapture(event.pointerId);
        board.current?.setAttribute("data-panning", "");
        return;
      }
      const point = pointAt(event);
      const result = send({ type: "pointer-down", pointerId: event.pointerId, point });
      if (result.state.pointer?.pointerId === event.pointerId) {
        pointerClient.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
    function pointerMove(event) {
      if (locked || !event.isPrimary) return;
      if (pan.current) {
        if (pan.current.pointerId !== event.pointerId) return;
        if (pan.current.rightDrag && (event.buttons & 2) === 0) {
          cancelPointer(event);
          event.currentTarget.releasePointerCapture(event.pointerId);
          return;
        }
        const vp = viewport.current;
        if (vp) {
          vp.scrollLeft = pan.current.scrollLeft - (event.clientX - pan.current.x);
          vp.scrollTop = pan.current.scrollTop - (event.clientY - pan.current.y);
        }
        return;
      }
      const client = pointerClient.current;
      const moved = Boolean(client && Math.hypot(event.clientX - client.x, event.clientY - client.y) >= 4);
      send({ type: "pointer-move", pointerId: event.pointerId, point: pointAt(event), moved });
    }
    function pointerUp(event) {
      if (pan.current) {
        if (pan.current.pointerId !== event.pointerId) return;
        cancelPointer(event);
        return;
      }
      const pointer = docRef.current.pointer;
      if (!pointer || pointer.pointerId !== event.pointerId) return;
      if (locked || savingLock.current) {
        send({ type: "pointer-cancel", pointerId: event.pointerId });
        pointerClient.current = null;
        return;
      }
      const client = pointerClient.current;
      const moved = Boolean(client && Math.hypot(event.clientX - client.x, event.clientY - client.y) >= 4);
      send({ type: "pointer-up", pointerId: event.pointerId, point: pointAt(event), moved });
      pointerClient.current = null;
    }
    function cancelPointer(event) {
      if (pan.current) {
        if (pan.current.pointerId !== event.pointerId) return;
        pan.current = null;
        board.current?.removeAttribute("data-panning");
        return;
      }
      send({ type: "pointer-cancel", pointerId: event.pointerId });
    }
    function visibleCenter() {
      const box = boardBox.current?.getBoundingClientRect();
      const vp = viewport.current;
      const rect = vp?.getBoundingClientRect();
      if (!view) return { x: 0, y: 0 };
      if (!box || !vp || !rect) return { x: view.x + view.width / 2, y: view.y + view.height / 2 };
      return clampPoint({
        x: view.x + (rect.left + vp.clientWidth / 2 - box.left) / box.width * view.width,
        y: view.y + (rect.top + vp.clientHeight / 2 - box.top) / box.height * view.height
      }, view);
    }
    function pointIsVisible(point) {
      const box = boardBox.current?.getBoundingClientRect();
      const vp = viewport.current;
      const rect = vp?.getBoundingClientRect();
      if (!box || !vp || !rect) return false;
      const x = box.left + (point.x - view.x) / view.width * box.width;
      const y = box.top + (point.y - view.y) / view.height * box.height;
      return x >= rect.left && x <= rect.left + vp.clientWidth && y >= rect.top && y <= rect.top + vp.clientHeight;
    }
    function keyboard(event, isKeyUp) {
      if (locked || savingLock.current || docRef.current.pointer || pan.current || event.altKey || event.ctrlKey || event.metaKey) return;
      const dir = Object.hasOwn(directions, event.key) ? directions[event.key] : null;
      if (docRef.current.tool === "pan") {
        if (dir && !isKeyUp) {
          event.preventDefault();
          viewport.current?.scrollBy({ left: dir[0] * 60, top: dir[1] * 60 });
        } else if (event.key === " ") event.preventDefault();
        return;
      }
      if (!(dir && !isKeyUp) && event.key !== " " && (event.key !== "Enter" || isKeyUp)) return;
      event.preventDefault();
      if (event.repeat && event.key === "Enter") return;
      const state = docRef.current;
      const current = state.cursor && pointIsVisible(state.cursor) ? state.cursor : visibleCenter();
      send({ type: "key", key: event.key, shiftKey: event.shiftKey, repeat: event.repeat, up: isKeyUp, current });
    }
    function button(key, Icon2, props, caption = false) {
      const name = label(key);
      return h3(
        "button",
        { key, type: "button", "aria-label": name, title: name, ...props },
        h3(Icon2, { size: 18, strokeWidth: 1.8, "aria-hidden": true }),
        caption && h3("span", null, name)
      );
    }
    function noteInputId(noteId) {
      return id + "-note-" + (noteId ?? "draft");
    }
    function note({ point, noteId, value }) {
      const fx = (point.x - view.x) / view.width;
      const fy = (point.y - view.y) / view.height;
      const inputId = noteInputId(noteId);
      return h3(
        "div",
        {
          className: "dsh-ie-note",
          style: { left: `${fx * 100}%`, top: `${fy * 100}%` },
          "data-flip-x": fx > 0.55 || void 0,
          "data-flip-y": fy > 0.6 || void 0,
          onPointerDown: (event) => event.stopPropagation(),
          onClick: (event) => event.stopPropagation()
        },
        h3("label", { className: "dsh-ie-sr", htmlFor: inputId }, label("textLabel")),
        h3("textarea", {
          id: inputId,
          ref: noteInput,
          rows: 1,
          maxLength: 150,
          value,
          disabled: locked,
          placeholder: label("textPlaceholder"),
          "aria-label": label("textLabel"),
          onInput: (event) => send({ type: "edit-change", value: event.target.value }),
          onKeyDown: (event) => {
            event.stopPropagation();
            if (event.key === "Escape") {
              event.preventDefault();
              send({ type: "edit-cancel" });
            } else if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send({ type: "edit-finish" });
            }
          }
        }),
        h3(
          "div",
          { className: "dsh-ie-note-actions" },
          h3("button", { type: "button", onClick: () => send({ type: "edit-cancel" }) }, label("cancel")),
          h3("button", { type: "button", className: "dsh-ie-note-ok", onClick: () => send({ type: "edit-finish" }) }, label("apply"))
        )
      );
    }
    const noteMarkers = visibleNotes.map((operation, markerIndex) => {
      const fx = (operation.a.x - view.x) / view.width;
      const fy = (operation.a.y - view.y) / view.height;
      const expanded = editing?.noteId === operation.id;
      const name = label("noteMarker", { number: markerIndex + 1 });
      return h3("button", {
        key: operation.id,
        type: "button",
        className: "dsh-ie-note-marker",
        style: { left: `${fx * 100}%`, top: `${fy * 100}%` },
        "aria-label": name,
        title: label("noteMarkerHelp"),
        "aria-describedby": `${id}-marker-help`,
        "aria-expanded": expanded,
        "aria-controls": expanded ? noteInputId(operation.id) : void 0,
        "data-dragging": draggingNoteId === operation.id || void 0,
        disabled: locked,
        ...markerProps(operation.id, operation.a)
      }, markerIndex + 1);
    });
    if (editing?.index === null) {
      const name = label("noteMarker", { number: visibleNotes.length + 1 });
      noteMarkers.push(h3("button", {
        key: "draft",
        type: "button",
        className: "dsh-ie-note-marker",
        style: { left: `${(editing.point.x - view.x) / view.width * 100}%`, top: `${(editing.point.y - view.y) / view.height * 100}%` },
        "aria-label": name,
        title: label("noteMarkerHelp"),
        "aria-describedby": `${id}-marker-help`,
        "aria-expanded": true,
        "aria-controls": noteInputId(editing.noteId),
        "data-dragging": draggingNoteId === editing.noteId || void 0,
        disabled: locked,
        ...markerProps(editing.noteId, editing.point)
      }, visibleNotes.length + 1));
    }
    const message = localError ? label(localError) : error;
    const canSave = canDraw && snap.dirty && !locked;
    const canDismiss = dismissFailed || !locked;
    return createPortal3(h3(
      "dialog",
      {
        ref: dialog,
        className: "dsh-ie",
        "aria-labelledby": `${id}-title`,
        onCancel: (event) => {
          if (!canDismiss || !dismissFailed && savingLock.current) event.preventDefault();
        },
        onClose: (event) => {
          if (event.currentTarget === event.target && !event.currentTarget.open && event.currentTarget.isConnected) onClose();
        },
        onClick: (event) => event.stopPropagation(),
        onKeyDown: (event) => {
          if (event.key === "Escape" && docRef.current.editing) {
            event.preventDefault();
            send({ type: "edit-cancel" });
          }
          event.stopPropagation();
        },
        onKeyUp: (event) => event.stopPropagation()
      },
      h3(
        "header",
        { className: "dsh-ie-header" },
        h3("h1", { id: `${id}-title` }, label("title")),
        view && h3("span", { className: "dsh-ie-dimensions" }, `${view.width} \xD7 ${view.height}`)
      ),
      h3(
        "div",
        { className: "dsh-ie-toolbar" },
        h3(
          "div",
          { className: "dsh-ie-tools" },
          Object.entries(tools).map(([kind, Icon2]) => button(kind, Icon2, {
            "aria-pressed": tool === kind,
            ...kind === "pan" ? { title: label("panShortcut") } : kind === "text" ? { title: label("textHelp") } : {},
            disabled: !canDraw || locked,
            onClick: () => send({ type: "tool", tool: kind })
          })),
          h3(
            "span",
            { key: "copy", className: "dsh-ie-copy-wrap" },
            button("copy", Copy, {
              "aria-busy": copying || void 0,
              disabled: !canDraw || locked || copying,
              onClick: copyToClipboard
            }),
            toast && h3("span", { className: "dsh-ie-toast", "aria-hidden": true }, label(toast))
          )
        ),
        h3(
          "div",
          {
            className: "dsh-ie-colors",
            "data-disabled": paintSettingsDisabled || void 0,
            onPointerEnter: hoverPalette,
            onPointerLeave: leavePalette
          },
          h3(
            "span",
            { className: "dsh-ie-color-trigger", title: label(color), "aria-hidden": true },
            h3("span", { style: { backgroundColor: colors[color] } }),
            h3(ChevronDown, { size: 14, strokeWidth: 2 })
          ),
          paletteOpen && h3(
            "div",
            { className: "dsh-ie-palette", role: "group", "aria-label": label("colors") },
            Object.entries(colors).map(([key, value]) => {
              const name = label(key);
              return h3("button", {
                key,
                type: "button",
                className: "dsh-ie-swatch",
                "aria-label": name,
                title: name,
                "aria-pressed": color === key,
                disabled: paintSettingsDisabled,
                onClick: () => pickColor(key)
              }, h3(
                "span",
                { style: { backgroundColor: value, color: ["white", "yellow"].includes(key) ? "#161616" : "#fff" }, "aria-hidden": true },
                color === key && h3(Check, { size: 14, strokeWidth: 2.5 })
              ));
            })
          )
        ),
        h3(
          "div",
          { className: "dsh-ie-stroke", title: label("strokeWidthHelp") },
          h3("span", { "aria-hidden": true }, label("strokeWidth")),
          button("strokeWidthDecrease", Minus, {
            disabled: paintSettingsDisabled || strokeWidth <= strokeWidthRange.min,
            onClick: () => send({ type: "stroke-width", value: strokeWidth - strokeWidthRange.step })
          }),
          h3("input", {
            type: "range",
            min: strokeWidthRange.min,
            max: strokeWidthRange.max,
            step: strokeWidthRange.step,
            value: strokeWidth,
            disabled: paintSettingsDisabled,
            "aria-label": label("strokeWidth"),
            "aria-valuetext": `${strokeWidth}\xD7`,
            onChange: (event) => send({ type: "stroke-width", value: Number(event.target.value) })
          }),
          button("strokeWidthIncrease", Plus, {
            disabled: paintSettingsDisabled || strokeWidth >= strokeWidthRange.max,
            onClick: () => send({ type: "stroke-width", value: strokeWidth + strokeWidthRange.step })
          }),
          h3("output", { "aria-hidden": true }, `${strokeWidth}\xD7`)
        ),
        button("undo", Undo2, { className: "dsh-ie-undo", disabled: !history.length && !editing || locked, onClick: () => send({ type: "undo" }) }),
        h3(
          "div",
          { className: "dsh-ie-zoom" },
          button("zoomOut", Minus, { disabled: !canDraw || locked || zoom <= 1, onClick: () => applyZoom(zoom / 1.25) }),
          h3(
            "button",
            {
              type: "button",
              className: "dsh-ie-zoom-value",
              disabled: !canDraw || locked,
              title: label("zoomReset"),
              "aria-label": label("zoomReset"),
              onClick: () => applyZoom(1)
            },
            `${Math.round(zoom * 100)}%`
          ),
          button("zoomIn", Plus, { disabled: !canDraw || locked || zoom >= MAX_ZOOM, onClick: () => applyZoom(zoom * 1.25) })
        )
      ),
      h3(
        "div",
        { className: "dsh-ie-stage" },
        h3(
          "div",
          { className: "dsh-ie-viewport", ref: viewport },
          canDraw ? h3(
            "div",
            {
              className: "dsh-ie-board",
              ref: boardBox,
              style: { "--dsh-ie-ratio": view.width / view.height, "--dsh-ie-zoom": zoom, aspectRatio: `${view.width} / ${view.height}` }
            },
            h3("canvas", { ref: base, ...size, "aria-hidden": true }),
            h3("canvas", {
              ref: board,
              ...size,
              className: "dsh-ie-draw",
              role: "button",
              tabIndex: locked ? -1 : 0,
              "data-tool": tool,
              "aria-label": label("canvas"),
              "aria-describedby": `${id}-help`,
              "aria-disabled": locked || void 0,
              onPointerDown: pointerDown,
              onPointerMove: pointerMove,
              onPointerUp: pointerUp,
              onPointerCancel: cancelPointer,
              onLostPointerCapture: cancelPointer,
              onContextMenu: (event) => {
                if (event.button === 2 && event.nativeEvent.pointerType === "mouse") event.preventDefault();
              },
              onPointerLeave: () => {
                if (!pan.current) send({ type: "pointer-leave" });
              },
              onBlur: () => send({ type: "blur", pointerActive: Boolean(docRef.current.pointer || pan.current) }),
              onKeyDown: (event) => keyboard(event, false),
              onKeyUp: (event) => keyboard(event, true)
            }),
            h3("div", { className: "dsh-ie-markers" }, noteMarkers),
            editing && note(editing),
            h3("span", { id: `${id}-help`, className: "dsh-ie-sr" }, label(tool === "pan" ? "panHelp" : tool === "freehand" ? "freehandHelp" : tool === "line" ? "lineHelp" : tool === "text" ? "textHelp" : "canvasHelp")),
            h3("span", { id: `${id}-marker-help`, className: "dsh-ie-sr" }, label("noteMarkerHelp"))
          ) : !message && h3("span", { className: "dsh-ie-loading" }, label("loading"))
        )
      ),
      h3("div", { role: "alert", className: "dsh-ie-error" }, message || ""),
      h3("span", { className: "dsh-ie-sr", "aria-live": "polite", "aria-atomic": true }, moveAnnouncement),
      h3("span", { className: "dsh-ie-sr", role: "status", "aria-live": "polite", "aria-atomic": true }, toast ? label(toast) : ""),
      h3(
        "footer",
        { className: "dsh-ie-footer" },
        button("cancel", X, { ref: cancelButton, "aria-disabled": !canDismiss || void 0, onClick: () => {
          if (canDismiss && (dismissFailed || !savingLock.current)) dialog.current.close();
        } }, true),
        button(locked ? "saving" : "done", Check, { key: "done", className: "dsh-ie-done", "aria-disabled": !canSave || void 0, onClick: save2 }, true)
      )
    ), document.body);
  };
}

// modules/chat-image-editor/replacement-transaction.js
var ADMISSION_TIMEOUT = 1500;
var UPLOAD_TIMEOUT = 45e3;
function begin(input) {
  return {
    state: {
      file: input.file,
      originalId: input.originalId,
      notes: input.notes,
      noteImageName: input.noteImageName,
      noteText: input.noteText,
      noteSpan: input.noteSpan,
      admitted: false,
      removing: false,
      notesInserted: false,
      inserting: false,
      rollbackRequested: false,
      failure: null,
      phase: "active"
    },
    // Composer intake is synchronous; a rejected batch never appears in the rail.
    commands: [
      { type: "armTimer", timer: "admission", ms: ADMISSION_TIMEOUT },
      { type: "addFile", file: input.file }
    ]
  };
}
function nextReplacement(tx, { attachments, uploads, inline, canAcceptDrop, mayRemove }) {
  const edited = attachments.find((item) => item.kind === "image" && item.file === tx.file);
  const original = attachments.some((item) => item.id === tx.originalId);
  if (tx.removing && !original && edited) return { kind: "done" };
  if (tx.failure) {
    if (!edited) return { kind: "rolled-back" };
    if (!mayRemove) return { kind: "rollback-blocked" };
    return tx.rollbackRequested ? { kind: "rollback-pending" } : { kind: "rollback", id: edited.id };
  }
  if (!original) return { kind: "error", key: "rail.sourceChanged" };
  if (!edited) return { kind: "admitting" };
  const upload = uploads[edited.id];
  if (upload?.status === "error") {
    return { kind: "error", key: "rail.uploadFailed", ...upload.reason ? { reason: upload.reason } : {} };
  }
  if (!tx.removing && canAcceptDrop && (upload?.status === "ready" || inline && !upload)) {
    return { kind: "remove-original" };
  }
  return { kind: "waiting" };
}
function advance(state, context, commands = []) {
  let s = state;
  for (; ; ) {
    const next = nextReplacement(s, context);
    if (next.kind === "done") {
      commands.push({ type: "finish", ok: true });
      return { state: { ...s, phase: "succeeded" }, commands };
    }
    if (next.kind === "rolled-back") {
      commands.push({ type: "finish", ok: false });
      return { state: { ...s, phase: "failed" }, commands };
    }
    if (next.kind === "error") {
      if (s.failure) return { state: s, commands };
      s = { ...s, failure: next.reason === void 0 ? { key: next.key } : { key: next.key, reason: next.reason } };
      commands.push({ type: "clearTimer" });
      continue;
    }
    if (next.kind === "rollback-blocked") {
      if (!s.rollbackRequested) return { state: s, commands };
      s = { ...s, rollbackRequested: false };
      return { state: s, commands };
    }
    if (next.kind === "rollback") {
      s = { ...s, rollbackRequested: true };
      commands.push({ type: "removeAttachment", id: next.id });
      return { state: s, commands };
    }
    if (next.kind === "rollback-pending" || next.kind === "admitting") return { state: s, commands };
    if (!s.admitted) {
      s = { ...s, admitted: true };
      commands.push({ type: "clearTimer" }, { type: "armTimer", timer: "upload", ms: UPLOAD_TIMEOUT });
    }
    if (next.kind === "waiting") return { state: s, commands };
    if ((s.noteText || s.noteSpan) && !s.notesInserted) {
      if (!s.inserting) {
        s = { ...s, inserting: true };
        commands.push({ type: "insertText", text: s.noteText, span: s.noteSpan });
      }
      return { state: s, commands };
    }
    s = { ...s, removing: true };
    commands.push({ type: "removeAttachment", id: s.originalId });
    return { state: s, commands };
  }
}
function step2(state, event) {
  if (state.phase !== "active") return { state, commands: [] };
  if (event.type === "snapshot") return advance(state, event.context);
  if (event.type === "timeout") {
    if (state.failure) return { state, commands: [] };
    const key = event.timer === "admission" ? "rail.notAdded" : "rail.uploadFailed";
    return advance({ ...state, failure: { key } }, event.context, [{ type: "clearTimer" }]);
  }
  if (event.type === "insertResult") {
    if (!state.inserting) return { state, commands: [] };
    if (event.ok) return advance({ ...state, inserting: false, notesInserted: true }, event.context);
    return advance({ ...state, inserting: false, failure: { key: "rail.notesInsertFailed" } }, event.context, [{ type: "clearTimer" }]);
  }
  if (event.type === "addFailed") {
    if (state.failure) return { state, commands: [] };
    return advance({ ...state, failure: { key: "rail.notAdded" } }, event.context, [{ type: "clearTimer" }]);
  }
  return { state, commands: [] };
}

// modules/chat-image-editor/editor-css.js
var editorCss = `
.dsh-ie {
  box-sizing: border-box;
  inset: 0;
  margin: auto;
  inline-size: min(64rem, calc(100% - 1.5rem));
  block-size: min(46rem, calc(100dvh - 1.5rem));
  max-inline-size: none;
  max-block-size: none;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l2, #a7a7a7);
  border-radius: 8px;
  color: var(--dsw-alias-label-primary, CanvasText);
  background: var(--dsw-alias-bg-layer-1, Canvas);
  box-shadow: 0 12px 40px #0004;
  font: inherit;
}
.dsh-ie[open] {
  display: grid;
  grid-template-rows: auto auto minmax(9rem, 1fr) auto auto;
}
.dsh-ie:modal { overscroll-behavior: contain; }
.dsh-ie::backdrop {
  background: var(--dsw-alias-bg-overlay, #0008);
  overflow: hidden;
  overscroll-behavior: contain;
}
.dsh-ie-header,
.dsh-ie-toolbar,
.dsh-ie-footer {
  display: flex;
  min-inline-size: 0;
  justify-content: space-between;
  align-items: center;
  gap: .5rem;
  padding: .65rem 1rem;
}
.dsh-ie-header h1 {
  margin: 0;
  font-size: 1rem;
  font-weight: 650;
  line-height: 1.3;
}
.dsh-ie-dimensions {
  color: var(--dsw-alias-label-secondary, CanvasText);
  font-size: .8125rem;
  font-variant-numeric: tabular-nums;
}
.dsh-ie-toolbar {
  justify-content: start;
  flex-wrap: wrap;
  border-block: 1px solid var(--dsw-alias-border-l1, #8885);
}
.dsh-ie-tools,
.dsh-ie-colors {
  display: flex;
  flex-wrap: wrap;
  gap: .25rem;
}
.dsh-ie-colors {
  position: relative;
  align-items: center;
  border-inline-start: 1px solid var(--dsw-alias-border-l1, #8885);
  padding-inline-start: .5rem;
}
.dsh-ie-colors[data-disabled] { opacity: .45; }
.dsh-ie-color-trigger {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .125rem;
  min-inline-size: 2.25rem;
  min-block-size: 2.25rem;
  padding: .25rem;
  border-radius: 6px;
  cursor: default;
}
.dsh-ie-colors:not([data-disabled]):hover .dsh-ie-color-trigger { background: var(--dsw-alias-bg-layer-2, #8882); }
.dsh-ie-color-trigger > span {
  display: block;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  border: 1px solid var(--dsw-alias-border-l2, #8889);
  border-radius: 50%;
}
.dsh-ie-color-trigger svg { flex: none; color: var(--dsw-alias-label-secondary, CanvasText); }
.dsh-ie-palette {
  position: absolute;
  z-index: 5;
  inset-block-start: 100%;
  inset-inline-start: 0;
  display: grid;
  grid-template-columns: repeat(3, auto);
  gap: .25rem;
  padding: .375rem;
  border: 1px solid var(--dsw-alias-border-l2, #999);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, Canvas);
  box-shadow: 0 6px 20px #0006;
}
.dsh-ie-stroke {
  display: flex;
  align-items: center;
  gap: .375rem;
  border-inline-start: 1px solid var(--dsw-alias-border-l1, #8885);
  padding-inline-start: .5rem;
  color: var(--dsw-alias-label-secondary, CanvasText);
  font-size: .8125rem;
  white-space: nowrap;
}
.dsh-ie-stroke input {
  inline-size: 5rem;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary, LinkText);
  cursor: pointer;
}
.dsh-ie-stroke input:disabled { cursor: default; }
.dsh-ie-stroke:has(input:disabled) { opacity: .45; }
.dsh-ie-stroke output { min-inline-size: 2rem; font-variant-numeric: tabular-nums; }
.dsh-ie-undo { margin-inline-start: auto; }
.dsh-ie-copy-wrap {
  position: relative;
  display: inline-flex;
}
.dsh-ie-toast {
  position: absolute;
  z-index: 6;
  inset-block-start: calc(100% + .375rem);
  inset-inline-start: 50%;
  transform: translateX(-50%);
  padding: .3rem .55rem;
  border: 1px solid var(--dsw-alias-border-l2, #999);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, Canvas);
  color: var(--dsw-alias-label-primary, CanvasText);
  box-shadow: 0 6px 20px #0006;
  font-size: .8125rem;
  line-height: 1.2;
  white-space: nowrap;
  pointer-events: none;
}
.dsh-ie-zoom {
  display: flex;
  align-items: center;
  gap: .25rem;
  border-inline-start: 1px solid var(--dsw-alias-border-l1, #8885);
  padding-inline-start: .5rem;
}
.dsh-ie-zoom-value {
  min-inline-size: 3.25rem;
  font-size: .8125rem;
  font-variant-numeric: tabular-nums;
}
.dsh-ie button {
  box-sizing: border-box;
  display: inline-flex;
  min-inline-size: 2.25rem;
  min-block-size: 2.25rem;
  align-items: center;
  justify-content: center;
  gap: .375rem;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  line-height: 1.2;
  padding: .25rem;
}
.dsh-ie button:enabled:not([aria-disabled='true']):hover { background: var(--dsw-alias-bg-layer-2, #8882); }
.dsh-ie button[aria-pressed='true'] {
  border-color: var(--dsw-alias-brand-primary, LinkText);
  background: var(--dsw-alias-bg-layer-2, #8882);
}
.dsh-ie button:is(:disabled, [aria-disabled='true']) { opacity: .45; cursor: default; }
.dsh-ie :is(button, input, textarea, .dsh-ie-draw):focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, Highlight);
  outline-offset: 2px;
}
.dsh-ie-swatch span {
  display: grid;
  place-items: center;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  border: 1px solid var(--dsw-alias-border-l2, #8889);
  border-radius: 50%;
}
.dsh-ie-markers {
  position: absolute;
  z-index: 2;
  inset: 0;
  pointer-events: none;
}
.dsh-ie .dsh-ie-note-marker {
  position: absolute;
  inline-size: 2rem;
  block-size: 2rem;
  min-inline-size: 2rem;
  min-block-size: 2rem;
  padding: 0;
  transform: translate(-50%, -50%);
  border: 2px solid var(--dsw-alias-bg-layer-1, Canvas);
  border-radius: 50%;
  background: var(--dsw-alias-brand-primary, #1769aa);
  color: var(--dsw-alias-label-primary-foreground, #fff);
  box-shadow: 0 1px 5px #0008;
  font-size: .75rem;
  font-weight: 700;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.dsh-ie .dsh-ie-note-marker[data-dragging] { cursor: grabbing; }
.dsh-ie button.dsh-ie-note-marker:enabled:hover { background: var(--dsw-alias-brand-primary, #1769aa); }
.dsh-ie .dsh-ie-note-marker[aria-expanded='true'] { outline: 2px solid var(--dsw-alias-brand-primary, Highlight); outline-offset: 2px; }
.dsh-ie-note {
  position: absolute;
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: .25rem;
  inline-size: min(16rem, 60%);
  padding: .35rem;
  transform: translate(.35rem, 1.5rem);
  border: 1px solid var(--dsw-alias-border-l2, #999);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, Canvas);
  box-shadow: 0 6px 20px #0006;
}
.dsh-ie-note[data-flip-x] { transform: translate(calc(-100% - .35rem), 1.5rem); }
.dsh-ie-note[data-flip-y] { transform: translate(.35rem, calc(-100% - 1.5rem)); }
.dsh-ie-note[data-flip-x][data-flip-y] {
  transform: translate(calc(-100% - .35rem), calc(-100% - 1.5rem));
}
.dsh-ie-note textarea {
  flex: 1 1 100%;
  min-inline-size: 0;
  box-sizing: border-box;
  field-sizing: content;
  min-block-size: 2.25rem;
  max-block-size: 8rem;
  resize: none;
  padding: .3rem .5rem;
  color: inherit;
  background: var(--dsw-alias-bg-base, Canvas);
  border: 1px solid var(--dsw-alias-border-l2, #999);
  border-radius: 6px;
  font: inherit;
}
.dsh-ie-note-actions {
  display: flex;
  justify-content: end;
  gap: .25rem;
  inline-size: 100%;
}
.dsh-ie-note-actions .dsh-ie-note-ok {
  background: var(--dsw-alias-button-primary-fill, Highlight);
  color: var(--dsw-alias-label-primary-foreground, #fff);
}
.dsh-ie-stage {
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  min-inline-size: 0;
  padding: .75rem;
  container-type: size;
  background: var(--dsw-alias-bg-base, Canvas);
}
.dsh-ie-viewport {
  display: flex;
  overflow: auto;
  min-inline-size: 0;
  min-block-size: 0;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-border-l2, #8888) transparent;
}
.dsh-ie-board {
  position: relative;
  flex: none;
  margin: auto;
  inline-size: calc(min(100cqw - var(--dsh-ie-sb, 0px), (100cqh - var(--dsh-ie-sb, 0px)) * var(--dsh-ie-ratio)) * var(--dsh-ie-zoom, 1));
  background-color: var(--dsw-alias-bg-layer-1, Canvas);
  background-image: conic-gradient(#8883 25%, transparent 0 50%, #8883 0 75%, transparent 0);
  background-size: 1rem 1rem;
  box-shadow: 0 0 0 1px var(--dsw-alias-border-l1, #8885);
}
.dsh-ie-board canvas { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
.dsh-ie-draw { cursor: crosshair; touch-action: none; }
.dsh-ie-draw[data-tool='pan'] { cursor: grab; }
.dsh-ie-draw[data-panning] { cursor: grabbing; }
.dsh-ie-draw[aria-disabled='true'] { cursor: wait; }
.dsh-ie-loading { margin: auto; padding: .5rem; color: var(--dsw-alias-label-secondary, CanvasText); }
.dsh-ie-error { color: var(--dsw-alias-state-error-primary, #c43b3b); overflow-wrap: anywhere; }
.dsh-ie-error:not(:empty) { padding: .55rem 1rem; }
.dsh-ie-footer {
  justify-content: end;
  flex-wrap: wrap;
  border-block-start: 1px solid var(--dsw-alias-border-l1, #8885);
}
.dsh-ie-footer button { padding-inline: .75rem; border-color: var(--dsw-alias-border-l2, #999); }
.dsh-ie-footer .dsh-ie-done {
  background: var(--dsw-alias-button-primary-fill, Highlight);
  border-color: transparent;
  color: var(--dsw-alias-label-primary-foreground, #fff);
}
.dsh-ie-footer .dsh-ie-done:enabled:not([aria-disabled='true']):hover {
  background: var(--dsw-alias-button-primary-hover, Highlight);
}
.dsh-ie-sr {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (pointer: coarse) {
  .dsh-ie button { min-inline-size: 2.75rem; min-block-size: 2.75rem; }
  .dsh-ie-color-trigger { min-inline-size: 2.75rem; min-block-size: 2.75rem; }
  .dsh-ie .dsh-ie-note-marker { inline-size: 2.75rem; block-size: 2.75rem; }
  .dsh-ie-note textarea { min-block-size: 2.75rem; font-size: max(1rem, 1em); }
}
@media (forced-colors: active) {
  .dsh-ie-swatch span,
  .dsh-ie-color-trigger > span { forced-color-adjust: none; }
  .dsh-ie button[aria-pressed='true'] { border-color: Highlight; }
}
`;

// modules/chat-image-editor/rail-css.js
var railCss = `
.dci-rail,.dci-preview,.dci-drop {
  color: var(--dsw-alias-label-primary);
  font: inherit;
}
.dci-rail-line { display: flex; align-items: center; gap: 3px; }
.dci-page { flex: none; }
.dci-action[aria-disabled='true'] { opacity: .5; cursor: default; }
.dci-rail-notice:not(:empty) {
  margin: 0 3px 4px;
  font-size: 12px;
  color: var(--dsw-alias-state-error-primary);
  overflow-wrap: anywhere;
}
.dci-items {
  display: flex;
  flex: 1;
  min-width: 0;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 4px 3px 10px;
  overflow-x: auto;
  scrollbar-width: thin;
}
.dci-image,.dci-file {
  flex: none;
  box-sizing: border-box;
  position: relative;
  block-size: 64px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  overflow: hidden;
}
.dci-image { inline-size: 80px; }
.dci-file { inline-size: 216px; }
.dci-thumb {
  display: block;
  width: 100%; height: 100%;
  border: 0; padding: 0;
  background: none;
  cursor: pointer;
}
.dci-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.dci-file-body {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 52px 8px 8px;
  height: 100%;
  box-sizing: border-box;
}
.dci-file-body > svg { flex: none; color: var(--dsw-alias-brand-primary); }
.dci-file-info { min-width: 0; display: grid; gap: 2px; }
.dci-file-info > span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.dci-file-info > small { color: var(--dsw-alias-label-secondary); }
.dci-item-actions {
  position: absolute;
  display: flex;
  gap: 2px;
  inset: 3px 3px auto auto;
}
.dci-action {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  min-height: 24px;
  padding: 0;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-overlay);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 5px;
  cursor: pointer;
}
.dci-action:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dci-action:disabled { opacity: .5; cursor: default; }
.dci-action:focus-visible,.dci-thumb:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dci-failure {
  position: absolute;
  inset: auto 0 0;
  padding: 1px 4px;
  font-size: 11px;
  line-height: 1.2;
  color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-bg-overlay);
  overflow-wrap: anywhere;
}
.dci-upload {
  position: absolute;
  inset: auto 0 0;
  display: block;
  width: 100%; height: 4px;
  accent-color: var(--dsw-alias-brand-primary);
}
.dci-preview {
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  max-width: min(92vw, 1080px);
  max-height: 92dvh;
  background: var(--dsw-alias-bg-layer-1);
}
.dci-preview:modal { overscroll-behavior: contain; }
.dci-preview::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 36%, transparent);
}
.dci-preview header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.dci-preview h1 { margin: 0; min-width: 0; overflow-wrap: anywhere; font-size: 14px; }
.dci-preview > img { display: block; max-width: 100%; max-height: 78dvh; object-fit: contain; margin: auto; }
.dci-drop {
  position: fixed;
  inset: 10px;
  z-index: 999;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 8px;
  border: 2px dashed var(--dsw-alias-brand-primary);
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 90%, transparent);
  pointer-events: none;
}
@media (pointer: coarse) {
  .dci-action { min-width: 29px; min-height: 29px; }
  .dci-image { inline-size: 97px; }
}
`;

// modules/chat-image-editor/rail.js
var DRAG_TOKEN = "application/x-dsh-file";
var styles = railCss + editorCss;
function droppedDirectories(transfer, files) {
  let index = 0;
  const directories = /* @__PURE__ */ new Set();
  for (const item of transfer.items) {
    if (item.kind !== "file") continue;
    const file = files[index++];
    if (file && item.webkitGetAsEntry?.()?.isDirectory) directories.add(file);
  }
  return directories;
}
function fileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}
var noteNamePattern = /-note-[a-f0-9]{8}\.png$/i;
var EMPTY_OCCURRENCES = [];
var notesByFile = /* @__PURE__ */ new WeakMap();
var noteNamesByFile = /* @__PURE__ */ new WeakMap();
function uniqueNoteFileName(file, attachments, selectedId) {
  const stem = (file.name.replace(/\.[^.]+$/, "") || "image").slice(0, 120);
  const base = /-edited$/i.test(stem) ? stem : `${stem}-edited`;
  let name;
  do {
    name = `${base}-note-${crypto.randomUUID().slice(0, 8)}.png`;
  } while (attachments.some((item) => item.id !== selectedId && item.kind === "image" && item.file.name === name));
  return name;
}
function renamedFile(file, name) {
  return file.name === name ? file : new File([file], name, { type: file.type, lastModified: file.lastModified });
}
function createDropRouter(readFileDrag) {
  const rails = /* @__PURE__ */ new Set();
  let current = null;
  let depth = 0;
  let uninstall;
  const reset = () => {
    current?.setDrag(false);
    current = null;
    depth = 0;
  };
  function choose(target, internal) {
    if (document.querySelector('dialog:modal, [role="dialog"][aria-modal="true"]')) return;
    const card = target instanceof Element ? target.closest("[data-composer-card]") : null;
    const visible = [...rails].filter((rail) => rail.root.isConnected && rail.root.getClientRects().length && !rail.root.closest("[inert], [hidden]"));
    const addressed = visible.find((rail) => rail.card === card);
    if (internal || addressed) return addressed;
    return visible.find((rail) => rail.card?.contains(document.activeElement) && rail.props.current.canAcceptDrop) ?? visible.find((rail) => rail.props.current.canAcceptDrop) ?? visible[0];
  }
  function route(event) {
    const transfer = event.dataTransfer;
    if (!transfer) return;
    const internal = transfer.types.includes(DRAG_TOKEN);
    if (!internal && !transfer.types.includes("Files")) return;
    event.preventDefault();
    if (event.type === "dragleave") {
      const outside = event.clientX <= 0 || event.clientY <= 0 || event.clientX >= window.innerWidth || event.clientY >= window.innerHeight;
      if (--depth <= 0 || outside) reset();
      return;
    }
    const rail = choose(event.target, internal);
    const props = rail?.props.current;
    if (event.type === "drop") {
      reset();
      if (!props?.canAcceptDrop) return;
      const internalFile = internal ? readFileDrag(transfer) : void 0;
      const files = internalFile ? [internalFile] : [...transfer.files];
      if (files.length) props.onAddFiles(files, internalFile ? void 0 : droppedDirectories(transfer, files));
      return;
    }
    transfer.dropEffect = props?.canAcceptDrop ? "copy" : "none";
    if (!internal && rail !== current) {
      reset();
      current = rail;
      current?.setDrag(true);
    }
    if (event.type === "dragenter") depth++;
  }
  const events = ["dragenter", "dragover", "dragleave", "drop"];
  return (rail) => {
    rails.add(rail);
    if (!uninstall) {
      for (const event of events) document.addEventListener(event, route);
      window.addEventListener("dragend", reset);
      uninstall = () => {
        for (const event of events) document.removeEventListener(event, route);
        window.removeEventListener("dragend", reset);
      };
    }
    return () => {
      if (rail === current) reset();
      rails.delete(rail);
      if (!rails.size) {
        uninstall();
        uninstall = void 0;
      }
    };
  };
}
function createRail(React2, createPortal3, readFileDrag) {
  const { createElement: h3, useEffect: useEffect2, useId: useId3, useLayoutEffect: useLayoutEffect3, useRef: useRef3, useState: useState3 } = React2;
  const Editor = createEditor(React2, createPortal3);
  const registerDrop = createDropRouter(readFileDrag);
  function Preview({ image, onClose, t }) {
    const dialog = useRef3(null);
    const id = useId3();
    useLayoutEffect3(() => {
      const node = dialog.current;
      node.showModal();
      return () => {
        if (node.open) node.close();
      };
    }, []);
    const title = image.file.name || t("rail.image");
    return createPortal3(h3(
      "dialog",
      { ref: dialog, className: "dci-preview", "aria-labelledby": id, closedby: "any", onClose },
      h3("header", null, h3("h1", { id }, title), h3("button", {
        type: "button",
        autoFocus: true,
        className: "dci-action",
        "aria-label": t("rail.close"),
        title: t("rail.close"),
        onClick: () => dialog.current.close()
      }, h3(X, { size: 18, "aria-hidden": true }))),
      h3("img", { src: image.previewUrl, alt: title })
    ), document.body);
  }
  function Rail(props) {
    const {
      attachments,
      canAcceptDrop,
      onAddFiles,
      onRemoveAttachment,
      uploads,
      onRetryFile,
      uploadFailureText,
      dropLimits,
      useSession,
      useInput,
      t,
      inputActions
    } = props;
    const inline = useSession((state) => Boolean(state?.subagent));
    const phase = useInput((state) => state?.phase);
    const draft = useInput((state) => state?.draft ?? "");
    const occurrences = useInput((state) => state?.occurrences ?? EMPTY_OCCURRENCES);
    const mayRemove = phase === "plain" || phase === "claimed";
    const [preview, setPreview] = useState3(null);
    const [selected, setSelected] = useState3(null);
    const [drag, setDrag] = useState3(false);
    const [busy, setBusy] = useState3(false);
    const [error, setError] = useState3(null);
    const [fullNotice, showFullNotice] = useState3(false);
    const [edges, setEdges] = useState3({ previous: false, next: false });
    const root = useRef3(null);
    const track = useRef3(null);
    const previousCount = useRef3(null);
    const count = attachments.length;
    const hasItems = count > 0;
    const full = Boolean(dropLimits && attachments.filter((item) => item.kind === "image").length >= dropLimits.count);
    const transaction = useRef3(null);
    const timer = useRef3(null);
    const emptyNotes = useRef3([]);
    const latest = useRef3(null);
    latest.current = { ...props, inline, mayRemove, draft, occurrences };
    useEffect2(() => registerDrop({
      root: root.current,
      card: root.current.closest("[data-composer-card]"),
      props: latest,
      setDrag
    }), []);
    function updateEdges() {
      const el = track.current;
      if (!el) return;
      const overflow = el.scrollWidth > el.parentElement.clientWidth + 1;
      const previous = overflow && el.scrollLeft > 1;
      const next = overflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 1;
      setEdges((old) => old.previous === previous && old.next === next ? old : { previous, next });
    }
    useLayoutEffect3(() => {
      const el = track.current;
      if (el && previousCount.current !== null && count > previousCount.current) el.scrollLeft = el.scrollWidth;
      previousCount.current = count;
      updateEdges();
    }, [count]);
    useEffect2(() => {
      const el = track.current;
      if (!el) return;
      const observer = new ResizeObserver(updateEdges);
      observer.observe(el);
      observer.observe(el.parentElement);
      const wheel = (event) => {
        if (!event.deltaY || event.ctrlKey || el.scrollWidth <= el.clientWidth + 1) return;
        event.preventDefault();
        const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1;
        el.scrollLeft += event.deltaX ? event.deltaX * scale : Math.max(-60, Math.min(60, event.deltaY * scale));
      };
      el.addEventListener("wheel", wheel, { passive: false });
      return () => {
        observer.disconnect();
        el.removeEventListener("wheel", wheel);
      };
    }, [hasItems]);
    useEffect2(() => {
      if (!full) showFullNotice(false);
    }, [full]);
    useLayoutEffect3(() => () => {
      const current = transaction.current;
      if (!current) return;
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      transaction.current = null;
      current.resolve(false);
    }, []);
    function context() {
      const { attachments: items, uploads: files, inline: conversation, canAcceptDrop: accepts, mayRemove: removable } = latest.current;
      return { attachments: items, uploads: files, inline: conversation, canAcceptDrop: accepts, mayRemove: removable };
    }
    function finish(current, ok) {
      if (transaction.current !== current) return;
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      const { state } = current;
      transaction.current = null;
      setError(ok ? null : state.failure);
      setBusy(false);
      if (ok) {
        if (state.noteImageName) noteNamesByFile.set(state.file, state.noteImageName);
        if (state.notes.length) notesByFile.set(state.file, state.notes);
        else notesByFile.delete(state.file);
        setSelected(null);
      }
      current.resolve(ok);
    }
    function perform(command, current) {
      if (command.type === "armTimer") {
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          if (transaction.current === current) dispatch({ type: "timeout", timer: command.timer, context: context() });
        }, command.ms);
      } else if (command.type === "clearTimer") {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
      } else if (command.type === "addFile") {
        try {
          latest.current.onAddFiles([command.file]);
        } catch {
          dispatch({ type: "addFailed", context: context() });
        }
      } else if (command.type === "removeAttachment") {
        latest.current.onRemoveAttachment(command.id);
      } else if (command.type === "insertText") {
        const ok = Boolean(latest.current.inputActions?.insertText(command.text, command.span));
        dispatch({ type: "insertResult", ok, context: context() });
      } else if (command.type === "finish") {
        finish(current, command.ok);
      }
    }
    function dispatch(event) {
      const current = transaction.current;
      if (!current) return;
      const before = current.state;
      const result = step2(before, event);
      current.state = result.state;
      if (!before.failure && result.state.failure) setError(result.state.failure);
      for (const command of result.commands) {
        if (transaction.current !== current) break;
        perform(command, current);
      }
    }
    useLayoutEffect3(() => {
      if (!transaction.current) return;
      dispatch({ type: "snapshot", context: context() });
    });
    function closeEditor() {
      if (!transaction.current || transaction.current.state.failure) {
        setSelected(null);
        setError(null);
      }
    }
    function save2(file, commentsChanged, notes) {
      if (!canAcceptDrop || !attachments.some((item) => item.id === selected?.id)) {
        setError({ key: "rail.sourceChanged" });
        return Promise.resolve(false);
      }
      if (full) {
        setError({ key: "rail.full" });
        return Promise.resolve(false);
      }
      if (transaction.current) return Promise.resolve(false);
      const previousName = noteNamesByFile.get(selected.file) ?? (noteNamePattern.test(selected.file.name) ? selected.file.name : null);
      const nameTaken = previousName && latest.current.attachments.some((item) => item.id !== selected.id && item.kind === "image" && item.file.name === previousName);
      const noteImageName = previousName && !nameTaken ? previousName : notes.length || commentsChanged ? uniqueNoteFileName(file, latest.current.attachments, selected.id) : null;
      const output = noteImageName ? renamedFile(file, noteImageName) : file;
      const includeComments = commentsChanged || notes.length > 0 && noteImageName !== previousName;
      const comments = includeComments ? noteContext(notes, noteImageName) : "";
      const actions = latest.current.inputActions;
      const insertion = includeComments ? commentInsertion(
        comments,
        latest.current.draft,
        actions?.captureInsertion?.(),
        noteImageName,
        previousName,
        latest.current.occurrences
      ) : null;
      if (insertion && !actions) {
        setError({ key: "rail.notesUnavailable" });
        return Promise.resolve(false);
      }
      setError(null);
      setBusy(true);
      return new Promise((resolve) => {
        const started = begin({
          file: output,
          notes,
          noteImageName,
          noteText: insertion?.text ?? "",
          noteSpan: insertion?.span,
          originalId: selected.id
        });
        const current = { state: started.state, resolve };
        transaction.current = current;
        for (const command of started.commands) perform(command, current);
      });
    }
    const action = (Icon2, label, onClick, disabled) => h3("button", {
      type: "button",
      className: "dci-action",
      title: label,
      "aria-label": label,
      onClick,
      disabled
    }, h3(Icon2, { size: 15, "aria-hidden": true }));
    const page = (direction, Icon2, key) => {
      const available = direction < 0 ? edges.previous : edges.next;
      const label = t(key);
      return h3("button", {
        type: "button",
        className: "dci-action dci-page",
        title: label,
        "aria-label": label,
        "aria-disabled": !available,
        onClick: () => {
          if (available) track.current.scrollLeft += direction * Math.max(track.current.clientWidth - 64, 64);
        }
      }, h3(Icon2, { size: 15, "aria-hidden": true }));
    };
    const selectedNotes = selected ? notesByFile.get(selected.file) ?? emptyNotes.current : emptyNotes.current;
    const itemView = (item) => {
      const { id, file } = item;
      const image = item.kind === "image";
      const name = file.name || t(image ? "rail.image" : "rail.file");
      const upload = uploads[id];
      const failed = upload?.status === "error";
      const message = failed ? upload.reason ? uploadFailureText(upload.reason) : t("rail.uploadError") : "";
      const label = (key) => t(key, { name });
      const editable = image && isEditableImage(file) && canAcceptDrop;
      return h3(
        "li",
        { key: id, className: image ? "dci-image" : "dci-file", "aria-busy": upload?.status === "uploading" },
        image ? h3(
          "button",
          {
            type: "button",
            className: "dci-thumb",
            title: label(editable ? "rail.edit" : "rail.preview"),
            "aria-label": label(editable ? "rail.edit" : "rail.preview"),
            onClick: () => {
              if (!editable) {
                setPreview(item);
                return;
              }
              if (full) {
                showFullNotice(true);
                return;
              }
              setError(null);
              setSelected(item);
            }
          },
          h3("img", { src: item.previewUrl, alt: "", draggable: false })
        ) : h3(
          "span",
          { className: "dci-file-body" },
          h3(FileText, { size: 20, "aria-hidden": true }),
          h3(
            "span",
            { className: "dci-file-info" },
            h3("span", { title: name }, name),
            h3("small", null, fileSize(file.size))
          )
        ),
        failed && h3("span", { className: "dci-failure", role: "status" }, message),
        h3(
          "span",
          { className: "dci-item-actions" },
          failed && !upload.reason && action(RefreshCw, label("rail.retry"), () => onRetryFile(id), !canAcceptDrop),
          action(X, label("rail.remove"), () => onRemoveAttachment(id), !mayRemove)
        ),
        upload?.status === "uploading" && h3("progress", {
          className: "dci-upload",
          max: usableTotal(upload),
          value: upload.total > 0 ? Math.min(upload.loaded, upload.total) : void 0,
          "aria-label": label("rail.uploading")
        })
      );
    };
    return h3(
      "div",
      { className: "dci-rail", ref: root },
      h3("style", null, styles),
      hasItems && h3(
        "div",
        { className: "dci-rail-line" },
        (edges.previous || edges.next) && page(-1, ChevronLeft, "rail.previous"),
        h3("ul", { ref: track, className: "dci-items", "aria-label": t("rail.attachments"), onScroll: updateEdges }, attachments.map(itemView)),
        (edges.previous || edges.next) && page(1, ChevronRight, "rail.next")
      ),
      hasItems && h3("div", { className: "dci-rail-notice", role: "status" }, full && fullNotice ? t("rail.full") : ""),
      drag && createPortal3(h3(
        "div",
        { className: "dci-drop" },
        h3(Image2, { size: 30, "aria-hidden": true }),
        h3("strong", null, t(canAcceptDrop ? "rail.drop" : "rail.dropBlocked")),
        canAcceptDrop && dropLimits && h3("small", null, t("rail.limits", dropLimits))
      ), document.body),
      preview && attachments.some((item) => item.id === preview.id) && h3(Preview, { image: preview, t, onClose: () => setPreview(null) }),
      selected && h3(Editor, {
        attachment: selected,
        t,
        onClose: closeEditor,
        onSave: save2,
        initialNotes: selectedNotes,
        dismissFailed: Boolean(busy && error && !mayRemove),
        busy,
        error: error?.reason ? uploadFailureText(error.reason) : error ? t(error.key) : void 0
      })
    );
  }
  return (props) => h3(Rail, { ...props, key: props.sessionId ?? "" });
}
function usableTotal(upload) {
  return upload.total > 0 ? upload.total : void 0;
}

// modules/chat-image-editor/entry.js
var SLOT2 = "conversation.input.attachments";
var NS2 = "local-chat-image-editor";
var inject2 = ["slots", "locale"];
function apply2(ctx) {
  ctx.effect(() => ctx.locale.register(NS2, { en: en_default.ui, zh: zh_default.ui }), `${NS2}: translations`);
  const Rail = createRail(import_react4.default, import_react_dom2.createPortal, (transfer) => ctx.get("fileDrag")?.read(transfer));
  ctx.slots.inject(SLOT2, () => ctx.slots.register({ name: SLOT2, priority: -1, locale: NS2 }, Rail));
}

// modules/composer-resize/client.js
var import_react5 = require("react");

// modules/composer-resize/height.js
var MIN_HEIGHT = 52;
var MIN_TRANSCRIPT_SPACE = 48;
function restoreHeight(value) {
  const height = Number(value);
  return Number.isSafeInteger(height) && height >= MIN_HEIGHT ? height : null;
}
function maxDraftHeight(availableHeight, chromeHeight) {
  return Math.max(MIN_HEIGHT, Math.floor(Math.min(availableHeight * 0.6, availableHeight - chromeHeight - MIN_TRANSCRIPT_SPACE)));
}
function gripMove(gesture, x, y) {
  const delta = gesture.startY - y;
  gesture.resizing ||= Math.abs(delta) >= 3;
  gesture.moved ||= gesture.resizing || Math.abs(gesture.startX - x) >= 3;
  return gesture.resizing ? delta : 0;
}
function resizeHeight(start, delta, max) {
  const target = Math.min(max, Math.max(MIN_HEIGHT, Math.round(start + delta)));
  if (delta > 0) return Math.max(start, target);
  if (delta < 0) return Math.min(start, target);
  return start;
}

// modules/composer-resize/locale/en.json
var en_default2 = {
  height: "Message input height",
  shorter: "Decrease message input height",
  taller: "Increase message input height",
  drag: "Drag up to expand. Click or double-click for automatic height.",
  reset: "Restore automatic message input height"
};

// modules/composer-resize/locale/zh.json
var zh_default2 = {
  height: "\u8F93\u5165\u6846\u9AD8\u5EA6",
  shorter: "\u964D\u4F4E\u8F93\u5165\u6846\u9AD8\u5EA6",
  taller: "\u589E\u52A0\u8F93\u5165\u6846\u9AD8\u5EA6",
  drag: "\u5411\u4E0A\u62D6\u52A8\u4EE5\u589E\u9AD8\uFF0C\u8F7B\u70B9\u6216\u53CC\u51FB\u6062\u590D\u81EA\u52A8\u9AD8\u5EA6\u3002",
  reset: "\u6062\u590D\u8F93\u5165\u6846\u81EA\u52A8\u9AD8\u5EA6"
};

// modules/composer-resize/client.js
var SLOT3 = "conversation.input.overlay";
var NS3 = "smoother-dsh-composer-resize";
var KEY = `${NS3}.height`;
var MARK = "data-sdsh-composer-resize";
var EDITOR = '[data-composer-input]:not([aria-haspopup="menu"])';
var SCROLL = `[data-input-scroll]:has(${EDITOR})`;
var CARD = `[data-composer-card]:has(> [data-composer-overlay] [${MARK}]):has(> ${SCROLL})`;
var STEP = 32;
var css2 = `
  [${MARK}] { display: none; }
  ${CARD} { --sdsh-resize-target: 24px; padding-block-start: var(--sdsh-resize-target); }
  ${CARD} > [data-composer-overlay] [${MARK}] {
    position: absolute; inset-block-start: 0; inset-inline: 0; display: flex;
    justify-content: center; gap: 4px; pointer-events: none;
  }
  [${MARK}] button {
    display: grid; place-items: center; pointer-events: auto; cursor: pointer;
    min-inline-size: var(--sdsh-resize-target); min-block-size: var(--sdsh-resize-target);
    appearance: none; padding: 0; border: 0; border-radius: 6px;
    background: transparent; color: var(--dsw-alias-label-secondary);
  }
  [${MARK}] button:not([aria-disabled='true']):hover { background: var(--dsw-alias-interactive-bg-hover); }
  [${MARK}] button[aria-disabled='true'] { opacity: .5; cursor: default; }
  [${MARK}] button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: -2px; }
  [${MARK}] .sdsh-resize-grip { cursor: ns-resize; touch-action: pan-x; user-select: none; min-inline-size: 52px; }
  @media (pointer: coarse) { ${CARD} { --sdsh-resize-target: 44px; } }
`;
var listeners = /* @__PURE__ */ new Set();
var savedHeight;
function snapshot2() {
  if (savedHeight === void 0) {
    try {
      savedHeight = restoreHeight(window.localStorage.getItem(KEY));
    } catch {
      savedHeight = null;
    }
  }
  return savedHeight;
}
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function save(height) {
  if (height === snapshot2()) return;
  savedHeight = height;
  try {
    if (height === null) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, String(height));
  } catch {
  }
  for (const listener of listeners) listener();
}
function layoutAt(control) {
  const card = control?.closest("[data-composer-card]");
  const scroll = card?.querySelector(":scope > [data-input-scroll]");
  if (!scroll) return null;
  const seat = card.closest("[data-composer-seat]");
  return { scroll, seat, pane: seat?.parentElement };
}
function measure({ scroll, seat, pane }) {
  const height = scroll.offsetHeight;
  const available = Math.min(
    window.innerHeight,
    window.visualViewport?.height ?? Infinity,
    pane?.clientHeight || window.innerHeight
  );
  const chrome = Math.max(0, (seat?.offsetHeight ?? height) - height);
  return { height, max: maxDraftHeight(available, chrome) };
}
function ComposerResize({ t }) {
  const id = (0, import_react5.useId)();
  const root = (0, import_react5.useRef)(null);
  const saved = (0, import_react5.useSyncExternalStore)(subscribe, snapshot2, () => null);
  const [preview, setPreview] = (0, import_react5.useState)(null);
  const [size, setSize] = (0, import_react5.useState)(null);
  const drag = (0, import_react5.useRef)(null);
  const dragged = (0, import_react5.useRef)(false);
  const height = preview ?? saved;
  (0, import_react5.useLayoutEffect)(() => {
    const view = layoutAt(root.current);
    if (!view) return;
    const update = () => {
      const next = measure(view);
      setSize((previous) => previous?.height === next.height && previous?.max === next.max ? previous : next);
    };
    update();
    const observer = new ResizeObserver(update);
    for (const element of [view.scroll, view.seat, view.pane]) if (element) observer.observe(element);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);
  const changeBy = (control, delta) => {
    const view = layoutAt(control);
    if (!view) return;
    const { height: height2, max } = measure(view);
    const next = resizeHeight(height2, delta, max);
    if (next !== height2) save(next);
  };
  const onPointerDown = (event) => {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    const view = layoutAt(event.currentTarget);
    if (!view) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragged.current = false;
    drag.current = {
      ...measure(view),
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      resizing: false,
      moved: false
    };
  };
  const updateDrag = (event, done) => {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const delta = gripMove(start, event.clientX, event.clientY);
    dragged.current = start.moved;
    const next = resizeHeight(start.height, delta, size?.max ?? start.max);
    if (done) {
      drag.current = null;
      if (next !== start.height) save(next);
      setPreview(null);
    } else setPreview(next === start.height ? null : next);
  };
  const cancelDrag = (event) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    dragged.current = true;
    drag.current = null;
    setPreview(null);
  };
  const keepDraftFocus = (event) => event.preventDefault();
  const stepButton = (key, Icon2, delta) => {
    const atLimit = size !== null && resizeHeight(size.height, delta, size.max) === size.height;
    return (0, import_react5.createElement)("button", {
      type: "button",
      title: t(key),
      "aria-label": t(key),
      "aria-disabled": atLimit,
      onMouseDown: keepDraftFocus,
      onClick: (event) => {
        event.stopPropagation();
        if (!atLimit) changeBy(event.currentTarget, delta);
      }
    }, (0, import_react5.createElement)(Icon2, { size: 14, "aria-hidden": true }));
  };
  const activeCard = `[data-composer-card]:has(> [data-composer-overlay] [${MARK}=${JSON.stringify(id)}])`;
  const manual = height === null ? "" : `
    ${activeCard} > ${SCROLL} {
      --sdsh-draft-height: max(${MIN_HEIGHT}px, min(${Math.min(height, size?.max ?? height)}px, 60dvh));
      height: var(--sdsh-draft-height); max-height: none;
    }
    ${activeCard} > ${SCROLL} ${EDITOR} { min-height: var(--sdsh-draft-height); }
  `;
  return (0, import_react5.createElement)(
    "div",
    { ref: root, [MARK]: id, role: "group", "aria-label": t("height") },
    (0, import_react5.createElement)("style", null, css2 + manual),
    stepButton("shorter", Minus, -STEP),
    (0, import_react5.createElement)("button", {
      type: "button",
      className: "sdsh-resize-grip",
      title: t("drag"),
      "aria-label": t("reset"),
      "aria-description": t("drag"),
      "aria-keyshortcuts": "ArrowUp ArrowDown Home",
      onMouseDown: keepDraftFocus,
      onPointerDown,
      onPointerMove: (event) => updateDrag(event, false),
      onPointerUp: (event) => updateDrag(event, true),
      onPointerCancel: cancelDrag,
      onLostPointerCapture: cancelDrag,
      onClick: (event) => {
        event.stopPropagation();
        if (event.detail === 0 || !dragged.current) save(null);
      },
      onKeyDown: (event) => {
        if (event.key === "Home") save(null);
        else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          changeBy(event.currentTarget, event.key === "ArrowUp" ? STEP : -STEP);
        } else return;
        event.preventDefault();
      }
    }, (0, import_react5.createElement)(GripHorizontal, { size: 16, "aria-hidden": true })),
    stepButton("taller", Plus, STEP)
  );
}
var inject3 = ["slots", "locale"];
function apply3(ctx) {
  if (!globalThis.CSS?.supports("selector(:has(*))")) return;
  ctx.effect(() => ctx.locale.register(NS3, { en: en_default2, zh: zh_default2 }));
  ctx.slots.inject(SLOT3, () => ctx.slots.register({ name: SLOT3, id: NS3, locale: NS3 }, ComposerResize));
}

// client-entry.js
function apply4(ctx) {
  ctx.inject(inject2, apply2);
  ctx.inject(inject, apply);
  ctx.inject(inject3, apply3);
}
/*! Bundled license information:

lucide-react/dist/esm/shared/src/utils/mergeClasses.js:
lucide-react/dist/esm/shared/src/utils/toKebabCase.js:
lucide-react/dist/esm/shared/src/utils/toCamelCase.js:
lucide-react/dist/esm/shared/src/utils/toPascalCase.js:
lucide-react/dist/esm/defaultAttributes.js:
lucide-react/dist/esm/shared/src/utils/hasA11yProp.js:
lucide-react/dist/esm/Icon.js:
lucide-react/dist/esm/createLucideIcon.js:
lucide-react/dist/esm/icons/arrow-up-right.js:
lucide-react/dist/esm/icons/check.js:
lucide-react/dist/esm/icons/chevron-down.js:
lucide-react/dist/esm/icons/chevron-left.js:
lucide-react/dist/esm/icons/chevron-right.js:
lucide-react/dist/esm/icons/circle.js:
lucide-react/dist/esm/icons/copy.js:
lucide-react/dist/esm/icons/crop.js:
lucide-react/dist/esm/icons/file-text.js:
lucide-react/dist/esm/icons/grip-horizontal.js:
lucide-react/dist/esm/icons/hand.js:
lucide-react/dist/esm/icons/image.js:
lucide-react/dist/esm/icons/message-square-plus.js:
lucide-react/dist/esm/icons/minus.js:
lucide-react/dist/esm/icons/pencil.js:
lucide-react/dist/esm/icons/plus.js:
lucide-react/dist/esm/icons/refresh-cw.js:
lucide-react/dist/esm/icons/rotate-ccw.js:
lucide-react/dist/esm/icons/slash.js:
lucide-react/dist/esm/icons/square.js:
lucide-react/dist/esm/icons/undo-2.js:
lucide-react/dist/esm/icons/x.js:
lucide-react/dist/esm/lucide-react.js:
  (**
   * @license lucide-react v0.577.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
return module.exports;}});
