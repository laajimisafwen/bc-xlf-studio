// BC XLF Studio — backend VS Code.
// Source lisible reconstruite depuis le bundle (noms de variables courts hérités de la minification).
// C'est désormais LA source de vérité : éditer ICI puis `npm run build` pour régénérer dist/extension.js.
// Alias principaux : O = require("vscode") wrappé, _ = fs, k = webview panel courant.

"use strict";
var je = Object.create,
    ie = Object.defineProperty,
    _e = Object.getOwnPropertyDescriptor,
    ye = Object.getOwnPropertyNames,
    Re = Object.getPrototypeOf,
    Ge = Object.prototype.hasOwnProperty,
    G = (r, i) => function() {
        return i || (0, r[ye(r)[0]])((i = {
            exports: {}
        }).exports, i), i.exports
    },
    Ve = (r, i) => {
        for (var s in i) ie(r, s, {
            get: i[s],
            enumerable: !0
        })
    },
    Fe = (r, i, s, c) => {
        if (i && typeof i == "object" || typeof i == "function")
            for (let m of ye(i)) !Ge.call(r, m) && m !== s && ie(r, m, {
                get: () => i[m],
                enumerable: !(c = _e(i, m)) || c.enumerable
            });
        return r
    },
    Q = (r, i, s) => (s = r != null ? je(Re(r)) : {}, Fe(i || !r || !r.__esModule ? ie(s, "default", {
        value: r,
        enumerable: !0
    }) : s, r)),
    Xe = r => Fe(ie({}, "__esModule", {
        value: !0
    }), r),
    se = G({
        "node_modules/fast-xml-parser/src/util.js"(r) {
            "use strict";
            var i = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD",
                s = i + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040",
                c = "[" + i + "][" + s + "]*",
                m = new RegExp("^" + c + "$"),
                d = function(t, a) {
                    let u = [],
                        p = a.exec(t);
                    for (; p;) {
                        let o = [];
                        o.startIndex = a.lastIndex - p[0].length;
                        let b = p.length;
                        for (let x = 0; x < b; x++) o.push(p[x]);
                        u.push(o), p = a.exec(t)
                    }
                    return u
                },
                h = function(t) {
                    let a = m.exec(t);
                    return !(a === null || typeof a > "u")
                };
            r.isExist = function(t) {
                return typeof t < "u"
            }, r.isEmptyObject = function(t) {
                return Object.keys(t).length === 0
            }, r.merge = function(t, a, u) {
                if (a) {
                    let p = Object.keys(a),
                        o = p.length;
                    for (let b = 0; b < o; b++) u === "strict" ? t[p[b]] = [a[p[b]]] : t[p[b]] = a[p[b]]
                }
            }, r.getValue = function(t) {
                return r.isExist(t) ? t : ""
            };
            var n = ["hasOwnProperty", "toString", "valueOf", "__defineGetter__", "__defineSetter__", "__lookupGetter__", "__lookupSetter__"],
                e = ["__proto__", "constructor", "prototype"];
            r.isName = h, r.getAllMatches = d, r.nameRegexp = c, r.DANGEROUS_PROPERTY_NAMES = n, r.criticalProperties = e
        }
    }),
    Ne = G({
        "node_modules/fast-xml-parser/src/validator.js"(r) {
            "use strict";
            var i = se(),
                s = {
                    allowBooleanAttributes: !1,
                    unpairedTags: []
                };
            r.validate = function(g, l) {
                l = Object.assign({}, s, l);
                let y = [],
                    C = !1,
                    $ = !1;
                g[0] === "\uFEFF" && (g = g.substr(1));
                for (let N = 0; N < g.length; N++)
                    if (g[N] === "<" && g[N + 1] === "?") {
                        if (N += 2, N = m(g, N), N.err) return N
                    } else if (g[N] === "<") {
                    let D = N;
                    if (N++, g[N] === "!") {
                        N = d(g, N);
                        continue
                    } else {
                        let f = !1;
                        g[N] === "/" && (f = !0, N++);
                        let v = "";
                        for (; N < g.length && g[N] !== ">" && g[N] !== " " && g[N] !== "	" && g[N] !== `
` && g[N] !== "\r"; N++) v += g[N];
                        if (v = v.trim(), v[v.length - 1] === "/" && (v = v.substring(0, v.length - 1), N--), !x(v)) {
                            let F;
                            return v.trim().length === 0 ? F = "Invalid space after '<'." : F = "Tag '" + v + "' is an invalid name.", o("InvalidTag", F, E(g, N))
                        }
                        let w = e(g, N);
                        if (w === !1) return o("InvalidAttr", "Attributes for '" + v + "' have open quote.", E(g, N));
                        let T = w.value;
                        if (N = w.index, T[T.length - 1] === "/") {
                            let F = N - T.length;
                            T = T.substring(0, T.length - 1);
                            let I = a(T, l);
                            if (I === !0) C = !0;
                            else return o(I.err.code, I.err.msg, E(g, F + I.err.line))
                        } else if (f)
                            if (w.tagClosed) {
                                if (T.trim().length > 0) return o("InvalidTag", "Closing tag '" + v + "' can't have attributes or invalid starting.", E(g, D));
                                if (y.length === 0) return o("InvalidTag", "Closing tag '" + v + "' has not been opened.", E(g, D));
                                {
                                    let F = y.pop();
                                    if (v !== F.tagName) {
                                        let I = E(g, F.tagStartPos);
                                        return o("InvalidTag", "Expected closing tag '" + F.tagName + "' (opened in line " + I.line + ", col " + I.col + ") instead of closing tag '" + v + "'.", E(g, D))
                                    }
                                    y.length == 0 && ($ = !0)
                                }
                            } else return o("InvalidTag", "Closing tag '" + v + "' doesn't have proper closing.", E(g, N));
                        else {
                            let F = a(T, l);
                            if (F !== !0) return o(F.err.code, F.err.msg, E(g, N - T.length + F.err.line));
                            if ($ === !0) return o("InvalidXml", "Multiple possible root nodes found.", E(g, N));
                            l.unpairedTags.indexOf(v) !== -1 || y.push({
                                tagName: v,
                                tagStartPos: D
                            }), C = !0
                        }
                        for (N++; N < g.length; N++)
                            if (g[N] === "<")
                                if (g[N + 1] === "!") {
                                    N++, N = d(g, N);
                                    continue
                                } else if (g[N + 1] === "?") {
                            if (N = m(g, ++N), N.err) return N
                        } else break;
                        else if (g[N] === "&") {
                            let F = p(g, N);
                            if (F == -1) return o("InvalidChar", "char '&' is not expected.", E(g, N));
                            N = F
                        } else if ($ === !0 && !c(g[N])) return o("InvalidXml", "Extra text at the end", E(g, N));
                        g[N] === "<" && N--
                    }
                } else {
                    if (c(g[N])) continue;
                    return o("InvalidChar", "char '" + g[N] + "' is not expected.", E(g, N))
                }
                if (C) {
                    if (y.length == 1) return o("InvalidTag", "Unclosed tag '" + y[0].tagName + "'.", E(g, y[0].tagStartPos));
                    if (y.length > 0) return o("InvalidXml", "Invalid '" + JSON.stringify(y.map(N => N.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", {
                        line: 1,
                        col: 1
                    })
                } else return o("InvalidXml", "Start tag expected.", 1);
                return !0
            };

            function c(g) {
                return g === " " || g === "	" || g === `
` || g === "\r"
            }

            function m(g, l) {
                let y = l;
                for (; l < g.length; l++)
                    if (g[l] == "?" || g[l] == " ") {
                        let C = g.substr(y, l - y);
                        if (l > 5 && C === "xml") return o("InvalidXml", "XML declaration allowed only at the start of the document.", E(g, l));
                        if (g[l] == "?" && g[l + 1] == ">") {
                            l++;
                            break
                        } else continue
                    } return l
            }

            function d(g, l) {
                if (g.length > l + 5 && g[l + 1] === "-" && g[l + 2] === "-") {
                    for (l += 3; l < g.length; l++)
                        if (g[l] === "-" && g[l + 1] === "-" && g[l + 2] === ">") {
                            l += 2;
                            break
                        }
                } else if (g.length > l + 8 && g[l + 1] === "D" && g[l + 2] === "O" && g[l + 3] === "C" && g[l + 4] === "T" && g[l + 5] === "Y" && g[l + 6] === "P" && g[l + 7] === "E") {
                    let y = 1;
                    for (l += 8; l < g.length; l++)
                        if (g[l] === "<") y++;
                        else if (g[l] === ">" && (y--, y === 0)) break
                } else if (g.length > l + 9 && g[l + 1] === "[" && g[l + 2] === "C" && g[l + 3] === "D" && g[l + 4] === "A" && g[l + 5] === "T" && g[l + 6] === "A" && g[l + 7] === "[") {
                    for (l += 8; l < g.length; l++)
                        if (g[l] === "]" && g[l + 1] === "]" && g[l + 2] === ">") {
                            l += 2;
                            break
                        }
                }
                return l
            }
            var h = '"',
                n = "'";

            function e(g, l) {
                let y = "",
                    C = "",
                    $ = !1;
                for (; l < g.length; l++) {
                    if (g[l] === h || g[l] === n) C === "" ? C = g[l] : C !== g[l] || (C = "");
                    else if (g[l] === ">" && C === "") {
                        $ = !0;
                        break
                    }
                    y += g[l]
                }
                return C !== "" ? !1 : {
                    value: y,
                    index: l,
                    tagClosed: $
                }
            }
            var t = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");

            function a(g, l) {
                let y = i.getAllMatches(g, t),
                    C = {};
                for (let $ = 0; $ < y.length; $++) {
                    if (y[$][1].length === 0) return o("InvalidAttr", "Attribute '" + y[$][2] + "' has no space in starting.", A(y[$]));
                    if (y[$][3] !== void 0 && y[$][4] === void 0) return o("InvalidAttr", "Attribute '" + y[$][2] + "' is without value.", A(y[$]));
                    if (y[$][3] === void 0 && !l.allowBooleanAttributes) return o("InvalidAttr", "boolean attribute '" + y[$][2] + "' is not allowed.", A(y[$]));
                    let N = y[$][2];
                    if (!b(N)) return o("InvalidAttr", "Attribute '" + N + "' is an invalid name.", A(y[$]));
                    if (!C.hasOwnProperty(N)) C[N] = 1;
                    else return o("InvalidAttr", "Attribute '" + N + "' is repeated.", A(y[$]))
                }
                return !0
            }

            function u(g, l) {
                let y = /\d/;
                for (g[l] === "x" && (l++, y = /[\da-fA-F]/); l < g.length; l++) {
                    if (g[l] === ";") return l;
                    if (!g[l].match(y)) break
                }
                return -1
            }

            function p(g, l) {
                if (l++, g[l] === ";") return -1;
                if (g[l] === "#") return l++, u(g, l);
                let y = 0;
                for (; l < g.length; l++, y++)
                    if (!(g[l].match(/\w/) && y < 20)) {
                        if (g[l] === ";") break;
                        return -1
                    } return l
            }

            function o(g, l, y) {
                return {
                    err: {
                        code: g,
                        msg: l,
                        line: y.line || y,
                        col: y.col
                    }
                }
            }

            function b(g) {
                return i.isName(g)
            }

            function x(g) {
                return i.isName(g)
            }

            function E(g, l) {
                let y = g.substring(0, l).split(/\r?\n/);
                return {
                    line: y.length,
                    col: y[y.length - 1].length + 1
                }
            }

            function A(g) {
                return g.startIndex + g[1].length
            }
        }
    }),
    Ue = G({
        "node_modules/fast-xml-parser/src/xmlparser/OptionsBuilder.js"(r) {
            var {
                DANGEROUS_PROPERTY_NAMES: i,
                criticalProperties: s
            } = se(), c = e => i.includes(e) ? "__" + e : e, m = {
                preserveOrder: !1,
                attributeNamePrefix: "@_",
                attributesGroupName: !1,
                textNodeName: "#text",
                ignoreAttributes: !0,
                removeNSPrefix: !1,
                allowBooleanAttributes: !1,
                parseTagValue: !0,
                parseAttributeValue: !1,
                trimValues: !0,
                cdataPropName: !1,
                numberParseOptions: {
                    hex: !0,
                    leadingZeros: !0,
                    eNotation: !0
                },
                tagValueProcessor: function(e, t) {
                    return t
                },
                attributeValueProcessor: function(e, t) {
                    return t
                },
                stopNodes: [],
                alwaysCreateTextNode: !1,
                isArray: () => !1,
                commentPropName: !1,
                unpairedTags: [],
                processEntities: !0,
                htmlEntities: !1,
                ignoreDeclaration: !1,
                ignorePiTags: !1,
                transformTagName: !1,
                transformAttributeName: !1,
                updateTag: function(e, t, a) {
                    return e
                },
                captureMetaData: !1,
                maxNestedTags: 100,
                strictReservedNames: !0,
                onDangerousProperty: c
            };

            function d(e, t) {
                if (typeof e != "string") return;
                let a = e.toLowerCase();
                if (i.some(u => a === u.toLowerCase())) throw new Error(`[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
                if (s.some(u => a === u.toLowerCase())) throw new Error(`[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`)
            }

            function h(e) {
                return typeof e == "boolean" ? {
                    enabled: e,
                    maxEntitySize: 1e4,
                    maxExpansionDepth: 10,
                    maxTotalExpansions: 1e3,
                    maxExpandedLength: 1e5,
                    allowedTags: null,
                    tagFilter: null
                } : typeof e == "object" && e !== null ? {
                    enabled: e.enabled !== !1,
                    maxEntitySize: Math.max(1, e.maxEntitySize ?? 1e4),
                    maxExpansionDepth: Math.max(1, e.maxExpansionDepth ?? 1e4),
                    maxTotalExpansions: Math.max(1, e.maxTotalExpansions ?? 1 / 0),
                    maxExpandedLength: Math.max(1, e.maxExpandedLength ?? 1e5),
                    maxEntityCount: Math.max(1, e.maxEntityCount ?? 1e3),
                    allowedTags: e.allowedTags ?? null,
                    tagFilter: e.tagFilter ?? null
                } : h(!0)
            }
            var n = function(e) {
                let t = Object.assign({}, m, e),
                    a = [{
                        value: t.attributeNamePrefix,
                        name: "attributeNamePrefix"
                    }, {
                        value: t.attributesGroupName,
                        name: "attributesGroupName"
                    }, {
                        value: t.textNodeName,
                        name: "textNodeName"
                    }, {
                        value: t.cdataPropName,
                        name: "cdataPropName"
                    }, {
                        value: t.commentPropName,
                        name: "commentPropName"
                    }];
                for (let {
                        value: u,
                        name: p
                    }
                    of a) u && d(u, p);
                return t.onDangerousProperty === null && (t.onDangerousProperty = c), t.processEntities = h(t.processEntities), t
            };
            r.buildOptions = n, r.defaultOptions = m
        }
    }),
    qe = G({
        "node_modules/fast-xml-parser/src/xmlparser/xmlNode.js"(r, i) {
            "use strict";
            var s = class {
                constructor(c) {
                    this.tagname = c, this.child = [], this[":@"] = {}
                }
                add(c, m) {
                    c === "__proto__" && (c = "#__proto__"), this.child.push({
                        [c]: m
                    })
                }
                addChild(c) {
                    c.tagname === "__proto__" && (c.tagname = "#__proto__"), c[":@"] && Object.keys(c[":@"]).length > 0 ? this.child.push({
                        [c.tagname]: c.child,
                        ":@": c[":@"]
                    }) : this.child.push({
                        [c.tagname]: c.child
                    })
                }
            };
            i.exports = s
        }
    }),
    Ke = G({
        "node_modules/fast-xml-parser/src/xmlparser/DocTypeReader.js"(r, i) {
            var s = se(),
                c = class {
                    constructor(n) {
                        this.suppressValidationErr = !n, this.options = n || {}
                    }
                    readDocType(n, e) {
                        let t = Object.create(null),
                            a = 0;
                        if (n[e + 3] === "O" && n[e + 4] === "C" && n[e + 5] === "T" && n[e + 6] === "Y" && n[e + 7] === "P" && n[e + 8] === "E") {
                            e = e + 9;
                            let u = 1,
                                p = !1,
                                o = !1,
                                b = "";
                            for (; e < n.length; e++)
                                if (n[e] === "<" && !o) {
                                    if (p && d(n, "!ENTITY", e)) {
                                        e += 7;
                                        let x, E;
                                        if ([x, E, e] = this.readEntityExp(n, e + 1, this.suppressValidationErr), E.indexOf("&") === -1) {
                                            if (this.options.enabled !== !1 && this.options.maxEntityCount != null && a >= this.options.maxEntityCount) throw new Error(`Entity count (${a+1}) exceeds maximum allowed (${this.options.maxEntityCount})`);
                                            let A = x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                                            t[x] = {
                                                regx: RegExp(`&${A};`, "g"),
                                                val: E
                                            }, a++
                                        }
                                    } else if (p && d(n, "!ELEMENT", e)) {
                                        e += 8;
                                        let {
                                            index: x
                                        } = this.readElementExp(n, e + 1);
                                        e = x
                                    } else if (p && d(n, "!ATTLIST", e)) e += 8;
                                    else if (p && d(n, "!NOTATION", e)) {
                                        e += 9;
                                        let {
                                            index: x
                                        } = this.readNotationExp(n, e + 1, this.suppressValidationErr);
                                        e = x
                                    } else if (d(n, "!--", e)) o = !0;
                                    else throw new Error("Invalid DOCTYPE");
                                    u++, b = ""
                                } else if (n[e] === ">") {
                                if (o ? n[e - 1] === "-" && n[e - 2] === "-" && (o = !1, u--) : u--, u === 0) break
                            } else n[e] === "[" ? p = !0 : b += n[e];
                            if (u !== 0) throw new Error("Unclosed DOCTYPE")
                        } else throw new Error("Invalid Tag instead of DOCTYPE");
                        return {
                            entities: t,
                            i: e
                        }
                    }
                    readEntityExp(n, e) {
                        e = m(n, e);
                        let t = "";
                        for (; e < n.length && !/\s/.test(n[e]) && n[e] !== '"' && n[e] !== "'";) t += n[e], e++;
                        if (h(t), e = m(n, e), !this.suppressValidationErr) {
                            if (n.substring(e, e + 6).toUpperCase() === "SYSTEM") throw new Error("External entities are not supported");
                            if (n[e] === "%") throw new Error("Parameter entities are not supported")
                        }
                        let a = "";
                        if ([e, a] = this.readIdentifierVal(n, e, "entity"), this.options.enabled !== !1 && this.options.maxEntitySize != null && a.length > this.options.maxEntitySize) throw new Error(`Entity "${t}" size (${a.length}) exceeds maximum allowed size (${this.options.maxEntitySize})`);
                        return e--, [t, a, e]
                    }
                    readNotationExp(n, e) {
                        e = m(n, e);
                        let t = "";
                        for (; e < n.length && !/\s/.test(n[e]);) t += n[e], e++;
                        !this.suppressValidationErr && h(t), e = m(n, e);
                        let a = n.substring(e, e + 6).toUpperCase();
                        if (!this.suppressValidationErr && a !== "SYSTEM" && a !== "PUBLIC") throw new Error(`Expected SYSTEM or PUBLIC, found "${a}"`);
                        e += a.length, e = m(n, e);
                        let u = null,
                            p = null;
                        if (a === "PUBLIC")[e, u] = this.readIdentifierVal(n, e, "publicIdentifier"), e = m(n, e), (n[e] === '"' || n[e] === "'") && ([e, p] = this.readIdentifierVal(n, e, "systemIdentifier"));
                        else if (a === "SYSTEM" && ([e, p] = this.readIdentifierVal(n, e, "systemIdentifier"), !this.suppressValidationErr && !p)) throw new Error("Missing mandatory system identifier for SYSTEM notation");
                        return {
                            notationName: t,
                            publicIdentifier: u,
                            systemIdentifier: p,
                            index: --e
                        }
                    }
                    readIdentifierVal(n, e, t) {
                        let a = "",
                            u = n[e];
                        if (u !== '"' && u !== "'") throw new Error(`Expected quoted string, found "${u}"`);
                        for (e++; e < n.length && n[e] !== u;) a += n[e], e++;
                        if (n[e] !== u) throw new Error(`Unterminated ${t} value`);
                        return e++, [e, a]
                    }
                    readElementExp(n, e) {
                        e = m(n, e);
                        let t = "";
                        for (; e < n.length && !/\s/.test(n[e]);) t += n[e], e++;
                        if (!this.suppressValidationErr && !s.isName(t)) throw new Error(`Invalid element name: "${t}"`);
                        e = m(n, e);
                        let a = "";
                        if (n[e] === "E" && d(n, "MPTY", e)) e += 4;
                        else if (n[e] === "A" && d(n, "NY", e)) e += 2;
                        else if (n[e] === "(") {
                            for (e++; e < n.length && n[e] !== ")";) a += n[e], e++;
                            if (n[e] !== ")") throw new Error("Unterminated content model")
                        } else if (!this.suppressValidationErr) throw new Error(`Invalid Element Expression, found "${n[e]}"`);
                        return {
                            elementName: t,
                            contentModel: a.trim(),
                            index: e
                        }
                    }
                    readAttlistExp(n, e) {
                        e = m(n, e);
                        let t = "";
                        for (; e < n.length && !/\s/.test(n[e]);) t += n[e], e++;
                        h(t), e = m(n, e);
                        let a = "";
                        for (; e < n.length && !/\s/.test(n[e]);) a += n[e], e++;
                        if (!h(a)) throw new Error(`Invalid attribute name: "${a}"`);
                        e = m(n, e);
                        let u = "";
                        if (n.substring(e, e + 8).toUpperCase() === "NOTATION") {
                            if (u = "NOTATION", e += 8, e = m(n, e), n[e] !== "(") throw new Error(`Expected '(', found "${n[e]}"`);
                            e++;
                            let o = [];
                            for (; e < n.length && n[e] !== ")";) {
                                let b = "";
                                for (; e < n.length && n[e] !== "|" && n[e] !== ")";) b += n[e], e++;
                                if (b = b.trim(), !h(b)) throw new Error(`Invalid notation name: "${b}"`);
                                o.push(b), n[e] === "|" && (e++, e = m(n, e))
                            }
                            if (n[e] !== ")") throw new Error("Unterminated list of notations");
                            e++, u += " (" + o.join("|") + ")"
                        } else {
                            for (; e < n.length && !/\s/.test(n[e]);) u += n[e], e++;
                            let o = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
                            if (!this.suppressValidationErr && !o.includes(u.toUpperCase())) throw new Error(`Invalid attribute type: "${u}"`)
                        }
                        e = m(n, e);
                        let p = "";
                        return n.substring(e, e + 8).toUpperCase() === "#REQUIRED" ? (p = "#REQUIRED", e += 8) : n.substring(e, e + 7).toUpperCase() === "#IMPLIED" ? (p = "#IMPLIED", e += 7) : [e, p] = this.readIdentifierVal(n, e, "ATTLIST"), {
                            elementName: t,
                            attributeName: a,
                            attributeType: u,
                            defaultValue: p,
                            index: e
                        }
                    }
                },
                m = (n, e) => {
                    for (; e < n.length && /\s/.test(n[e]);) e++;
                    return e
                };

            function d(n, e, t) {
                for (let a = 0; a < e.length; a++)
                    if (e[a] !== n[t + a + 1]) return !1;
                return !0
            }

            function h(n) {
                if (s.isName(n)) return n;
                throw new Error(`Invalid entity name ${n}`)
            }
            i.exports = c
        }
    }),
    ze = G({
        "node_modules/strnum/strnum.js"(r, i) {
            var s = /^[-+]?0x[a-fA-F0-9]+$/,
                c = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/,
                m = {
                    hex: !0,
                    leadingZeros: !0,
                    decimalPoint: ".",
                    eNotation: !0
                };

            function d(e, t = {}) {
                if (t = Object.assign({}, m, t), !e || typeof e != "string") return e;
                let a = e.trim();
                if (t.skipLike !== void 0 && t.skipLike.test(a)) return e;
                if (e === "0") return 0;
                if (t.hex && s.test(a)) return n(a, 16);
                if (a.search(/[eE]/) !== -1) {
                    let u = a.match(/^([-\+])?(0*)([0-9]*(\.[0-9]*)?[eE][-\+]?[0-9]+)$/);
                    if (u) {
                        if (t.leadingZeros) a = (u[1] || "") + u[3];
                        else if (!(u[2] === "0" && u[3][0] === ".")) return e;
                        return t.eNotation ? Number(a) : e
                    } else return e
                } else {
                    let u = c.exec(a);
                    if (u) {
                        let p = u[1],
                            o = u[2],
                            b = h(u[3]);
                        if (!t.leadingZeros && o.length > 0 && p && a[2] !== "." || !t.leadingZeros && o.length > 0 && !p && a[1] !== ".") return e;
                        if (t.leadingZeros && o === e) return 0;
                        {
                            let x = Number(a),
                                E = "" + x;
                            return E.search(/[eE]/) !== -1 ? t.eNotation ? x : e : a.indexOf(".") !== -1 ? E === "0" && b === "" || E === b || p && E === "-" + b ? x : e : o ? b === E || p + b === E ? x : e : a === E || a === p + E ? x : e
                        }
                    } else return e
                }
            }

            function h(e) {
                return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e
            }

            function n(e, t) {
                if (parseInt) return parseInt(e, t);
                if (Number.parseInt) return Number.parseInt(e, t);
                if (window && window.parseInt) return window.parseInt(e, t);
                throw new Error("parseInt, Number.parseInt, window.parseInt are not supported")
            }
            i.exports = d
        }
    }),
    ve = G({
        "node_modules/fast-xml-parser/src/ignoreAttributes.js"(r, i) {
            function s(c) {
                return typeof c == "function" ? c : Array.isArray(c) ? m => {
                    for (let d of c)
                        if (typeof d == "string" && m === d || d instanceof RegExp && d.test(m)) return !0
                } : () => !1
            }
            i.exports = s
        }
    }),
    Je = G({
        "node_modules/fast-xml-parser/src/xmlparser/OrderedObjParser.js"(r, i) {
            "use strict";
            var s = se(),
                c = qe(),
                m = Ke(),
                d = ze(),
                h = ve(),
                n = class {
                    constructor(f) {
                        if (this.options = f, this.currentNode = null, this.tagsNodeStack = [], this.docTypeEntities = {}, this.lastEntities = {
                                apos: {
                                    regex: /&(apos|#39|#x27);/g,
                                    val: "'"
                                },
                                gt: {
                                    regex: /&(gt|#62|#x3E);/g,
                                    val: ">"
                                },
                                lt: {
                                    regex: /&(lt|#60|#x3C);/g,
                                    val: "<"
                                },
                                quot: {
                                    regex: /&(quot|#34|#x22);/g,
                                    val: '"'
                                }
                            }, this.ampEntity = {
                                regex: /&(amp|#38|#x26);/g,
                                val: "&"
                            }, this.htmlEntities = {
                                space: {
                                    regex: /&(nbsp|#160);/g,
                                    val: " "
                                },
                                cent: {
                                    regex: /&(cent|#162);/g,
                                    val: "\xA2"
                                },
                                pound: {
                                    regex: /&(pound|#163);/g,
                                    val: "\xA3"
                                },
                                yen: {
                                    regex: /&(yen|#165);/g,
                                    val: "\xA5"
                                },
                                euro: {
                                    regex: /&(euro|#8364);/g,
                                    val: "\u20AC"
                                },
                                copyright: {
                                    regex: /&(copy|#169);/g,
                                    val: "\xA9"
                                },
                                reg: {
                                    regex: /&(reg|#174);/g,
                                    val: "\xAE"
                                },
                                inr: {
                                    regex: /&(inr|#8377);/g,
                                    val: "\u20B9"
                                },
                                num_dec: {
                                    regex: /&#([0-9]{1,7});/g,
                                    val: (v, w) => N(w, 10, "&#")
                                },
                                num_hex: {
                                    regex: /&#x([0-9a-fA-F]{1,6});/g,
                                    val: (v, w) => N(w, 16, "&#x")
                                }
                            }, this.addExternalEntities = e, this.parseXml = o, this.parseTextData = t, this.resolveNameSpace = a, this.buildAttributesMap = p, this.isItStopNode = A, this.replaceEntitiesValue = x, this.readStopNodeData = C, this.saveTextToParentTag = E, this.addChild = b, this.ignoreAttributesFn = h(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
                            this.stopNodesExact = new Set, this.stopNodesWildcard = new Set;
                            for (let v = 0; v < this.options.stopNodes.length; v++) {
                                let w = this.options.stopNodes[v];
                                typeof w == "string" && (w.startsWith("*.") ? this.stopNodesWildcard.add(w.substring(2)) : this.stopNodesExact.add(w))
                            }
                        }
                    }
                };

            function e(f) {
                let v = Object.keys(f);
                for (let w = 0; w < v.length; w++) {
                    let T = v[w],
                        F = T.replace(/[.\-+*:]/g, "\\.");
                    this.lastEntities[T] = {
                        regex: new RegExp("&" + F + ";", "g"),
                        val: f[T]
                    }
                }
            }

            function t(f, v, w, T, F, I, P) {
                if (f !== void 0 && (this.options.trimValues && !T && (f = f.trim()), f.length > 0)) {
                    P || (f = this.replaceEntitiesValue(f, v, w));
                    let L = this.options.tagValueProcessor(v, f, w, F, I);
                    return L == null ? f : typeof L != typeof f || L !== f ? L : this.options.trimValues ? $(f, this.options.parseTagValue, this.options.numberParseOptions) : f.trim() === f ? $(f, this.options.parseTagValue, this.options.numberParseOptions) : f
                }
            }

            function a(f) {
                if (this.options.removeNSPrefix) {
                    let v = f.split(":"),
                        w = f.charAt(0) === "/" ? "/" : "";
                    if (v[0] === "xmlns") return "";
                    v.length === 2 && (f = w + v[1])
                }
                return f
            }
            var u = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");

            function p(f, v, w) {
                if (this.options.ignoreAttributes !== !0 && typeof f == "string") {
                    let T = s.getAllMatches(f, u),
                        F = T.length,
                        I = {};
                    for (let P = 0; P < F; P++) {
                        let L = this.resolveNameSpace(T[P][1]);
                        if (this.ignoreAttributesFn(L, v)) continue;
                        let S = T[P][4],
                            B = this.options.attributeNamePrefix + L;
                        if (L.length)
                            if (this.options.transformAttributeName && (B = this.options.transformAttributeName(B)), B = D(B, this.options), S !== void 0) {
                                this.options.trimValues && (S = S.trim()), S = this.replaceEntitiesValue(S, w, v);
                                let M = this.options.attributeValueProcessor(L, S, v);
                                M == null ? I[B] = S : typeof M != typeof S || M !== S ? I[B] = M : I[B] = $(S, this.options.parseAttributeValue, this.options.numberParseOptions)
                            } else this.options.allowBooleanAttributes && (I[B] = !0)
                    }
                    if (!Object.keys(I).length) return;
                    if (this.options.attributesGroupName) {
                        let P = {};
                        return P[this.options.attributesGroupName] = I, P
                    }
                    return I
                }
            }
            var o = function(f) {
                f = f.replace(/\r\n?/g, `
`);
                let v = new c("!xml"),
                    w = v,
                    T = "",
                    F = "";
                this.entityExpansionCount = 0, this.currentExpandedLength = 0;
                let I = new m(this.options.processEntities);
                for (let P = 0; P < f.length; P++)
                    if (f[P] === "<")
                        if (f[P + 1] === "/") {
                            let L = l(f, ">", P, "Closing Tag is not closed."),
                                S = f.substring(P + 2, L).trim();
                            if (this.options.removeNSPrefix) {
                                let V = S.indexOf(":");
                                V !== -1 && (S = S.substr(V + 1))
                            }
                            this.options.transformTagName && (S = this.options.transformTagName(S)), w && (T = this.saveTextToParentTag(T, w, F));
                            let B = F.substring(F.lastIndexOf(".") + 1);
                            if (S && this.options.unpairedTags.indexOf(S) !== -1) throw new Error(`Unpaired tag can not be used as closing tag: </${S}>`);
                            let M = 0;
                            B && this.options.unpairedTags.indexOf(B) !== -1 ? (M = F.lastIndexOf(".", F.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : M = F.lastIndexOf("."), F = F.substring(0, M), w = this.tagsNodeStack.pop(), T = "", P = L
                        } else if (f[P + 1] === "?") {
                    let L = y(f, P, !1, "?>");
                    if (!L) throw new Error("Pi Tag is not closed.");
                    if (T = this.saveTextToParentTag(T, w, F), !(this.options.ignoreDeclaration && L.tagName === "?xml" || this.options.ignorePiTags)) {
                        let S = new c(L.tagName);
                        S.add(this.options.textNodeName, ""), L.tagName !== L.tagExp && L.attrExpPresent && (S[":@"] = this.buildAttributesMap(L.tagExp, F, L.tagName)), this.addChild(w, S, F, P)
                    }
                    P = L.closeIndex + 1
                } else if (f.substr(P + 1, 3) === "!--") {
                    let L = l(f, "-->", P + 4, "Comment is not closed.");
                    if (this.options.commentPropName) {
                        let S = f.substring(P + 4, L - 2);
                        T = this.saveTextToParentTag(T, w, F), w.add(this.options.commentPropName, [{
                            [this.options.textNodeName]: S
                        }])
                    }
                    P = L
                } else if (f.substr(P + 1, 2) === "!D") {
                    let L = I.readDocType(f, P);
                    this.docTypeEntities = L.entities, P = L.i
                } else if (f.substr(P + 1, 2) === "![") {
                    let L = l(f, "]]>", P, "CDATA is not closed.") - 2,
                        S = f.substring(P + 9, L);
                    T = this.saveTextToParentTag(T, w, F);
                    let B = this.parseTextData(S, w.tagname, F, !0, !1, !0, !0);
                    B == null && (B = ""), this.options.cdataPropName ? w.add(this.options.cdataPropName, [{
                        [this.options.textNodeName]: S
                    }]) : w.add(this.options.textNodeName, B), P = L + 2
                } else {
                    let L = y(f, P, this.options.removeNSPrefix),
                        S = L.tagName,
                        B = L.rawTagName,
                        M = L.tagExp,
                        V = L.attrExpPresent,
                        we = L.closeIndex;
                    if (this.options.transformTagName) {
                        let j = this.options.transformTagName(S);
                        M === S && (M = j), S = j
                    }
                    if (this.options.strictReservedNames && (S === this.options.commentPropName || S === this.options.cdataPropName || S === this.options.textNodeName || S === this.options.attributesGroupName)) throw new Error(`Invalid tag name: ${S}`);
                    w && T && w.tagname !== "!xml" && (T = this.saveTextToParentTag(T, w, F, !1));
                    let be = w;
                    be && this.options.unpairedTags.indexOf(be.tagname) !== -1 && (w = this.tagsNodeStack.pop(), F = F.substring(0, F.lastIndexOf("."))), S !== v.tagname && (F += F ? "." + S : S);
                    let le = P;
                    if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, F, S)) {
                        let j = "";
                        if (M.length > 0 && M.lastIndexOf("/") === M.length - 1) S[S.length - 1] === "/" ? (S = S.substr(0, S.length - 1), F = F.substr(0, F.length - 1), M = S) : M = M.substr(0, M.length - 1), P = L.closeIndex;
                        else if (this.options.unpairedTags.indexOf(S) !== -1) P = L.closeIndex;
                        else {
                            let ue = this.readStopNodeData(f, B, we + 1);
                            if (!ue) throw new Error(`Unexpected end of ${B}`);
                            P = ue.i, j = ue.tagContent
                        }
                        let z = new c(S);
                        S !== M && V && (z[":@"] = this.buildAttributesMap(M, F, S)), j && (j = this.parseTextData(j, S, F, !0, V, !0, !0)), F = F.substr(0, F.lastIndexOf(".")), z.add(this.options.textNodeName, j), this.addChild(w, z, F, le)
                    } else {
                        if (M.length > 0 && M.lastIndexOf("/") === M.length - 1) {
                            if (S[S.length - 1] === "/" ? (S = S.substr(0, S.length - 1), F = F.substr(0, F.length - 1), M = S) : M = M.substr(0, M.length - 1), this.options.transformTagName) {
                                let z = this.options.transformTagName(S);
                                M === S && (M = z), S = z
                            }
                            let j = new c(S);
                            S !== M && V && (j[":@"] = this.buildAttributesMap(M, F, S)), this.addChild(w, j, F, le), F = F.substr(0, F.lastIndexOf("."))
                        } else if (this.options.unpairedTags.indexOf(S) !== -1) {
                            let j = new c(S);
                            S !== M && V && (j[":@"] = this.buildAttributesMap(M, F)), this.addChild(w, j, F, le), F = F.substr(0, F.lastIndexOf(".")), P = L.closeIndex;
                            continue
                        } else {
                            let j = new c(S);
                            if (this.tagsNodeStack.length > this.options.maxNestedTags) throw new Error("Maximum nested tags exceeded");
                            this.tagsNodeStack.push(w), S !== M && V && (j[":@"] = this.buildAttributesMap(M, F, S)), this.addChild(w, j, F), w = j
                        }
                        T = "", P = we
                    }
                } else T += f[P];
                return v.child
            };

            function b(f, v, w, T) {
                this.options.captureMetaData || (T = void 0);
                let F = this.options.updateTag(v.tagname, w, v[":@"]);
                F === !1 || (typeof F == "string" && (v.tagname = F), f.addChild(v, T))
            }
            var x = function(f, v, w) {
                if (f.indexOf("&") === -1) return f;
                let T = this.options.processEntities;
                if (!T.enabled || T.allowedTags && !T.allowedTags.includes(v) || T.tagFilter && !T.tagFilter(v, w)) return f;
                for (let F in this.docTypeEntities) {
                    let I = this.docTypeEntities[F],
                        P = f.match(I.regx);
                    if (P) {
                        if (this.entityExpansionCount += P.length, T.maxTotalExpansions && this.entityExpansionCount > T.maxTotalExpansions) throw new Error(`Entity expansion limit exceeded: ${this.entityExpansionCount} > ${T.maxTotalExpansions}`);
                        let L = f.length;
                        if (f = f.replace(I.regx, I.val), T.maxExpandedLength && (this.currentExpandedLength += f.length - L, this.currentExpandedLength > T.maxExpandedLength)) throw new Error(`Total expanded content size exceeded: ${this.currentExpandedLength} > ${T.maxExpandedLength}`)
                    }
                }
                if (f.indexOf("&") === -1) return f;
                for (let F of Object.keys(this.lastEntities)) {
                    let I = this.lastEntities[F],
                        P = f.match(I.regex);
                    if (P && (this.entityExpansionCount += P.length, T.maxTotalExpansions && this.entityExpansionCount > T.maxTotalExpansions)) throw new Error(`Entity expansion limit exceeded: ${this.entityExpansionCount} > ${T.maxTotalExpansions}`);
                    f = f.replace(I.regex, I.val)
                }
                if (f.indexOf("&") === -1) return f;
                if (this.options.htmlEntities)
                    for (let F of Object.keys(this.htmlEntities)) {
                        let I = this.htmlEntities[F],
                            P = f.match(I.regex);
                        if (P && (this.entityExpansionCount += P.length, T.maxTotalExpansions && this.entityExpansionCount > T.maxTotalExpansions)) throw new Error(`Entity expansion limit exceeded: ${this.entityExpansionCount} > ${T.maxTotalExpansions}`);
                        f = f.replace(I.regex, I.val)
                    }
                return f = f.replace(this.ampEntity.regex, this.ampEntity.val), f
            };

            function E(f, v, w, T) {
                return f && (T === void 0 && (T = v.child.length === 0), f = this.parseTextData(f, v.tagname, w, !1, v[":@"] ? Object.keys(v[":@"]).length !== 0 : !1, T), f !== void 0 && f !== "" && v.add(this.options.textNodeName, f), f = ""), f
            }

            function A(f, v, w, T) {
                return !!(v && v.has(T) || f && f.has(w))
            }

            function g(f, v, w = ">") {
                let T, F = "";
                for (let I = v; I < f.length; I++) {
                    let P = f[I];
                    if (T) P === T && (T = "");
                    else if (P === '"' || P === "'") T = P;
                    else if (P === w[0])
                        if (w[1]) {
                            if (f[I + 1] === w[1]) return {
                                data: F,
                                index: I
                            }
                        } else return {
                            data: F,
                            index: I
                        };
                    else P === "	" && (P = " ");
                    F += P
                }
            }

            function l(f, v, w, T) {
                let F = f.indexOf(v, w);
                if (F === -1) throw new Error(T);
                return F + v.length - 1
            }

            function y(f, v, w, T = ">") {
                let F = g(f, v + 1, T);
                if (!F) return;
                let I = F.data,
                    P = F.index,
                    L = I.search(/\s/),
                    S = I,
                    B = !0;
                L !== -1 && (S = I.substring(0, L), I = I.substring(L + 1).trimStart());
                let M = S;
                if (w) {
                    let V = S.indexOf(":");
                    V !== -1 && (S = S.substr(V + 1), B = S !== F.data.substr(V + 1))
                }
                return {
                    tagName: S,
                    tagExp: I,
                    closeIndex: P,
                    attrExpPresent: B,
                    rawTagName: M
                }
            }

            function C(f, v, w) {
                let T = w,
                    F = 1;
                for (; w < f.length; w++)
                    if (f[w] === "<")
                        if (f[w + 1] === "/") {
                            let I = l(f, ">", w, `${v} is not closed`);
                            if (f.substring(w + 2, I).trim() === v && (F--, F === 0)) return {
                                tagContent: f.substring(T, w),
                                i: I
                            };
                            w = I
                        } else if (f[w + 1] === "?") w = l(f, "?>", w + 1, "StopNode is not closed.");
                else if (f.substr(w + 1, 3) === "!--") w = l(f, "-->", w + 3, "StopNode is not closed.");
                else if (f.substr(w + 1, 2) === "![") w = l(f, "]]>", w, "StopNode is not closed.") - 2;
                else {
                    let I = y(f, w, ">");
                    I && ((I && I.tagName) === v && I.tagExp[I.tagExp.length - 1] !== "/" && F++, w = I.closeIndex)
                }
            }

            function $(f, v, w) {
                if (v && typeof f == "string") {
                    let T = f.trim();
                    return T === "true" ? !0 : T === "false" ? !1 : d(f, w)
                } else return s.isExist(f) ? f : ""
            }

            function N(f, v, w) {
                let T = Number.parseInt(f, v);
                return T >= 0 && T <= 1114111 ? String.fromCodePoint(T) : w + f + ";"
            }

            function D(f, v) {
                if (s.criticalProperties.includes(f)) throw new Error(`[SECURITY] Invalid name: "${f}" is a reserved JavaScript keyword that could cause prototype pollution`);
                return s.DANGEROUS_PROPERTY_NAMES.includes(f) ? v.onDangerousProperty(f) : f
            }
            i.exports = n
        }
    }),
    Ye = G({
        "node_modules/fast-xml-parser/src/xmlparser/node2json.js"(r) {
            "use strict";

            function i(h, n) {
                return s(h, n)
            }

            function s(h, n, e) {
                let t, a = {};
                for (let u = 0; u < h.length; u++) {
                    let p = h[u],
                        o = c(p),
                        b = "";
                    if (e === void 0 ? b = o : b = e + "." + o, o === n.textNodeName) t === void 0 ? t = p[o] : t += "" + p[o];
                    else {
                        if (o === void 0) continue;
                        if (p[o]) {
                            let x = s(p[o], n, b),
                                E = d(x, n);
                            p[":@"] ? m(x, p[":@"], b, n) : Object.keys(x).length === 1 && x[n.textNodeName] !== void 0 && !n.alwaysCreateTextNode ? x = x[n.textNodeName] : Object.keys(x).length === 0 && (n.alwaysCreateTextNode ? x[n.textNodeName] = "" : x = ""), a[o] !== void 0 && a.hasOwnProperty(o) ? (Array.isArray(a[o]) || (a[o] = [a[o]]), a[o].push(x)) : n.isArray(o, b, E) ? a[o] = [x] : a[o] = x
                        }
                    }
                }
                return typeof t == "string" ? t.length > 0 && (a[n.textNodeName] = t) : t !== void 0 && (a[n.textNodeName] = t), a
            }

            function c(h) {
                let n = Object.keys(h);
                for (let e = 0; e < n.length; e++) {
                    let t = n[e];
                    if (t !== ":@") return t
                }
            }

            function m(h, n, e, t) {
                if (n) {
                    let a = Object.keys(n),
                        u = a.length;
                    for (let p = 0; p < u; p++) {
                        let o = a[p];
                        t.isArray(o, e + "." + o, !0, !0) ? h[o] = [n[o]] : h[o] = n[o]
                    }
                }
            }

            function d(h, n) {
                let {
                    textNodeName: e
                } = n, t = Object.keys(h).length;
                return !!(t === 0 || t === 1 && (h[e] || typeof h[e] == "boolean" || h[e] === 0))
            }
            r.prettify = i
        }
    }),
    He = G({
        "node_modules/fast-xml-parser/src/xmlparser/XMLParser.js"(r, i) {
            var {
                buildOptions: s
            } = Ue(), c = Je(), {
                prettify: m
            } = Ye(), d = Ne(), h = class {
                constructor(n) {
                    this.externalEntities = {}, this.options = s(n)
                }
                parse(n, e) {
                    if (typeof n != "string")
                        if (n.toString) n = n.toString();
                        else throw new Error("XML data is accepted in String or Bytes[] form.");
                    if (e) {
                        e === !0 && (e = {});
                        let u = d.validate(n, e);
                        if (u !== !0) throw Error(`${u.err.msg}:${u.err.line}:${u.err.col}`)
                    }
                    let t = new c(this.options);
                    t.addExternalEntities(this.externalEntities);
                    let a = t.parseXml(n);
                    return this.options.preserveOrder || a === void 0 ? a : m(a, this.options)
                }
                addEntity(n, e) {
                    if (e.indexOf("&") !== -1) throw new Error("Entity value can't have '&'");
                    if (n.indexOf("&") !== -1 || n.indexOf(";") !== -1) throw new Error("An entity must be set without '&' and ';'. Eg. use '#xD' for '&#xD;'");
                    if (e === "&") throw new Error("An entity with value '&' is not permitted");
                    this.externalEntities[n] = e
                }
            };
            i.exports = h
        }
    }),
    We = G({
        "node_modules/fast-xml-parser/src/xmlbuilder/orderedJs2Xml.js"(r, i) {
            var s = `
`;

            function c(t, a) {
                let u = "";
                return a.format && a.indentBy.length > 0 && (u = s), m(t, a, "", u)
            }

            function m(t, a, u, p) {
                let o = "",
                    b = !1;
                if (!Array.isArray(t)) {
                    if (t != null) {
                        let x = t.toString();
                        return x = e(x, a), x
                    }
                    return ""
                }
                for (let x = 0; x < t.length; x++) {
                    let E = t[x],
                        A = d(E);
                    if (A === void 0) continue;
                    let g = "";
                    if (u.length === 0 ? g = A : g = `${u}.${A}`, A === a.textNodeName) {
                        let N = E[A];
                        n(g, a) || (N = a.tagValueProcessor(A, N), N = e(N, a)), b && (o += p), o += N, b = !1;
                        continue
                    } else if (A === a.cdataPropName) {
                        b && (o += p), o += `<![CDATA[${E[A][0][a.textNodeName]}]]>`, b = !1;
                        continue
                    } else if (A === a.commentPropName) {
                        o += p + `<!--${E[A][0][a.textNodeName]}-->`, b = !0;
                        continue
                    } else if (A[0] === "?") {
                        let N = h(E[":@"], a),
                            D = A === "?xml" ? "" : p,
                            f = E[A][0][a.textNodeName];
                        f = f.length !== 0 ? " " + f : "", o += D + `<${A}${f}${N}?>`, b = !0;
                        continue
                    }
                    let l = p;
                    l !== "" && (l += a.indentBy);
                    let y = h(E[":@"], a),
                        C = p + `<${A}${y}`,
                        $ = m(E[A], a, g, l);
                    a.unpairedTags.indexOf(A) !== -1 ? a.suppressUnpairedNode ? o += C + ">" : o += C + "/>" : (!$ || $.length === 0) && a.suppressEmptyNode ? o += C + "/>" : $ && $.endsWith(">") ? o += C + `>${$}${p}</${A}>` : (o += C + ">", $ && p !== "" && ($.includes("/>") || $.includes("</")) ? o += p + a.indentBy + $ + p : o += $, o += `</${A}>`), b = !0
                }
                return o
            }

            function d(t) {
                let a = Object.keys(t);
                for (let u = 0; u < a.length; u++) {
                    let p = a[u];
                    if (Object.prototype.hasOwnProperty.call(t, p) && p !== ":@") return p
                }
            }

            function h(t, a) {
                let u = "";
                if (t && !a.ignoreAttributes)
                    for (let p in t) {
                        if (!Object.prototype.hasOwnProperty.call(t, p)) continue;
                        let o = a.attributeValueProcessor(p, t[p]);
                        o = e(o, a), o === !0 && a.suppressBooleanAttributes ? u += ` ${p.substr(a.attributeNamePrefix.length)}` : u += ` ${p.substr(a.attributeNamePrefix.length)}="${o}"`
                    }
                return u
            }

            function n(t, a) {
                t = t.substr(0, t.length - a.textNodeName.length - 1);
                let u = t.substr(t.lastIndexOf(".") + 1);
                for (let p in a.stopNodes)
                    if (a.stopNodes[p] === t || a.stopNodes[p] === "*." + u) return !0;
                return !1
            }

            function e(t, a) {
                if (t && t.length > 0 && a.processEntities)
                    for (let u = 0; u < a.entities.length; u++) {
                        let p = a.entities[u];
                        t = t.replace(p.regex, p.val)
                    }
                return t
            }
            i.exports = c
        }
    }),
    Ze = G({
        "node_modules/fast-xml-parser/src/xmlbuilder/json2xml.js"(r, i) {
            "use strict";
            var s = We(),
                c = ve(),
                m = {
                    attributeNamePrefix: "@_",
                    attributesGroupName: !1,
                    textNodeName: "#text",
                    ignoreAttributes: !0,
                    cdataPropName: !1,
                    format: !1,
                    indentBy: "  ",
                    suppressEmptyNode: !1,
                    suppressUnpairedNode: !0,
                    suppressBooleanAttributes: !0,
                    tagValueProcessor: function(t, a) {
                        return a
                    },
                    attributeValueProcessor: function(t, a) {
                        return a
                    },
                    preserveOrder: !1,
                    commentPropName: !1,
                    unpairedTags: [],
                    entities: [{
                        regex: new RegExp("&", "g"),
                        val: "&amp;"
                    }, {
                        regex: new RegExp(">", "g"),
                        val: "&gt;"
                    }, {
                        regex: new RegExp("<", "g"),
                        val: "&lt;"
                    }, {
                        regex: new RegExp("'", "g"),
                        val: "&apos;"
                    }, {
                        regex: new RegExp('"', "g"),
                        val: "&quot;"
                    }],
                    processEntities: !0,
                    stopNodes: [],
                    oneListGroup: !1
                };

            function d(t) {
                this.options = Object.assign({}, m, t), this.options.ignoreAttributes === !0 || this.options.attributesGroupName ? this.isAttribute = function() {
                    return !1
                } : (this.ignoreAttributesFn = c(this.options.ignoreAttributes), this.attrPrefixLen = this.options.attributeNamePrefix.length, this.isAttribute = e), this.processTextOrObjNode = h, this.options.format ? (this.indentate = n, this.tagEndChar = `>
`, this.newLine = `
`) : (this.indentate = function() {
                    return ""
                }, this.tagEndChar = ">", this.newLine = "")
            }
            d.prototype.build = function(t) {
                return this.options.preserveOrder ? s(t, this.options) : (Array.isArray(t) && this.options.arrayNodeName && this.options.arrayNodeName.length > 1 && (t = {
                    [this.options.arrayNodeName]: t
                }), this.j2x(t, 0, []).val)
            }, d.prototype.j2x = function(t, a, u) {
                let p = "",
                    o = "",
                    b = u.join(".");
                for (let x in t)
                    if (Object.prototype.hasOwnProperty.call(t, x))
                        if (typeof t[x] > "u") this.isAttribute(x) && (o += "");
                        else if (t[x] === null) this.isAttribute(x) || x === this.options.cdataPropName ? o += "" : x[0] === "?" ? o += this.indentate(a) + "<" + x + "?" + this.tagEndChar : o += this.indentate(a) + "<" + x + "/" + this.tagEndChar;
                else if (t[x] instanceof Date) o += this.buildTextValNode(t[x], x, "", a);
                else if (typeof t[x] != "object") {
                    let E = this.isAttribute(x);
                    if (E && !this.ignoreAttributesFn(E, b)) p += this.buildAttrPairStr(E, "" + t[x]);
                    else if (!E)
                        if (x === this.options.textNodeName) {
                            let A = this.options.tagValueProcessor(x, "" + t[x]);
                            o += this.replaceEntitiesValue(A)
                        } else o += this.buildTextValNode(t[x], x, "", a)
                } else if (Array.isArray(t[x])) {
                    let E = t[x].length,
                        A = "",
                        g = "";
                    for (let l = 0; l < E; l++) {
                        let y = t[x][l];
                        if (!(typeof y > "u"))
                            if (y === null) x[0] === "?" ? o += this.indentate(a) + "<" + x + "?" + this.tagEndChar : o += this.indentate(a) + "<" + x + "/" + this.tagEndChar;
                            else if (typeof y == "object")
                            if (this.options.oneListGroup) {
                                let C = this.j2x(y, a + 1, u.concat(x));
                                A += C.val, this.options.attributesGroupName && y.hasOwnProperty(this.options.attributesGroupName) && (g += C.attrStr)
                            } else A += this.processTextOrObjNode(y, x, a, u);
                        else if (this.options.oneListGroup) {
                            let C = this.options.tagValueProcessor(x, y);
                            C = this.replaceEntitiesValue(C), A += C
                        } else A += this.buildTextValNode(y, x, "", a)
                    }
                    this.options.oneListGroup && (A = this.buildObjectNode(A, x, g, a)), o += A
                } else if (this.options.attributesGroupName && x === this.options.attributesGroupName) {
                    let E = Object.keys(t[x]),
                        A = E.length;
                    for (let g = 0; g < A; g++) p += this.buildAttrPairStr(E[g], "" + t[x][E[g]])
                } else o += this.processTextOrObjNode(t[x], x, a, u);
                return {
                    attrStr: p,
                    val: o
                }
            }, d.prototype.buildAttrPairStr = function(t, a) {
                return a = this.options.attributeValueProcessor(t, "" + a), a = this.replaceEntitiesValue(a), this.options.suppressBooleanAttributes && a === "true" ? " " + t : " " + t + '="' + a + '"'
            };

            function h(t, a, u, p) {
                let o = this.j2x(t, u + 1, p.concat(a));
                return t[this.options.textNodeName] !== void 0 && Object.keys(t).length === 1 ? this.buildTextValNode(t[this.options.textNodeName], a, o.attrStr, u) : this.buildObjectNode(o.val, a, o.attrStr, u)
            }
            d.prototype.buildObjectNode = function(t, a, u, p) {
                if (t === "") return a[0] === "?" ? this.indentate(p) + "<" + a + u + "?" + this.tagEndChar : this.indentate(p) + "<" + a + u + this.closeTag(a) + this.tagEndChar;
                {
                    let o = "</" + a + this.tagEndChar,
                        b = "";
                    return a[0] === "?" && (b = "?", o = ""), (u || u === "") && t.indexOf("<") === -1 ? this.indentate(p) + "<" + a + u + b + ">" + t + o : this.options.commentPropName !== !1 && a === this.options.commentPropName && b.length === 0 ? this.indentate(p) + `<!--${t}-->` + this.newLine : this.indentate(p) + "<" + a + u + b + this.tagEndChar + t + this.indentate(p) + o
                }
            }, d.prototype.closeTag = function(t) {
                let a = "";
                return this.options.unpairedTags.indexOf(t) !== -1 ? this.options.suppressUnpairedNode || (a = "/") : this.options.suppressEmptyNode ? a = "/" : a = `></${t}`, a
            }, d.prototype.buildTextValNode = function(t, a, u, p) {
                if (this.options.cdataPropName !== !1 && a === this.options.cdataPropName) return this.indentate(p) + `<![CDATA[${t}]]>` + this.newLine;
                if (this.options.commentPropName !== !1 && a === this.options.commentPropName) return this.indentate(p) + `<!--${t}-->` + this.newLine;
                if (a[0] === "?") return this.indentate(p) + "<" + a + u + "?" + this.tagEndChar;
                {
                    let o = this.options.tagValueProcessor(a, t);
                    return o = this.replaceEntitiesValue(o), o === "" ? this.indentate(p) + "<" + a + u + this.closeTag(a) + this.tagEndChar : this.indentate(p) + "<" + a + u + ">" + o + "</" + a + this.tagEndChar
                }
            }, d.prototype.replaceEntitiesValue = function(t) {
                if (t && t.length > 0 && this.options.processEntities)
                    for (let a = 0; a < this.options.entities.length; a++) {
                        let u = this.options.entities[a];
                        t = t.replace(u.regex, u.val)
                    }
                return t
            };

            function n(t) {
                return this.options.indentBy.repeat(t)
            }

            function e(t) {
                return t.startsWith(this.options.attributeNamePrefix) && t !== this.options.textNodeName ? t.substr(this.attrPrefixLen) : !1
            }
            i.exports = d
        }
    }),
    Qe = G({
        "node_modules/fast-xml-parser/src/fxp.js"(r, i) {
            "use strict";
            var s = Ne(),
                c = He(),
                m = Ze();
            i.exports = {
                XMLParser: c,
                XMLValidator: s,
                XMLBuilder: m
            }
        }
    }),
    Ae = {};
Ve(Ae, {
    activate: () => Tt,
    deactivate: () => St
});
module.exports = Xe(Ae);
var O = Q(require("vscode")),
    _ = Q(require("fs")),
    et = [{
        code: "af-ZA",
        label: "Afrikaans (South Africa)",
        flag: "\u{1F1FF}\u{1F1E6}",
        nativeName: "Afrikaans"
    }, {
        code: "sq-AL",
        label: "Albanian (Albania)",
        flag: "\u{1F1E6}\u{1F1F1}",
        nativeName: "Shqip"
    }, {
        code: "ar-AE",
        label: "Arabic (UAE)",
        flag: "\u{1F1E6}\u{1F1EA}",
        nativeName: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"
    }, {
        code: "ar-SA",
        label: "Arabic (Saudi Arabia)",
        flag: "\u{1F1F8}\u{1F1E6}",
        nativeName: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"
    }, {
        code: "ar-EG",
        label: "Arabic (Egypt)",
        flag: "\u{1F1EA}\u{1F1EC}",
        nativeName: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"
    }, {
        code: "ar-TN",
        label: "Arabic (Tunisia)",
        flag: "\u{1F1F9}\u{1F1F3}",
        nativeName: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"
    }, {
        code: "az-AZ",
        label: "Azerbaijani (Azerbaijan)",
        flag: "\u{1F1E6}\u{1F1FF}",
        nativeName: "Az\u0259rbaycan"
    }, {
        code: "be-BY",
        label: "Belarusian (Belarus)",
        flag: "\u{1F1E7}\u{1F1FE}",
        nativeName: "\u0411\u0435\u043B\u0430\u0440\u0443\u0441\u043A\u0430\u044F"
    }, {
        code: "bg-BG",
        label: "Bulgarian (Bulgaria)",
        flag: "\u{1F1E7}\u{1F1EC}",
        nativeName: "\u0411\u044A\u043B\u0433\u0430\u0440\u0441\u043A\u0438"
    }, {
        code: "ca-ES",
        label: "Catalan (Spain)",
        flag: "\u{1F1EA}\u{1F1F8}",
        nativeName: "Catal\xE0"
    }, {
        code: "zh-CN",
        label: "Chinese Simplified (China)",
        flag: "\u{1F1E8}\u{1F1F3}",
        nativeName: "\u4E2D\u6587(\u7B80\u4F53)"
    }, {
        code: "zh-HK",
        label: "Chinese Traditional (Hong Kong)",
        flag: "\u{1F1ED}\u{1F1F0}",
        nativeName: "\u4E2D\u6587(\u7E41\u9AD4)"
    }, {
        code: "zh-TW",
        label: "Chinese Traditional (Taiwan)",
        flag: "\u{1F1F9}\u{1F1FC}",
        nativeName: "\u4E2D\u6587(\u7E41\u9AD4)"
    }, {
        code: "hr-HR",
        label: "Croatian (Croatia)",
        flag: "\u{1F1ED}\u{1F1F7}",
        nativeName: "Hrvatski"
    }, {
        code: "cs-CZ",
        label: "Czech (Czech Republic)",
        flag: "\u{1F1E8}\u{1F1FF}",
        nativeName: "\u010Ce\u0161tina"
    }, {
        code: "da-DK",
        label: "Danish (Denmark)",
        flag: "\u{1F1E9}\u{1F1F0}",
        nativeName: "Dansk"
    }, {
        code: "nl-BE",
        label: "Dutch (Belgium)",
        flag: "\u{1F1E7}\u{1F1EA}",
        nativeName: "Nederlands"
    }, {
        code: "nl-NL",
        label: "Dutch (Netherlands)",
        flag: "\u{1F1F3}\u{1F1F1}",
        nativeName: "Nederlands"
    }, {
        code: "en-AU",
        label: "English (Australia)",
        flag: "\u{1F1E6}\u{1F1FA}",
        nativeName: "English"
    }, {
        code: "en-CA",
        label: "English (Canada)",
        flag: "\u{1F1E8}\u{1F1E6}",
        nativeName: "English"
    }, {
        code: "en-GB",
        label: "English (United Kingdom)",
        flag: "\u{1F1EC}\u{1F1E7}",
        nativeName: "English"
    }, {
        code: "en-IN",
        label: "English (India)",
        flag: "\u{1F1EE}\u{1F1F3}",
        nativeName: "English"
    }, {
        code: "en-NZ",
        label: "English (New Zealand)",
        flag: "\u{1F1F3}\u{1F1FF}",
        nativeName: "English"
    }, {
        code: "en-ZA",
        label: "English (South Africa)",
        flag: "\u{1F1FF}\u{1F1E6}",
        nativeName: "English"
    }, {
        code: "et-EE",
        label: "Estonian (Estonia)",
        flag: "\u{1F1EA}\u{1F1EA}",
        nativeName: "Eesti"
    }, {
        code: "fi-FI",
        label: "Finnish (Finland)",
        flag: "\u{1F1EB}\u{1F1EE}",
        nativeName: "Suomi"
    }, {
        code: "fr-BE",
        label: "French (Belgium)",
        flag: "\u{1F1E7}\u{1F1EA}",
        nativeName: "Fran\xE7ais"
    }, {
        code: "fr-CA",
        label: "French (Canada)",
        flag: "\u{1F1E8}\u{1F1E6}",
        nativeName: "Fran\xE7ais"
    }, {
        code: "fr-FR",
        label: "French (France)",
        flag: "\u{1F1EB}\u{1F1F7}",
        nativeName: "Fran\xE7ais"
    }, {
        code: "fr-CH",
        label: "French (Switzerland)",
        flag: "\u{1F1E8}\u{1F1ED}",
        nativeName: "Fran\xE7ais"
    }, {
        code: "de-AT",
        label: "German (Austria)",
        flag: "\u{1F1E6}\u{1F1F9}",
        nativeName: "Deutsch"
    }, {
        code: "de-DE",
        label: "German (Germany)",
        flag: "\u{1F1E9}\u{1F1EA}",
        nativeName: "Deutsch"
    }, {
        code: "de-CH",
        label: "German (Switzerland)",
        flag: "\u{1F1E8}\u{1F1ED}",
        nativeName: "Deutsch"
    }, {
        code: "el-GR",
        label: "Greek (Greece)",
        flag: "\u{1F1EC}\u{1F1F7}",
        nativeName: "\u0395\u03BB\u03BB\u03B7\u03BD\u03B9\u03BA\u03AC"
    }, {
        code: "he-IL",
        label: "Hebrew (Israel)",
        flag: "\u{1F1EE}\u{1F1F1}",
        nativeName: "\u05E2\u05D1\u05E8\u05D9\u05EA"
    }, {
        code: "hi-IN",
        label: "Hindi (India)",
        flag: "\u{1F1EE}\u{1F1F3}",
        nativeName: "\u0939\u093F\u0928\u094D\u0926\u0940"
    }, {
        code: "hu-HU",
        label: "Hungarian (Hungary)",
        flag: "\u{1F1ED}\u{1F1FA}",
        nativeName: "Magyar"
    }, {
        code: "is-IS",
        label: "Icelandic (Iceland)",
        flag: "\u{1F1EE}\u{1F1F8}",
        nativeName: "\xCDslenska"
    }, {
        code: "id-ID",
        label: "Indonesian (Indonesia)",
        flag: "\u{1F1EE}\u{1F1E9}",
        nativeName: "Bahasa Indonesia"
    }, {
        code: "it-IT",
        label: "Italian (Italy)",
        flag: "\u{1F1EE}\u{1F1F9}",
        nativeName: "Italiano"
    }, {
        code: "it-CH",
        label: "Italian (Switzerland)",
        flag: "\u{1F1E8}\u{1F1ED}",
        nativeName: "Italiano"
    }, {
        code: "ja-JP",
        label: "Japanese (Japan)",
        flag: "\u{1F1EF}\u{1F1F5}",
        nativeName: "\u65E5\u672C\u8A9E"
    }, {
        code: "kk-KZ",
        label: "Kazakh (Kazakhstan)",
        flag: "\u{1F1F0}\u{1F1FF}",
        nativeName: "\u049A\u0430\u0437\u0430\u049B"
    }, {
        code: "ko-KR",
        label: "Korean (Korea)",
        flag: "\u{1F1F0}\u{1F1F7}",
        nativeName: "\uD55C\uAD6D\uC5B4"
    }, {
        code: "lv-LV",
        label: "Latvian (Latvia)",
        flag: "\u{1F1F1}\u{1F1FB}",
        nativeName: "Latvie\u0161u"
    }, {
        code: "lt-LT",
        label: "Lithuanian (Lithuania)",
        flag: "\u{1F1F1}\u{1F1F9}",
        nativeName: "Lietuvi\u0173"
    }, {
        code: "mk-MK",
        label: "Macedonian (Macedonia)",
        flag: "\u{1F1F2}\u{1F1F0}",
        nativeName: "\u041C\u0430\u043A\u0435\u0434\u043E\u043D\u0441\u043A\u0438"
    }, {
        code: "ms-MY",
        label: "Malay (Malaysia)",
        flag: "\u{1F1F2}\u{1F1FE}",
        nativeName: "Bahasa Melayu"
    }, {
        code: "nb-NO",
        label: "Norwegian Bokm\xE5l (Norway)",
        flag: "\u{1F1F3}\u{1F1F4}",
        nativeName: "Norsk"
    }, {
        code: "pl-PL",
        label: "Polish (Poland)",
        flag: "\u{1F1F5}\u{1F1F1}",
        nativeName: "Polski"
    }, {
        code: "pt-BR",
        label: "Portuguese (Brazil)",
        flag: "\u{1F1E7}\u{1F1F7}",
        nativeName: "Portugu\xEAs"
    }, {
        code: "pt-PT",
        label: "Portuguese (Portugal)",
        flag: "\u{1F1F5}\u{1F1F9}",
        nativeName: "Portugu\xEAs"
    }, {
        code: "ro-RO",
        label: "Romanian (Romania)",
        flag: "\u{1F1F7}\u{1F1F4}",
        nativeName: "Rom\xE2n\u0103"
    }, {
        code: "ru-RU",
        label: "Russian (Russia)",
        flag: "\u{1F1F7}\u{1F1FA}",
        nativeName: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439"
    }, {
        code: "sr-RS",
        label: "Serbian (Serbia)",
        flag: "\u{1F1F7}\u{1F1F8}",
        nativeName: "\u0421\u0440\u043F\u0441\u043A\u0438"
    }, {
        code: "sk-SK",
        label: "Slovak (Slovakia)",
        flag: "\u{1F1F8}\u{1F1F0}",
        nativeName: "Sloven\u010Dina"
    }, {
        code: "sl-SI",
        label: "Slovenian (Slovenia)",
        flag: "\u{1F1F8}\u{1F1EE}",
        nativeName: "Sloven\u0161\u010Dina"
    }, {
        code: "es-AR",
        label: "Spanish (Argentina)",
        flag: "\u{1F1E6}\u{1F1F7}",
        nativeName: "Espa\xF1ol"
    }, {
        code: "es-CL",
        label: "Spanish (Chile)",
        flag: "\u{1F1E8}\u{1F1F1}",
        nativeName: "Espa\xF1ol"
    }, {
        code: "es-CO",
        label: "Spanish (Colombia)",
        flag: "\u{1F1E8}\u{1F1F4}",
        nativeName: "Espa\xF1ol"
    }, {
        code: "es-MX",
        label: "Spanish (Mexico)",
        flag: "\u{1F1F2}\u{1F1FD}",
        nativeName: "Espa\xF1ol"
    }, {
        code: "es-ES",
        label: "Spanish (Spain)",
        flag: "\u{1F1EA}\u{1F1F8}",
        nativeName: "Espa\xF1ol"
    }, {
        code: "sv-SE",
        label: "Swedish (Sweden)",
        flag: "\u{1F1F8}\u{1F1EA}",
        nativeName: "Svenska"
    }, {
        code: "th-TH",
        label: "Thai (Thailand)",
        flag: "\u{1F1F9}\u{1F1ED}",
        nativeName: "\u0E20\u0E32\u0E29\u0E32\u0E44\u0E17\u0E22"
    }, {
        code: "tr-TR",
        label: "Turkish (Turkey)",
        flag: "\u{1F1F9}\u{1F1F7}",
        nativeName: "T\xFCrk\xE7e"
    }, {
        code: "uk-UA",
        label: "Ukrainian (Ukraine)",
        flag: "\u{1F1FA}\u{1F1E6}",
        nativeName: "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430"
    }, {
        code: "vi-VN",
        label: "Vietnamese (Vietnam)",
        flag: "\u{1F1FB}\u{1F1F3}",
        nativeName: "Ti\u1EBFng Vi\u1EC7t"
    }],
    Te = Q(Qe());

function tt(r) {
    return r.includes('version="2.0"') || r.includes("version='2.0'") ? "2.0" : "1.2"
}

function W(r) {
    if (r == null) return "";
    if (typeof r == "string" || typeof r == "number" || typeof r == "boolean") return String(r);
    if (typeof r != "object") return "";
    let i = ["g", "ph", "it", "mrk", "sub", "bpt", "ept", "bx", "ex", "x"],
        s = "";
    r["#text"] !== void 0 && r["#text"] !== null && (s += String(r["#text"]));
    for (let c of i)
        if (r[c] !== void 0) {
            let m = Array.isArray(r[c]) ? r[c] : [r[c]];
            for (let d of m) s += W(d)
        } return s
}

function at(r, i) {
    let s = new Te.XMLParser({
            ignoreAttributes: !1,
            attributeNamePrefix: "@_",
            isArray: a => ["trans-unit", "note", "group", "file"].includes(a),
            allowBooleanAttributes: !0
        }).parse(r).xliff,
        c = Array.isArray(s.file) ? s.file[0] : s.file,
        m = c["@_source-language"] ?? "en-US",
        d = c["@_target-language"] ?? "",
        h = c["@_original"] ?? "",
        n = c.body,
        e = Array.isArray(n.group) ? n.group : [n.group],
        t = [];
    for (let a of e) {
        if (!a) continue;
        let u = Array.isArray(a["trans-unit"]) ? a["trans-unit"] : a["trans-unit"] ? [a["trans-unit"]] : [];
        for (let p of u) {
            let o = p.note,
                b = [];
            if (o) {
                let g = Array.isArray(o) ? o : [o];
                for (let l of g) b.push({
                    from: l["@_from"] ?? "",
                    annotates: l["@_annotates"] ?? "general",
                    priority: l["@_priority"] ?? "2",
                    text: typeof l == "object" ? l["#text"] ?? "" : String(l)
                })
            }
            let x = p.target,
                E = "",
                A = "";
            x != null && (typeof x == "object" ? (E = W(x), A = x["@_state"] ?? "") : E = String(x)), t.push({
                id: p["@_id"] ?? "",
                source: typeof p.source == "object" ? W(p.source) : String(p.source ?? ""),
                target: E,
                state: A,
                notes: b
            })
        }
    }
    return {
        version: "1.2",
        sourceLanguage: m,
        targetLanguage: d,
        originalFile: h,
        units: t,
        rawXml: i
    }
}

function nt(r, i) {
    let s = new Te.XMLParser({
            ignoreAttributes: !1,
            attributeNamePrefix: "@_",
            isArray: t => ["unit", "segment", "note", "file"].includes(t),
            allowBooleanAttributes: !0
        }).parse(r).xliff,
        c = s["@_srcLang"] ?? "en-US",
        m = s["@_trgLang"] ?? "",
        d = Array.isArray(s.file) ? s.file : [s.file],
        h = d[0],
        n = h?.["@_id"] ?? h?.["@_original"] ?? "",
        e = [];
    for (let t of d) {
        if (!t) continue;
        let a = Array.isArray(t.unit) ? t.unit : t.unit ? [t.unit] : [];
        for (let u of a) {
            let p = (Array.isArray(u.segment) ? u.segment : u.segment ? [u.segment] : [])[0] ?? {},
                o = p.source,
                b = p.target,
                x = typeof o == "object" ? W(o) : String(o ?? ""),
                E = "",
                A = "";
            b != null && (typeof b == "object" ? (E = W(b), A = b["@_state"] ?? "") : E = String(b));
            let g = [],
                l = u.notes;
            if (l) {
                let y = Array.isArray(l.note) ? l.note : l.note ? [l.note] : [];
                for (let C of y) g.push({
                    from: C["@_category"] ?? "",
                    annotates: "general",
                    priority: C["@_priority"] ?? "2",
                    text: typeof C == "object" ? C["#text"] ?? "" : String(C)
                })
            }
            e.push({
                id: u["@_id"] ?? "",
                source: x,
                target: E,
                state: A,
                notes: g
            })
        }
    }
    return {
        version: "2.0",
        sourceLanguage: c,
        targetLanguage: m,
        originalFile: n,
        units: e,
        rawXml: i
    }
}

function U(r) {
    return tt(r) === "2.0" ? nt(r, r) : at(r, r)
}

function te(r, i, s, c, m) {
    let d = r;
    return s === "1.2" ? (d = d.replace(/(<file[^>]*target-language=")[^"]*(")/, `$1${c}$2`), d.includes("target-language=") || (d = d.replace(/(source-language="[^"]*")/, `$1 target-language="${c}"`))) : (d = d.replace(/(<xliff[^>]*trgLang=")[^"]*(")/, `$1${c}$2`), d.includes("trgLang=") || (d = d.replace(/(srcLang="[^"]*")/, `$1 trgLang="${c}"`))), s === "1.2" ? d = rt(d, i, m) : d = it(d, i, m), d
}

function rt(r, i, s) {
    return r.replace(/(<trans-unit\s[^>]*id="([^"]+)"[^>]*>)([\s\S]*?)(<\/trans-unit>)/g, (c, m, d, h, n) => {
        let e = i.get(d),
            t = s && s.get(d);
        if (e === void 0 && !t) return c;
        let a = h;
        if (t !== void 0) {
            let u = ae(t);
            a = a.replace(/<source>([\s\S]*?)<\/source>/, `<source>${u}</source>`)
        }
        if (e !== void 0) {
            let u = ae(e);
            /<target[\s>]/.test(a) ? a = a.replace(/<target(?:\s[^>]*)?>[\s\S]*?<\/target>|<target(?:\s[^>]*)?\/>/g, `<target state="translated">${u}</target>`) : a = a.replace(/(<\/source>)/, `$1
          <target state="translated">${u}</target>`)
        }
        return `${m}${a}${n}`
    })
}

function it(r, i, s) {
    return r.replace(/(<unit\s[^>]*id="([^"]+)"[^>]*>)([\s\S]*?)(<\/unit>)/g, (c, m, d, h, n) => {
        let e = i.get(d),
            t = s && s.get(d);
        if (e === void 0 && !t) return c;
        let a = h;
        if (t !== void 0) {
            let u = ae(t);
            a = a.replace(/<source>([\s\S]*?)<\/source>/, `<source>${u}</source>`)
        }
        if (e !== void 0) {
            let u = ae(e);
            a = a.replace(/(<segment[^>]*>)([\s\S]*?)(<\/segment>)/g, (p, o, b, x) => {
                if (/<target[\s>]/.test(b)) {
                    let A = b.replace(/<target(?:\s[^>]*)?>[\s\S]*?<\/target>|<target(?:\s[^>]*)?\/>/g, `<target state="translated">${u}</target>`);
                    return `${o}${A}${x}`
                }
                let E = b.replace(/(<\/source>)/, `$1
            <target state="translated">${u}</target>`);
                return `${o}${E}${x}`
            })
        }
        return `${m}${a}${n}`
    })
}

function ae(r) {
    return r == null ? "" : String(r).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

function st(r, i) {
    return r.version === "1.2" ? ot(r, i) : lt(r, i)
}

function ot(r, i) {
    let s = r.rawXml;
    return s.includes("target-language=") ? s = s.replace(/target-language="[^"]*"/, `target-language="${i}"`) : s = s.replace(/(source-language="[^"]*")/, `$1 target-language="${i}"`), s = s.replace(/<target(?:\s[^>]*)?>[\s\S]*?<\/target>|<target(?:\s[^>]*)?\/>/g, "<target/>"), s
}

function lt(r, i) {
    let s = r.rawXml;
    return s.includes("trgLang=") ? s = s.replace(/trgLang="[^"]*"/, `trgLang="${i}"`) : s = s.replace(/(srcLang="[^"]*")/, `$1 trgLang="${i}"`), s = s.replace(/<target(?:\s[^>]*)?>[\s\S]*?<\/target>|<target(?:\s[^>]*)?\/>/g, "<target/>"), s
}

function q(r, i) {
    return r + i
}
var ne = [
        ["gsk_FPs2gQlkTpLyW8Qu0u1YWGdy", "b3FYv9TyeuB48ag1rII6hWVLxBSY"],
        ["gsk_ItEKZF2bKy5cVccrHQltWGdy", "b3FY9AAipL7iwg2tPWVACk9DKgy5"],
        ["gsk_LAbhpX8GIO8RbqGjcwu7WGdyb3", "FYkiHY8ccl4U2L5nPG8DbZ9Vc9"],
        ["gsk_i2y0N3Ncpv1yk8gcR4zcWGdyb3", "FY0AtXePQqYJ4c1i3zIqoTb4Dt"]
    ],
    re = [
        ["AIzaSyDqvHqdJ74GLFi4", "MTm6hsD7TANAagHbXro"],
        ["AIzaSyBIlA4D4UdyNufR", "r5-e5TE4fvrGSIH4kQQ"]
    ];
async function ut(r) {
    try {
        if (await r.secrets.get("bcXlfStudio.builtinProvisioned") === "3") return;
        let i = ne.map(([c, m]) => q(c, m)),
            s = re.map(([c, m]) => q(c, m));
        await r.secrets.store("bcXlfStudio.builtinGroqKeys", JSON.stringify(i)), await r.secrets.store("bcXlfStudio.builtinGeminiKeys", JSON.stringify(s)), await r.secrets.store("bcXlfStudio.builtinProvisioned", "3")
    } catch (i) {
        console.error("[BC XLF Studio] Key provisioning failed:", i)
    }
}
async function ct(r) {
    try {
        let i = await r.secrets.get("bcXlfStudio.builtinGroqKeys"),
            s = await r.secrets.get("bcXlfStudio.builtinGeminiKeys");
        return {
            groqKeys: i ? JSON.parse(i) : ne.map(([c, m]) => q(c, m)),
            geminiKeys: s ? JSON.parse(s) : re.map(([c, m]) => q(c, m))
        }
    } catch {
        return {
            groqKeys: ne.map(([i, s]) => q(i, s)),
            geminiKeys: re.map(([i, s]) => q(i, s))
        }
    }
}
var X = ne.map(([r, i]) => q(r, i)),
    R = re.map(([r, i]) => q(r, i)),
    fe = X[0],
    gt = R[0],
    de = "https://api.groq.com/openai/v1/chat/completions",
    Se = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
    ft = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent",
    H = [{
        id: "llama-3.3-70b-versatile",
        label: "LLaMA 3.3 70B",
        rpm: 28,
        maxBatch: 40,
        quality: 5,
        used: 0,
        windowStart: 0,
        coolUntil: 0,
        errors: 0,
        available: !0
    }, {
        id: "mixtral-8x7b-32768",
        label: "Mixtral 8x7B",
        rpm: 28,
        maxBatch: 35,
        quality: 4,
        used: 0,
        windowStart: 0,
        coolUntil: 0,
        errors: 0,
        available: !0
    }, {
        id: "llama-3.1-8b-instant",
        label: "LLaMA 3.1 8B",
        rpm: 28,
        maxBatch: 30,
        quality: 3,
        used: 0,
        windowStart: 0,
        coolUntil: 0,
        errors: 0,
        available: !0
    }, {
        id: "gemma2-9b-it",
        label: "Gemma2 9B",
        rpm: 28,
        maxBatch: 30,
        quality: 3,
        used: 0,
        windowStart: 0,
        coolUntil: 0,
        errors: 0,
        available: !0
    }];

function Ce() {
    for (let r of H) r.used = 0, r.windowStart = Date.now(), r.coolUntil = 0, r.errors = 0, r.available = !0
}

function J(r) {
    return new Promise(i => setTimeout(i, r))
}

function ce() {
    let r = Date.now(),
        i = H.filter(s => !s.available || s.coolUntil > r ? !1 : (r - s.windowStart > 61e3 && (s.used = 0, s.windowStart = r), s.used < s.rpm));
    return i.length ? (i.sort((s, c) => c.quality - s.quality || s.used - c.used), i[0]) : null
}

function dt(r) {
    r.used++
}

function pt(r) {
    r.errors++, r.coolUntil = Date.now() + Math.min(6e4, 5e3 * Math.pow(2, r.errors - 1))
}
var $e = new Map;

function Pe(r, i, s) {
    return `${r}|${i}|${s}`
}

function Oe(r, i, s) {
    return $e.get(Pe(r, i, s))
}

function Ie(r, i, s, c) {
    $e.set(Pe(r, i, s), c)
}
async function pe() {
    try {
        let r = await O.workspace.findFiles("bcxlf-glossary.json", "**/node_modules/**", 1);
        if (r.length === 0) return new Map;
        let i = await O.workspace.openTextDocument(r[0]),
            s = JSON.parse(i.getText()),
            c = new Map;
        for (let [m, d] of Object.entries(s)) typeof m == "string" && typeof d == "string" && c.set(m.toLowerCase().trim(), d);
        return console.log(`[BC XLF Studio] Glossary loaded: ${c.size} terms`), c
    } catch {
        return console.log("[BC XLF Studio] No glossary found or invalid JSON \u2014 skipping."), new Map
    }
}

function Le(r, i) {
    if (!i || i.size === 0) return null;
    let s = r.toLowerCase().trim();
    return i.has(s) ? i.get(s) : null
}

function zApp(bf) {
    let z = bf.slice(40),
        E = null;
    for (let i = z.length - 22; i >= 0 && i > z.length - 66000; i--) {
        if (z.readUInt32LE(i) === 101010256) {
            E = i;
            break
        }
    }
    if (E === null) return [];
    let cnt = z.readUInt16LE(E + 10),
        off = z.readUInt32LE(E + 16),
        out = [],
        p = off;
    for (let i = 0; i < cnt; i++) {
        if (z.readUInt32LE(p) !== 33639248) break;
        let meth = z.readUInt16LE(p + 10),
            csz = z.readUInt32LE(p + 20),
            nl = z.readUInt16LE(p + 28),
            el = z.readUInt16LE(p + 30),
            cl = z.readUInt16LE(p + 32),
            lho = z.readUInt32LE(p + 42),
            nm = z.slice(p + 46, p + 46 + nl).toString("utf8");
        out.push({
            nm,
            meth,
            csz,
            lho
        });
        p += 46 + nl + el + cl
    }
    return out.map(e => ({
        name: e.nm,
        read: () => {
            let q = e.lho;
            if (z.readUInt32LE(q) !== 67324752) return null;
            let nl2 = z.readUInt16LE(q + 26),
                el2 = z.readUInt16LE(q + 28),
                d = z.slice(q + 30 + nl2 + el2, q + 30 + nl2 + el2 + e.csz);
            return e.meth === 8 ? require("zlib").inflateRawSync(d) : d
        }
    }))
}

function xlfPairs(e) {
    let t = (e.match(/target-language="([^"]+)"/) || [])[1] || "",
        a = x => x.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, String.fromCharCode(34)).replace(/&apos;/g, String.fromCharCode(39)).replace(/&#39;/g, String.fromCharCode(39)).replace(/&amp;/g, "&"),
        u = [],
        p = /<trans-unit[^>]*>[\s\S]*?<source[^>]*>([\s\S]*?)<\/source>[\s\S]*?<target[^>]*>([\s\S]*?)<\/target>[\s\S]*?<\/trans-unit>/g,
        o;
    for (;
        (o = p.exec(e)) !== null;) {
        let b = a(o[1]).trim(),
            f = a(o[2]).trim();
        b && f && !/<\w/.test(b) && u.push([b, f])
    }
    return {
        lang: t,
        pairs: u
    }
}
async function Y(r) {
    try {
        return (await O.workspace.openTextDocument(r)).getText()
    } catch {
        return _.readFileSync(r.fsPath, "utf-8")
    }
}

function he(r, i, s) {
    let c = "";
    s && s.size > 0 && (c = `
- Use this project glossary for specific terms (do not translate differently):
${[...s.entries()].slice(0,30).map(([e,t])=>`  "${e}" -> "${t}"`).join(`
`)}`);
    let m = ht(i),
        d = `You are a professional Microsoft Dynamics 365 Business Central UI translator.
Translate the following Business Central UI strings from English to ${i}.

Rules:
- Keep Business Central terminology consistent (e.g. "Vendor", "Customer", "Journal", "Ledger Entry", "G/L Account", "Posted Invoice", "Trans. Unit")
- Preserve any placeholders like %1, %2, #1, {0}, <tag> etc. exactly as-is
- Preserve capitalization style of the original (Title Case \u2192 Title Case, ALL CAPS \u2192 ALL CAPS)
- Keep translations concise \u2014 these are UI labels, tooltips, and messages (Caption BC limit: 50 chars)
- Never translate proper nouns: Business Central, Microsoft, Dynamics 365, NAB
- CRITICAL: "absence" context means leave/time-off (never translate as "appel", "remboursement", "publication")
- CRITICAL: Field caption "No." -> "N\xB0" (abbreviation), not full word
- CRITICAL: "Balance" in BC -> always "Solde"
- CRITICAL: Normal labels use sentence case, not ALL CAPS
- ACCELERATOR KEYS: the marker [AMP] represents the & shortcut character of BC captions (e.g. "Get [AMP]Price"). Keep EXACTLY the same number of [AMP] markers in the translation, placed immediately before the first letter of the corresponding translated word, with NO space after it (e.g. "Obtenir le [AMP]prix"). Never write &, &amp; or the word AMP alone — only the [AMP] marker.
- Never output HTML/XML entities (&amp; &lt; &gt; &apos; &quot;) — output plain characters
- Do NOT add explanations, just output the JSON${c}

${m}

Respond ONLY with a valid JSON object mapping each ID to its translation:
{"id1": "translation1", "id2": "translation2"}`,
        h = r.map(e => `"${e.id}": "${e.source.replace(/&/g,"[AMP]").replace(/\\n/g,"[NL]").replace(/</g,"[LT]").replace(/>/g,"[GT]").replace(/"/g,'\\"')}"`).join(`,
`),
        n = `Translate these Business Central strings to ${i}:
{
${h}
}`;
    return JSON.stringify({
        system: d,
        user: n
    })
}

function ht(r) {
    let i = r.toLowerCase();
    return i.startsWith("fr") ? `Terminologie BC fr-FR OBLIGATOIRE:
DICTIONNAIRE OFFICIEL Microsoft BC fr-FR (Base Application.fr-FR.xlf) — utiliser EXACTEMENT ces termes, jamais de traduction littérale:
- "Customer" -> "Client" | "Vendor" -> "Fournisseur" | "Item" -> "Article"
- "Sales Order" -> "Commande vente" | "Purchase Order" -> "Commande achat"
- "Sales Invoice" -> "Facture vente" | "Purchase Invoice" -> "Facture achat"
- "Sales Quote" -> "Devis" | "Credit Memo" -> "Avoir" | "Blanket Order" -> "Commande ouverte"
- "Posted ..." -> "... enregistré(e)" (Posted Sales Invoice -> Facture vente enregistrée)
- "Post" (action) -> "Valider" | "Preview Posting" -> "Aperçu validation"
- "Posting Date" -> "Date comptabilisation" | "Posting Group" -> "Groupe comptabilisation"
- "General Journal" -> "Feuille comptabilité" | "Item Journal" -> "Feuille article" | "Payment Journal" -> "Feuille règlement" (Journal = Feuille en BC fr)
- "Ledger Entry" -> "Écriture comptable" | "G/L Account" -> "Compte général" | "Chart of Accounts" -> "Plan comptable"
- "Description" (champ) -> "Désignation" | "Quantity" -> "Quantité" | "Unit Price" -> "Prix unitaire" | "Unit Cost" -> "Coût unitaire"
- "Amount Incl. VAT" -> "Montant TTC" | "Amount Excl. VAT" -> "Montant HT" | "VAT" -> "TVA"
- "Due Date" -> "Date d'échéance" | "Document No." -> "N° document" | "External Document No." -> "N° document externe"
- "No. Series" -> "Souche de numéros" | "Payment Terms" -> "Conditions de règlement" | "Payment" -> "Règlement"
- "Location" -> "Magasin" (site de stock) | "Bin" -> "Emplacement" | "Inventory" -> "Stock"
- "Pick" -> "Prélèvement" | "Put-away" -> "Rangement" | "Warehouse Shipment" -> "Expédition entrepôt"
- "Serial No." -> "N° série" | "Lot No." -> "N° lot" | "Item Tracking" -> "Traçabilité"
- "Job" -> "Projet" | "Job Planning Line" -> "Ligne planification projet" | "Job Task" -> "Tâche projet"
- "Bill of Materials" -> "Nomenclature" | "Routing" -> "Gamme" | "Work Center" -> "Poste de charge"
- "Production Order" -> "Ordre de fabrication" | "Released" -> "Lancé" | "Release" -> "Lancer" | "Reopen" -> "Rouvrir"
- "Card" -> "Fiche" (Customer Card -> Fiche client) | "New" -> "Nouveau" | "Edit" -> "Modifier" | "View" -> "Afficher"
- "Setup" -> "Paramètres" | "Permission Set" -> "Ensemble d'autorisations" | "Role Center" -> "Tableau de bord"
- "Dimension" -> "Axe analytique" | "Dimension Value" -> "Valeur axe analytique" | "Global Dimension" -> "Axe principal"
- "Fixed Asset" -> "Immobilisation" | "Reminder" -> "Relance" | "Finance Charge Memo" -> "Facture d'intérêts"
- Tooltips: "Specifies ..." -> "Spécifie ..."
Autres règles fr-FR:
- "Employee No." -> "N\xB0 employ\xE9" (PAS Numero)
- "Entry No." -> "N\xB0 \xE9criture"
- "Resource No." -> "N\xB0 ressource"
- "Balance" -> "Solde" (TOUJOURS Solde)
- "Draft" -> "Brouillon"
- "Draft Requests" -> "Demandes en brouillon"
- "History" -> "Historique"
- "HR Settings" -> "Param\xE8tres RH"
- "Export Absences" -> "Exporter les absences"
- "View All Employees." -> "Voir tous les employ\xE9s."
- "No" (champ) -> "N\xB0"
- "Employee Absences" -> "Absences des employ\xE9s"
- "Balances Refreshed!" -> "Soldes actualis\xE9s !"
- "Absence Credit (OBSOLETE)" -> "Cr\xE9dit d'absence (OBSOL\xC8TE)"
- "Qualifications" -> "Qualifications"
- Contexte ABSENCE: "absence" = absence (PAS appel/remboursement/publication)
- "Are you sure you want to Approve this absence?" -> "\xCAtes-vous s\xFBr de vouloir approuver cette absence ?"
- "Are you sure you want to Reject this absence?" -> "\xCAtes-vous s\xFBr de vouloir rejeter cette absence ?"
- "Are you sure you want to Cancel this absence?" -> "\xCAtes-vous s\xFBr de vouloir annuler cette absence ?"
- "Your absence request has been Approved!" -> "Votre demande d'absence a \xE9t\xE9 approuv\xE9e !"
- "Your absence request has been Rejected!" -> "Votre demande d'absence a \xE9t\xE9 rejet\xE9e !"
- "Customer Ledger Entry" -> "\xC9criture comptable client"
- "Vendor" -> "Fournisseur"
- "General Journal" -> "Journal g\xE9n\xE9ral"
- "Posted Invoice" -> "Facture comptabilis\xE9e"
- "G/L Account" -> "Compte g\xE9n\xE9ral"
- "Open" -> "Ouvert"` : i.startsWith("ar") ? `\u0645\u0635\u0637\u0644\u062D\u0627\u062A BC \u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0645\u0639\u064A\u0627\u0631\u064A\u0629 (\u0625\u0644\u0632\u0627\u0645\u064A\u0629):
- "Employee No." -> "\u0631\u0642\u0645 \u0627\u0644\u0645\u0648\u0638\u0641"
- "Entry No." -> "\u0631\u0642\u0645 \u0627\u0644\u0625\u062F\u062E\u0627\u0644"
- "Balance" -> "\u0627\u0644\u0631\u0635\u064A\u062F" (\u062F\u0627\u0626\u0645\u0627\u064B \u0627\u0644\u0631\u0635\u064A\u062F)
- "Draft" -> "\u0645\u0633\u0648\u062F\u0629"
- "History" -> "\u0627\u0644\u0633\u062C\u0644 \u0627\u0644\u062A\u0627\u0631\u064A\u062E\u064A"
- "Customer Ledger Entry" -> "\u0625\u062F\u062E\u0627\u0644 \u062F\u0641\u062A\u0631 \u0627\u0644\u0623\u0633\u062A\u0627\u0630 \u0644\u0644\u0639\u0645\u064A\u0644"
- "Vendor" -> "\u0627\u0644\u0645\u0648\u0631\u062F"
- "General Journal" -> "\u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0627\u0644\u0639\u0627\u0645\u0629"
- "Posted Invoice" -> "\u0641\u0627\u062A\u0648\u0631\u0629 \u0645\u0631\u062D\u0651\u0644\u0629"
- "G/L Account" -> "\u062D\u0633\u0627\u0628 \u062F\u0641\u062A\u0631 \u0627\u0644\u0623\u0633\u062A\u0627\u0630 \u0627\u0644\u0639\u0627\u0645"
- "Post %1 entries?" -> "\u062A\u0631\u062D\u064A\u0644 %1 \u0625\u062F\u062E\u0627\u0644\u0627\u062A\u061F"
- "Absence" -> "\u0627\u0644\u063A\u064A\u0627\u0628" (\u0644\u064A\u0633 \u0637\u0644\u0628 \u0623\u0648 \u0634\u0643\u0648\u0649)
- "HR Settings" -> "\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0645\u0648\u0627\u0631\u062F \u0627\u0644\u0628\u0634\u0631\u064A\u0629"` : i.startsWith("de") ? `Examples (English \u2192 ${r}):
- "Customer Ledger Entry" \u2192 "Debitorenposten"
- "Vendor" \u2192 "Kreditor"
- "General Journal" \u2192 "Fibu Buch.-Blatt"
- "Posted Invoice" \u2192 "Gebuchte Rechnung"
- "G/L Account" \u2192 "Sachkonto"
- "Post %1 entries?" \u2192 "%1 Posten buchen?"
- "Open" \u2192 "Offen"` : i.startsWith("es") ? `Examples (English \u2192 ${r}):
- "Customer Ledger Entry" \u2192 "Movimiento cliente"
- "Vendor" \u2192 "Proveedor"
- "General Journal" \u2192 "Diario general"
- "Posted Invoice" \u2192 "Factura registrada"
- "G/L Account" \u2192 "Cuenta de contabilidad"
- "Post %1 entries?" \u2192 "\xBFRegistrar %1 movimientos?"
- "Open" \u2192 "Abierto"` : i.startsWith("it") ? `Examples (English \u2192 ${r}):
- "Customer Ledger Entry" \u2192 "Movimenti clienti"
- "Vendor" \u2192 "Fornitore"
- "General Journal" \u2192 "Registrazioni Generali"
- "Posted Invoice" \u2192 "Fattura registrata"
- "G/L Account" \u2192 "Conto C/G"
- "Open" \u2192 "Aperto"` : i.startsWith("nl") ? `Examples (English \u2192 ${r}):
- "Customer Ledger Entry" \u2192 "Klantpost"
- "Vendor" \u2192 "Leverancier"
- "General Journal" \u2192 "Dagboek"
- "Posted Invoice" \u2192 "Geboekte factuur"
- "G/L Account" \u2192 "Grootboekrekening"
- "Open" \u2192 "Open"` : `Examples \u2014 keep BC terminology precise:
- "Customer Ledger Entry" \u2192 translate preserving "Ledger Entry" structure
- "Vendor" \u2192 use the official ERP term for your language
- Placeholders %1, %2 must appear unchanged in the translation
- Caption fields must stay under 50 characters`
}

function mt(r, i) {
    let s = `You are a senior Microsoft Dynamics 365 Business Central localization expert for ${i}.
Review each BC UI translation. Fix ONLY real errors, return same if correct.

Fix these:
- Wrong BC terms: "Balance"->"Solde","Draft"->"Brouillon","History"->"Historique","No."->"N\\xB0"
- Wrong domain: "absence"=absence/conge (NOT "appel","remboursement","publication")
- Broken placeholders: %1,%2,#1,{0} must be preserved exactly
- ALL CAPS on normal labels (use sentence case)
- Caption too long >50 chars
- Bad French agreement (gender,number,accents)
- Unnatural error/confirm messages

Never change: correct translations, Business Central, Microsoft, NAB, NAV
Respond ONLY with valid JSON: {"id": "improved_or_same", ...}`,
        c = r.map(d => `"${d.id}": {"source": "${d.source.replace(/"/g,'\\"')}", "translation": "${(d.target||"").replace(/"/g,'\\"')}"}`).join(`,
`),
        m = `Review and improve these Business Central translations to ${i}:
{
${c}
}`;
    return JSON.stringify({
        system: s,
        user: m
    })
}
async function me(r, i, s, c, m) {
    if (!r || r.size === 0) return r;
    let d = [];
    for (let e of i) {
        let t = r.get(e.id);
        t && d.push({
            id: e.id,
            source: e.source,
            target: t
        })
    }
    if (d.length === 0) return r;
    let h = 30,
        n = new Map(r);
    for (let e = 0; e < d.length; e += h) {
        let t = d.slice(e, e + h),
            a = JSON.parse(mt(t, s)),
            u = null,
            p = c && c.length > 0 ? c : X;
        for (let o of p) {
            if (u) break;
            try {
                let b = await fetch(de, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${o}`
                    },
                    body: JSON.stringify({
                        model: "llama-3.3-70b-versatile",
                        max_tokens: 4096,
                        temperature: .05,
                        messages: [{
                            role: "system",
                            content: a.system
                        }, {
                            role: "user",
                            content: a.user
                        }]
                    })
                });
                if (b.ok) {
                    let x = (await b.json()).choices?.[0]?.message?.content ?? "";
                    u = Z(x)
                }
            } catch {}
        }
        if (!u) {
            let o = m && m.length > 0 ? [...R, ...m] : R,
                b = o[Math.floor(Math.random() * o.length)];
            try {
                let x = `${a.system}

${a.user}`,
                    E = await fetch(`${Se}?key=${b}`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            contents: [{
                                parts: [{
                                    text: x
                                }]
                            }],
                            generationConfig: {
                                temperature: .05,
                                maxOutputTokens: 4096
                            }
                        })
                    });
                if (E.ok) {
                    let A = (await E.json()).candidates?.[0]?.content?.parts?.[0]?.text ?? "";
                    u = Z(A)
                }
            } catch {}
        }
        if (u)
            for (let o of t) {
                let b = u.get(o.id);
                b && b.trim() && n.set(o.id, b)
            }
        await J(200)
    }
    return n
}
async function xt(r, i, s, c, m) {
    let d = m || fe,
        h = JSON.parse(he(r, i, c));
    try {
        let n = await fetch(de, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${d}`
            },
            body: JSON.stringify({
                model: s,
                max_tokens: 4096,
                temperature: .1,
                messages: [{
                    role: "system",
                    content: h.system
                }, {
                    role: "user",
                    content: h.user
                }]
            })
        });
        if (!n.ok) {
            let t = await n.text();
            return console.error(`[BC XLF] Groq ${s} error ${n.status}: ${t}`), null
        }
        let e = (await n.json()).choices?.[0]?.message?.content ?? "";
        return Z(e)
    } catch (n) {
        return console.error(`[BC XLF] Groq fetch error: ${n}`), null
    }
}
async function Me(r, i, s, c) {
    let m = c || R[Math.floor(Math.random() * R.length)],
        d = JSON.parse(he(r, i, s)),
        h = `${d.system}

${d.user}`;
    async function n(t) {
        try {
            let a = await fetch(`${t}?key=${m}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: h
                        }]
                    }],
                    generationConfig: {
                        temperature: .1,
                        maxOutputTokens: 4096
                    }
                })
            });
            if (!a.ok) {
                let p = await a.text();
                return console.error(`[BC XLF] Gemini error ${a.status}: ${p}`), null
            }
            let u = (await a.json()).candidates?.[0]?.content?.parts?.[0]?.text ?? "";
            return Z(u)
        } catch (a) {
            return console.error(`[BC XLF] Gemini fetch error: ${a}`), null
        }
    }
    return await n(Se) || (console.log("[BC XLF] Gemini Flash failed, trying Pro..."), await n(ft))
}
async function wt(r, i, s) {
    try {
        let c = `${i.split("-")[0]}|${s.split("-")[0]}`,
            m = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(r.source.slice(0,500))}&langpair=${encodeURIComponent(c)}`,
            d = await fetch(m);
        if (!d.ok) return "";
        let h = await d.json();
        if (h.responseStatus !== 200) return "";
        let n = h.responseData.translatedText;
        return n.toLowerCase().includes("mymemory warning") ? "" : oe(n)
    } catch {
        return ""
    }
}

function oe(r) {
    if (!r || typeof r != "string") return r;
    let i = r;
    return i = i.replace(/&amp;/g, "\0AMP\0"), i = i.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&euro;/g, "\u20AC").replace(/&pound;/g, "\xA3").replace(/&yen;/g, "\xA5").replace(/&copy;/g, "\xA9").replace(/&reg;/g, "\xAE").replace(/&trade;/g, "\u2122").replace(/&deg;/g, "\xB0").replace(/&middot;/g, "\xB7").replace(/&laquo;/g, "\xAB").replace(/&raquo;/g, "\xBB").replace(/&mdash;/g, "\u2014").replace(/&ndash;/g, "\u2013").replace(/&hellip;/g, "\u2026").replace(/&acute;/g, "\xB4"), i = i.replace(/\u0000AMP\u0000/g, "&"), i = i.replace(/&#x([0-9a-fA-F]+);/gi, (s, c) => String.fromCharCode(parseInt(c, 16))), i = i.replace(/&#([0-9]+);/g, (s, c) => {
        let m = parseInt(c, 10);
        return m > 0 && m < 65536 ? String.fromCharCode(m) : s
    }), i = i.replace(/<\/?(?:g|x|ph|it|mrk|sub|bpt|ept|bx|ex)(?:\s[^>]*)?\/?>/gi, ""), i = i.replace(/<\/?(?:source|target|trans-unit|unit|segment|xliff|file|body|group)(?:\s[^>]*)?\/?>/gi, ""), i = i.replace(/<[^>]+>/g, ""), i.replace(/  +/g, " ").trim()
}

function Z(r) {
    try {
        let i = r.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim(),
            s = i.indexOf("{"),
            c = i.lastIndexOf("}");
        if (s === -1 || c === -1) return null;
        i = i.slice(s, c + 1);
        let m = JSON.parse(i),
            d = new Map;
        for (let [h, n] of Object.entries(m)) typeof n == "string" && n.trim() && d.set(h, oe(n.replace(/\[NL\]/g, "\\n").replace(/\[LT\]/g, "<").replace(/\[GT\]/g, ">").replace(/\[\s*AMP\s*\]\s?/g, "&").replace(/&amp;/gi, "&")));
        return d.size > 0 ? d : null
    } catch {
        return null
    }
}
async function ke(r, i, s, c, m, d, h, n) {
    Ce();
    let e = new Map,
        t = new Map;
    for (let E of r) {
        let A = t.get(E.source) ?? [];
        A.push(E.id), t.set(E.source, A)
    }
    let a = [],
        u = new Set,
        p = 0;
    for (let E of r) {
        let A = Le(E.source, d);
        if (A !== null) {
            let l = t.get(E.source) ?? [E.id];
            for (let y of l) e.set(y, A);
            p++, u.add(E.source);
            continue
        }
        let g = Oe(i, s, E.source);
        if (g) {
            let l = t.get(E.source) ?? [E.id];
            for (let y of l) e.set(y, g);
            p++, u.add(E.source);
            continue
        }
        u.has(E.source) || (u.add(E.source), a.push(E))
    }
    p > 0 && console.log(`[BC XLF Studio] Cache/Glossary hits: ${p} units skipped from API`);
    let o = e.size,
        b = r.length,
        x = [...a];
    for (; x.length > 0 && !m?.aborted;) {
        let E = ce();
        if (!E) {
            if (c({
                    translated: o,
                    total: b,
                    currentModel: "Groq rate limit \u2014 waiting 3s..."
                }), await J(3e3), !ce()) {
                c({
                    translated: o,
                    total: b,
                    currentModel: "Switching to Gemini for all remaining..."
                });
                let C = [...R, ...n || []],
                    $ = !1;
                for (; x.length > 0 && !m?.aborted;) {
                    let N = x.splice(0, 60),
                        D = null;
                    for (let f = 0; f < C.length && !D && (D = await Me(N, s, d, C[f]), !D); f++) await J(300);
                    if (D) {
                        $ = !0;
                        for (let f of N) {
                            let v = D.get(f.id);
                            if (v) {
                                let w = t.get(f.source) ?? [f.id];
                                for (let T of w) e.set(T, v);
                                o += w.length
                            }
                        }
                        c({
                            translated: o,
                            total: b,
                            currentModel: "Gemini \u2014 " + o + "/" + b
                        })
                    } else {
                        c({
                            translated: o,
                            total: b,
                            currentModel: "MyMemory MT (final fallback)"
                        });
                        for (let f of N) {
                            if (m?.aborted) break;
                            let v = await wt(f, i, s);
                            if (v) {
                                let w = t.get(f.source) ?? [f.id];
                                for (let T of w) e.set(T, v);
                                o += w.length
                            }
                            await J(150)
                        }
                    }
                    if (ce()) break
                }
                continue
            }
            continue
        }
        let A = Math.min(E.maxBatch, x.length),
            g = x.splice(0, A);
        c({
            translated: o,
            total: b,
            currentModel: E.label
        }), dt(E);
        let l = null,
            y = [...X, ...h || []];
        for (let C = 0; C < y.length && !l; C++) l = await xt(g, s, E.id, d, y[C]);
        if (!l) {
            pt(E), x.unshift(...g), await J(1e3);
            continue
        }
        for (let C of g) {
            let $ = l.get(C.id);
            if ($) {
                let N = t.get(C.source) ?? [C.id];
                for (let D of N) e.set(D, $);
                o += N.length, Ie(i, s, C.source, $)
            } else x.push(C)
        }
        c({
            translated: o,
            total: b,
            currentModel: E.label
        }), await J(150)
    }
    return e
}
var bt = Q(require("vscode")),
    K = Q(require("path"));
async function xe() {
    let r = await bt.workspace.findFiles("**/translations/*.xlf", "**/node_modules/**");
    if (r.length === 0) return null;
    let i = /^.+\.g\.[a-z]{2,3}-[A-Z]{2,4}\.xlf$/i,
        s = /^.+\.g\.xlf$/i,
        c = r.find(h => {
            let n = K.basename(h.fsPath);
            return s.test(n) && !i.test(n)
        });
    if (c || (c = r.find(h => {
            let n = K.basename(h.fsPath);
            return !i.test(n) && !/\.[a-z]{2,3}-[A-Z]{2,4}\.xlf$/i.test(n)
        })), !c) return null;
    let m = K.dirname(c.fsPath),
        d = r.filter(h => K.dirname(h.fsPath) === m);
    return Et(c, d)
}

function Et(r, i) {
    let s = K.basename(r.fsPath),
        c = K.dirname(r.fsPath),
        m = s.replace(/\.g\.xlf$/i, "").replace(/\.xlf$/i, ""),
        d = [];
    for (let h of i) {
        if (h.fsPath === r.fsPath) continue;
        let n = K.basename(h.fsPath),
            e = n.match(/^(.+)\.g\.([a-z]{2,3}-[A-Z]{2,4})\.xlf$/i),
            t = n.match(/^(.+)\.([a-z]{2,3}-[A-Z]{2,4})\.xlf$/i),
            a = e || t;
        a && a[1] === m && d.push({
            uri: h,
            langCode: a[2],
            fileName: n
        })
    }
    return {
        sourceFile: r,
        targetFiles: d,
        translationsDir: c,
        baseName: m
    }
}

function yt(r, i) {
    return K.join(r.translationsDir, `${r.baseName}.g.${i}.xlf`)
}
async function Ft() {
    let r = O.workspace.workspaceFolders;
    if (!r || r.length === 0) {
        O.window.showErrorMessage("BC XLF Studio: No workspace folder open.");
        return
    }
    let i = O.Uri.joinPath(r[0].uri, "bcxlf-glossary.json"),
        s = require("fs");
    if (s.existsSync(i.fsPath)) {
        let d = await O.workspace.openTextDocument(i);
        await O.window.showTextDocument(d), O.window.showInformationMessage("BC XLF Studio: Glossary file already exists \u2014 opened for editing.");
        return
    }
    let c = {
        "Customer Ledger Entry": "\xC9criture comptable client",
        Vendor: "Fournisseur",
        "General Journal": "Journal g\xE9n\xE9ral",
        "Posted Invoice": "Facture comptabilis\xE9e",
        "G/L Account": "Compte g\xE9n\xE9ral"
    };
    s.writeFileSync(i.fsPath, JSON.stringify(c, null, 2), "utf-8");
    let m = await O.workspace.openTextDocument(i);
    await O.window.showTextDocument(m), O.window.showInformationMessage("\u2705 BC XLF Studio: Glossary file created \u2014 add your terms and save.")
}
var k = null;

function Nt(r) {
    try {
        let i = require("path").join(r.extensionUri.fsPath, "dist", "webview", "panel.html");
        return _.readFileSync(i, "utf-8")
    } catch {
        let i = require("path").join(r.extensionPath, "dist", "webview", "panel.html");
        return _.readFileSync(i, "utf-8")
    }
}
async function Ee(r) {
    if (k) {
        k.reveal(O.ViewColumn.One);
        return
    }
    let i = await xe();
    if (!i) {
        O.window.showErrorMessage("BC XLF Studio: No .xlf source file found. Build your AL project first (Ctrl+Shift+B).");
        return
    }
    let s = O.workspace.getConfiguration("bcXlfStudio").get("defaultLanguage", "");
    if (!s) {
        let h = i.targetFiles.map(e => ({
            label: e.langCode,
            description: e.fileName
        }));
        if (h.length === 0) {
            O.window.showErrorMessage("BC XLF Studio: No translated XLF files found. Run Translate first.");
            return
        }
        let n = await O.window.showQuickPick(h, {
            placeHolder: "Select language to edit"
        });
        if (!n) return;
        s = n.label
    }
    let c = i.targetFiles.find(h => h.langCode === s);
    if (!c) {
        O.window.showErrorMessage(`BC XLF Studio: No file found for ${s}.`);
        return
    }
    k = O.window.createWebviewPanel("bcXlfStudio", `BC XLF Studio \u2014 ${s}`, O.ViewColumn.One, {
        enableScripts: !0,
        retainContextWhenHidden: !0,
        localResourceRoots: [O.Uri.joinPath(r.extensionUri, "dist", "webview"), O.Uri.joinPath(r.extensionUri, "images")]
    }), k.webview.html = Nt(r), k.onDidDispose(() => {
        k = null
    });
    let m = [],
        d = [];
    try {
        let h = await r.secrets.get("bcXlfStudio.extraGroqKeys"),
            n = await r.secrets.get("bcXlfStudio.extraGeminiKeys");
        m = h ? JSON.parse(h) : [], d = n ? JSON.parse(n) : []
    } catch {
        m = [], d = []
    }
    k.webview.onDidReceiveMessage(async h => {
        switch (h.type) {
            case "ready": {
                let n = await Y(i.sourceFile),
                    e = U(n),
                    t, a;
                try {
                    t = _.readFileSync(c.uri.fsPath, "utf-8"), a = U(t)
                } catch {
                    a = {
                        units: [],
                        version: "1.2",
                        sourceLanguage: "en-US"
                    }, t = n
                }
                let u = new Map(a.units.map(b => [b.id, b.target])),
                    p = new Map(a.units.map(b => [b.id, b.state])),
                    o = e.units.map(b => ({
                        ...b,
                        target: u.get(b.id) || "",
                        state: p.get(b.id) || (u.get(b.id) ? "translated" : "needs-translation")
                    }));
                k.webview.postMessage({
                    type: "load",
                    units: o,
                    langCode: s,
                    sourceFile: i.sourceFile.fsPath,
                    targetFile: c.uri.fsPath,
                    xliffVersion: e.version || "1.2"
                }), k.webview.postMessage({
                    type: "loadExtraKeys",
                    groqKeys: m,
                    geminiKeys: d
                });
                break
            }
            case "save": {
                try {
                    let n = await Y(i.sourceFile),
                        e = U(n),
                        t;
                    try {
                        t = _.readFileSync(c.uri.fsPath, "utf-8")
                    } catch {
                        t = n
                    }
                    let a = new Map(h.units.map(o => [o.id, o.target || ""])),
                        u = new Map(h.units.filter(o => o.sourceModified).map(o => [o.id, o.source || ""])),
                        p = te(t, a, e.version || "1.2", s, u.size > 0 ? u : void 0);
                    _.writeFileSync(c.uri.fsPath, p, "utf-8"), k.webview.postMessage({
                        type: "savedOk"
                    })
                } catch (n) {
                    k.webview.postMessage({
                        type: "error",
                        message: n.message
                    })
                }
                break
            }
            case "export": {
                try {
                    let n = await Y(i.sourceFile),
                        e = U(n),
                        t;
                    try {
                        t = _.readFileSync(c.uri.fsPath, "utf-8")
                    } catch {
                        t = n
                    }
                    let a = new Map(h.units.map(o => [o.id, o.target || ""])),
                        u = new Map(h.units.filter(o => o.sourceModified).map(o => [o.id, o.source || ""])),
                        p = te(t, a, e.version || "1.2", s, u.size > 0 ? u : void 0);
                    _.writeFileSync(c.uri.fsPath, p, "utf-8"), k.webview.postMessage({
                        type: "exportOk"
                    }), O.window.showInformationMessage(`\u2705 BC XLF Studio: ${s} exported successfully.`)
                } catch (n) {
                    k.webview.postMessage({
                        type: "error",
                        message: n.message
                    })
                }
                break
            }
            case "translatePending": {
                try {
                    let n = await pe(),
                        e = [...X, ...(h.extraGroqKeys || []).filter(Boolean)],
                        t = [...R, ...(h.extraGeminiKeys || []).filter(Boolean)],
                        a = h.units || [];
                    if (a.length === 0) {
                        k.webview.postMessage({
                            type: "progress",
                            message: "No pending units"
                        });
                        break
                    }
                    k.webview.postMessage({
                        type: "progress",
                        message: `Translating ${a.length} units with ${e.length} Groq + ${t.length} Gemini keys\u2026`
                    });
                    let u = await vt(a, "en-US", h.langCode, b => {
                            k.webview.postMessage({
                                type: "progress",
                                message: `${b.translated}/${b.total} \u2014 ${b.currentModel}`
                            })
                        }, null, n, e, t),
                        p = u;
                    if (O.workspace.getConfiguration("bcXlfStudio").get("autoReview", !0) && u.size > 0) {
                        k.webview.postMessage({
                            type: "progress",
                            message: `\u{1F50D} AI Review pass (${u.size} units)\u2026`
                        });
                        try {
                            p = await me(u, a, h.langCode, e, t)
                        } catch (b) {
                            console.error("[BC XLF] Studio auto-review error (non-blocking):", b)
                        }
                    }
                    let o = {};
                    for (let [b, x] of p) o[b] = x;
                    k.webview.postMessage({
                        type: "translationsReady",
                        translations: o
                    })
                } catch (n) {
                    k.webview.postMessage({
                        type: "error",
                        message: n.message
                    })
                }
                break
            }
            case "switchTab": {
                k.webview.postMessage({
                    type: "switchTab",
                    tab: h.tab
                });
                break
            }
            case "saveExtraKeys": {
                try {
                    await r.secrets.store("bcXlfStudio.extraGroqKeys", JSON.stringify(h.groqKeys || [])), await r.secrets.store("bcXlfStudio.extraGeminiKeys", JSON.stringify(h.geminiKeys || []))
                } catch (n) {
                    console.error("[BC XLF Studio] Failed to save keys to secrets:", n)
                }
                break
            }
            case "autoImportTm": {
                try {
                    let n = (O.workspace.workspaceFolders || []).map(w => w.uri.fsPath),
                        e = [];
                    for (let w of n) {
                        let t = require("path").join(w, ".alpackages");
                        if (_.existsSync(t))
                            for (let f of _.readdirSync(t)) /^Microsoft_.*\.app$/i.test(f) && e.push(require("path").join(t, f))
                    }
                    if (!e.length) {
                        k.webview.postMessage({
                            type: "tmAutoNone"
                        });
                        break
                    }
                    let a = (h.lang || "fr-FR").toLowerCase(),
                        u = 0,
                        p = [];
                    for (let f of e) {
                        k.webview.postMessage({
                            type: "progress",
                            message: "Scanning " + require("path").basename(f) + "\u2026"
                        });
                        try {
                            let b = zApp(_.readFileSync(f));
                            for (let g of b) {
                                if (!/^Translations\/.*\.xlf$/i.test(g.name)) continue;
                                let x = g.read();
                                if (!x) continue;
                                let y = xlfPairs(x.toString("utf8"));
                                if (!y.pairs.length || y.lang.toLowerCase() !== a) continue;
                                for (let q = 0; q < y.pairs.length; q += 250) k.webview.postMessage({
                                    type: "tmImportChunk",
                                    pairs: y.pairs.slice(q, q + 250),
                                    lang: y.lang
                                });
                                u += y.pairs.length;
                                p.push(g.name.split("/").pop())
                            }
                        } catch (b) {
                            console.error("[BC XLF Studio] autoImportTm", f, b)
                        }
                    }
                    k.webview.postMessage(u > 0 ? {
                        type: "tmImportDone",
                        total: u,
                        lang: h.lang || "fr-FR",
                        file: p.join(", ")
                    } : {
                        type: "tmAutoNone"
                    })
                } catch (n) {
                    k.webview.postMessage({
                        type: "error",
                        message: "Auto-import failed: " + (n && n.message || n)
                    })
                }
                break
            }
            case "importTmXlf": {
                try {
                    let n = await O.window.showOpenDialog({
                        canSelectMany: !1,
                        filters: {
                            "XLIFF": ["xlf", "xliff"]
                        },
                        title: "Select Microsoft Base Application .xlf (e.g. Base Application.fr-FR.xlf)"
                    });
                    if (!n || !n.length) break;
                    k.webview.postMessage({
                        type: "progress",
                        message: "Reading " + n[0].fsPath.split(/[\\/]/).pop() + "\u2026"
                    });
                    let e = _.readFileSync(n[0].fsPath, "utf-8"),
                        t = (e.match(/target-language="([^"]+)"/) || [])[1] || "fr-FR",
                        a = (x) => x.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#39;/g, "'").replace(/&amp;/g, "&"),
                        u = [],
                        p = /<trans-unit[^>]*>[\s\S]*?<source[^>]*>([\s\S]*?)<\/source>[\s\S]*?<target[^>]*>([\s\S]*?)<\/target>[\s\S]*?<\/trans-unit>/g,
                        o;
                    for (;
                        (o = p.exec(e)) !== null;) {
                        let b = a(o[1]).trim(),
                            f = a(o[2]).trim();
                        b && f && !/<\w/.test(b) && u.push([b, f])
                    }
                    let g = 250;
                    for (let b = 0; b < u.length; b += g) k.webview.postMessage({
                        type: "tmImportChunk",
                        pairs: u.slice(b, b + g),
                        lang: t
                    });
                    k.webview.postMessage({
                        type: "tmImportDone",
                        total: u.length,
                        lang: t,
                        file: n[0].fsPath.split(/[\\/]/).pop()
                    })
                } catch (n) {
                    k.webview.postMessage({
                        type: "error",
                        message: "TM import failed: " + (n && n.message || n)
                    })
                }
                break
            }
            case "openFile": {
                k.webview.postMessage({
                    type: "progress",
                    message: "Reloading\u2026"
                });
                let n = await Y(i.sourceFile),
                    e = U(n),
                    t;
                try {
                    let o = _.readFileSync(c.uri.fsPath, "utf-8");
                    t = U(o)
                } catch {
                    t = {
                        units: []
                    }
                }
                let a = new Map(t.units.map(o => [o.id, o.target])),
                    u = new Map(t.units.map(o => [o.id, o.state])),
                    p = e.units.map(o => ({
                        ...o,
                        target: a.get(o.id) || "",
                        state: u.get(o.id) || (a.get(o.id) ? "translated" : "needs-translation")
                    }));
                k.webview.postMessage({
                    type: "load",
                    units: p,
                    langCode: s,
                    xliffVersion: e.version || "1.2"
                });
                break
            }
        }
    }, void 0, r.subscriptions)
}
async function vt(r, i, s, c, m, d, h, n) {
    Ce();
    let e = new Map,
        t = new Map;
    for (let l of r) {
        let y = t.get(l.source) ?? [];
        y.push(l.id), t.set(l.source, y)
    }
    let a = new Set,
        u = 0,
        p = [];
    for (let l of r) {
        let y = Le(l.source, d);
        if (y !== null) {
            for (let $ of t.get(l.source) ?? [l.id]) e.set($, y);
            u++, a.add(l.source);
            continue
        }
        let C = Oe(i, s, l.source);
        if (C) {
            for (let $ of t.get(l.source) ?? [l.id]) e.set($, C);
            u++, a.add(l.source);
            continue
        }
        a.has(l.source) || (a.add(l.source), p.push(l))
    }
    let o = O.workspace.getConfiguration("bcXlfStudio").get("batchSize", 60),
        b = e.size,
        x = r.length,
        E = [...H];
    for (let l = 1; l < X.length; l++)
        for (let y of H) E.push({
            ...y,
            id: y.id + `__builtin${l}`,
            _extraKey: X[l]
        });
    if (h && h.length > 0)
        for (let l = 0; l < h.length; l++)
            for (let y of H) E.push({
                ...y,
                id: y.id + `__extra${l}`,
                _extraKey: h[l]
            });
    let A = [...R, ...(n || []).filter(l => l && l.trim())],
        g = 0;
    for (; p.length > 0 && !m?.aborted;) {
        let l = p.splice(0, o),
            y = null;
        for (let C of E) {
            if (y) break;
            try {
                let $ = C._extraKey || fe,
                    N = JSON.parse(he(l, s, d)),
                    D = await fetch(de, {
                        method: "POST",
                        signal: m,
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${$}`
                        },
                        body: JSON.stringify({
                            model: C.id.replace(/__extra\d+$/, ""),
                            messages: [{
                                role: "system",
                                content: N.system
                            }, {
                                role: "user",
                                content: N.user
                            }],
                            temperature: .1,
                            max_tokens: 4096
                        })
                    });
                if (D.ok) {
                    let f = (await D.json()).choices?.[0]?.message?.content || "{}";
                    try {
                        let v = Z(f);
                        v && v.size > 0 && (y = v)
                    } catch {}
                    if (!y) try {
                        let v = JSON.parse(f.replace(/```json|```/g, "").trim());
                        y = new Map(l.map(w => [w.id, v[w.id] ? oe(v[w.id]) : null]))
                    } catch {}
                }
            } catch {}
        }
        if (!y) {
            for (let C = 0; C < 2 && !y; C++) {
                await new Promise($ => setTimeout($, 2e3));
                try {
                    let $ = A[g % A.length];
                    g++, y = await Me(l, s, d, $)
                } catch {}
            }
            y || (c && c({
                translated: b,
                total: x,
                currentModel: "MyMemory MT (final fallback)"
            }), y = await At(l, s))
        }
        if (y)
            for (let C of l) {
                let $ = y.get(C.id);
                if ($) {
                    for (let N of t.get(C.source) ?? [C.id]) e.set(N, $);
                    Ie(i, s, C.source, $), b++
                }
            }
        c && c({
            translated: b,
            total: x,
            currentModel: "AI"
        })
    }
    return e
}
async function At(r, i) {
    let s = new Map;
    for (let c of r) try {
        let m = "en|" + i.slice(0, 2),
            d = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(c.source.slice(0,500))}&langpair=${m}`,
            h = (await (await fetch(d)).json()).responseData?.translatedText;
        h && h !== c.source && s.set(c.id, oe(h))
    } catch {}
    return s
}
async function Tt(r) {
    console.log("[BC XLF Studio] Extension activated"), await ut(r);
    try {
        let s = await ct(r);
        X.length = 0, X.push(...s.groqKeys), R.length = 0, R.push(...s.geminiKeys), fe = X[0], gt = R[0]
    } catch {}
    r.subscriptions.push(O.commands.registerCommand("bcxlf.translate", () => Be(r)), O.commands.registerCommand("bcxlf.refresh", () => Ct(r)), O.commands.registerCommand("bcxlf.createGlossary", () => Ft()), O.commands.registerCommand("bcxlf.openStudio", () => Ee(r)), O.commands.registerCommand("bcxlf.manageApiKeys", async () => {
        await Ee(r), setTimeout(() => {
            k && k.webview.postMessage({
                type: "switchTab",
                tab: "apikeys"
            })
        }, 900)
    }));
    let i = O.window.createStatusBarItem(O.StatusBarAlignment.Right, 100);
    i.text = "$(globe) BC XLF Studio", i.tooltip = "BC XLF Studio: Open Studio Editor (Alt+click for Translate)", i.command = "bcxlf.openStudio", i.show(), r.subscriptions.push(i)
}

function St() {}
async function De(r) {
    try {
        let i = await r.secrets.get("bcXlfStudio.extraGroqKeys"),
            s = await r.secrets.get("bcXlfStudio.extraGeminiKeys");
        return {
            groqKeys: i ? JSON.parse(i) : [],
            geminiKeys: s ? JSON.parse(s) : []
        }
    } catch {
        return {
            groqKeys: [],
            geminiKeys: []
        }
    }
}
async function Be(r) {
    let i = await xe();
    if (!i) {
        O.window.showErrorMessage("BC XLF Studio: No .xlf source file found in a translations/ folder. Make sure your AL project has built its XLF file (Ctrl+Shift+B).");
        return
    }
    let s = O.workspace.getConfiguration("bcXlfStudio").get("defaultLanguage", "");
    if (!s) {
        let e = et.map(a => ({
                label: `${a.flag} ${a.label}`,
                description: a.code,
                code: a.code
            })),
            t = await O.window.showQuickPick(e, {
                placeHolder: "\u{1F30D} Select target language for translation...",
                matchOnDescription: !0
            });
        if (!t) return;
        s = t.code
    }
    let c = yt(i, s);
    if (_.existsSync(c)) {
        let e = await O.window.showWarningMessage(`BC XLF Studio: ${s} file already exists. What do you want to do?`, "Refresh (add missing only)", "Overwrite completely", "Cancel");
        if (!e || e === "Cancel") return;
        if (e === "Refresh (add missing only)") {
            await ge(i, s, c, !1);
            return
        }
    }
    let m = await Y(i.sourceFile),
        d = U(m),
        h = d.units.length;
    if (h === 0) {
        O.window.showWarningMessage("BC XLF Studio: Source XLF file has no trans-units to translate.");
        return
    }
    let n = await pe();
    await O.window.withProgress({
        location: O.ProgressLocation.Notification,
        title: `BC XLF Studio \u2014 Translating to ${s}`,
        cancellable: !0
    }, async (e, t) => {
        let a = new AbortController;
        t.onCancellationRequested(() => a.abort()), e.report({
            message: `0 / ${h} units...`
        });
        let u = await De(r),
            p = await ke(d.units, d.sourceLanguage, s, l => {
                e.report({
                    message: `${l.translated} / ${l.total} units \u2014 ${l.currentModel}`
                })
            }, a.signal, n, u.groqKeys, u.geminiKeys);
        if (t.isCancellationRequested) {
            O.window.showInformationMessage("BC XLF Studio: Translation cancelled.");
            return
        }
        let o = p,
            b = O.workspace.getConfiguration("bcXlfStudio").get("autoReview", !0);
        if (b && p.size > 0) {
            e.report({
                message: `\u{1F50D} AI Review pass (${p.size} units)...`
            });
            try {
                o = await me(p, d.units, s, [...X, ...u.groqKeys], [...R, ...u.geminiKeys])
            } catch (l) {
                console.error("[BC XLF] Auto-review error (non-blocking):", l)
            }
        }
        let x = st(d, s);
        x = te(x, o, d.version, s), _.writeFileSync(c, x, "utf-8");
        let E = o.size,
            A = h - E,
            g = b ? " + reviewed" : "";
        O.window.showInformationMessage(`\u2705 BC XLF Studio: ${s} complete \u2014 ${E} units translated${g}` + (A > 0 ? `, ${A} skipped` : ""), "Open File").then(l => {
            l === "Open File" && O.window.showTextDocument(O.Uri.file(c))
        })
    })
}
async function Ct(r) {
    let i = await xe();
    if (!i) {
        O.window.showErrorMessage("BC XLF Studio: No .xlf source file found in a translations/ folder.");
        return
    }
    if (i.targetFiles.length === 0) {
        await O.window.showInformationMessage("BC XLF Studio: No translated XLF files found. Do you want to create a new translation?", "Create Translation", "Cancel") === "Create Translation" && await Be(r);
        return
    }
    let s = i.targetFiles.map(d => d.langCode).join(", "),
        c = await O.window.showInformationMessage(`BC XLF Studio: Refresh translations for: ${s}?`, "Refresh All", "Pick Language", "Cancel");
    if (!c || c === "Cancel") return;
    if (c === "Pick Language") {
        let d = i.targetFiles.map(n => ({
                label: n.langCode,
                description: n.fileName,
                langCode: n.langCode,
                filePath: n.uri.fsPath
            })),
            h = await O.window.showQuickPick(d, {
                placeHolder: "Select language to refresh..."
            });
        if (!h) return;
        await ge(i, h.langCode, h.filePath, !1);
        return
    }
    let m = [];
    for (let d of i.targetFiles) {
        let h = await ge(i, d.langCode, d.uri.fsPath, !0);
        h >= 0 && m.push(`${d.langCode}: +${h}`)
    }
    m.length > 0 && O.window.showInformationMessage(`\u2705 BC XLF Studio: Refresh complete \u2014 ${m.join(" | ")}`)
}

function $t(r) {
    if (!r || String(r).trim() === "") return !0;
    let i = String(r).trim();
    return !!(/^\[NAB:/i.test(i) || i === "[NOT TRANSLATED]" || i === "[EMPTY]")
}
async function ge(r, i, s, c) {
    let m = await Y(r.sourceFile),
        d = U(m),
        h;
    try {
        h = _.readFileSync(s, "utf-8")
    } catch {
        return O.window.showErrorMessage(`BC XLF Studio: Cannot read ${s}`), -1
    }
    let n = U(h),
        e = new Map;
    for (let A of n.units) e.set(A.id, {
        target: A.target,
        state: A.state
    });
    let t = new Set,
        a = d.units.filter(A => {
            if (t.has(A.id)) return console.log(`[BC XLF DEBUG] Duplicate source ID skipped: ${A.id}`), !1;
            if (t.add(A.id), !e.has(A.id)) return !0;
            let g = e.get(A.id),
                l = g.target,
                y = g.state;
            return !!(l == null || String(l).trim() === "" || $t(l) || y === "needs-translation" || y === "new")
        }),
        u = new Set(d.units.map(A => A.id)),
        p = new Set(n.units.map(A => A.id)),
        o = [...u].filter(A => !p.has(A));
    o.length > 0 && console.log(`[BC XLF DEBUG] missing IDs: ${o.join(" | ")}`);
    let b = d.units.filter(A => o.includes(A.id)),
        x = a.length > 0 ? a : b;
    if (x.length === 0) return c || O.window.showInformationMessage(`\u2139\uFE0F BC XLF Studio: ${i} is already up to date \u2014 no new or untranslated units found.`), 0;
    let E = 0;
    return await O.window.withProgress({
        location: O.ProgressLocation.Notification,
        title: `BC XLF Studio \u2014 Refreshing ${i}`,
        cancellable: !0
    }, async (A, g) => {
        let l = new AbortController;
        g.onCancellationRequested(() => l.abort()), A.report({
            message: `Found ${x.length} new units \u2014 translating...`
        });
        let y = await pe(),
            C = await De(r),
            $ = await ke(x, d.sourceLanguage, i, w => {
                A.report({
                    message: `${w.translated} / ${w.total} new units \u2014 ${w.currentModel}`
                })
            }, l.signal, y, C.groqKeys, C.geminiKeys);
        if (g.isCancellationRequested) {
            c || O.window.showInformationMessage("BC XLF Studio: Refresh cancelled.");
            return
        }
        let N = $,
            D = O.workspace.getConfiguration("bcXlfStudio").get("autoReview", !0);
        if (D && $.size > 0) {
            A.report({
                message: `\u{1F50D} AI Review pass (${$.size} units)...`
            });
            try {
                N = await me($, x, i, [...X, ...C.groqKeys], [...R, ...C.geminiKeys])
            } catch (w) {
                console.error("[BC XLF] Auto-review error (non-blocking):", w)
            }
        }
        let f = h;
        f = te(f, N, n.version, i);
        let v = x.filter(w => !e.has(w.id));
        if (v.length > 0 && (f = Pt(f, v, N, n.version)), _.writeFileSync(s, f, "utf-8"), E = N.size, !c) {
            let w = D ? " + reviewed" : "";
            O.window.showInformationMessage(`\u2705 BC XLF Studio: ${i} refreshed \u2014 ${E} new unit${E!==1?"s":""} translated${w}`, "Open File").then(T => {
                T === "Open File" && O.window.showTextDocument(O.Uri.file(s))
            })
        }
    }), E
}

function Pt(r, i, s, c) {
    if (i.length === 0) return r;
    if (c === "1.2") {
        let m = i.map(h => {
                let n = s.get(h.id) ?? "",
                    e = ee(h.source),
                    t = ee(n),
                    a = h.notes.map(u => `          <note from="${u.from}" annotates="${u.annotates}" priority="${u.priority}">${u.text}</note>`).join(`
`);
                return `        <trans-unit id="${h.id}" size-unit="char" translate="yes" xml:space="preserve">
          <source>${e}</source>
          <target state="${n?"translated":"needs-translation"}">${t}</target>
` + (a ? a + `
` : "") + "        </trans-unit>"
            }).join(`
`),
            d = r.lastIndexOf("</group>");
        return d === -1 ? r : r.slice(0, d) + m + `
      ` + r.slice(d)
    } else {
        let m = i.map(h => {
                let n = s.get(h.id) ?? "";
                return `      <unit id="${h.id}">
        <segment>
          <source>${ee(h.source)}</source>
          <target state="${n?"translated":"needs-translation"}">${ee(n)}</target>
        </segment>
      </unit>`
            }).join(`
`),
            d = r.lastIndexOf("</file>");
        return d === -1 ? r : r.slice(0, d) + m + `
    ` + r.slice(d)
    }
}

function ee(r) {
    return r == null ? "" : String(r).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}