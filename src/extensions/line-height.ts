// This file creates a custom Tiptap extension that lets you set and remove line-height (space between lines) on paragraphs and headings in the editor.

import { Extension } from "@tiptap/react";
import "@tiptap/extension-text-style";

// This is a TypeScript thing: it tells the editor that there will be two new commands (setLineHeight and unsetLineHeight) available on editor.commands.
declare module "@tiptap/core" {
    interface Commands<ReturnType> {
        lineHeight: {
            setLineHeight: (lineHeight: string) => ReturnType
            unsetLineHeight: () => ReturnType
        }
    }
}

export const LineHeightExtension = Extension.create({
    name: "lineHeight",
    // addOptions() sets default settings for the extension
    addOptions() {
        return {
            types: ["paragraph", "heading"], //which node types this extension applies to. Here it applies to paragraph and heading nodes
            defaultLineHeight: "normal", //fallback value used when there’s no explicit line-height — "normal" matches default browser line-height.
        }
    },
    // It tells Tiptap how to store, read, and write the lineHeight attribute.
    addGlobalAttributes() {
        return [
            {
                types: this.options.types, //apply the attribute to paragraph and heading nodes
                attributes: {
                    lineHeight: {
                        // if a node has no explicit lineHeight attribute, treat it as "normal
                        default: this.options.defaultLineHeight,
                        // When the editor converts its internal document into HTML (for saving or displaying), this function is asked: "what HTML properties should I add for this attribute?"
                        renderHTML: attributes => {
                            if (!attributes.lineHeight) {
                                return {};
                            }
                            return {
                                // <p style="line-height: 1.5">...</p>
                                style: `line-height: ${attributes.lineHeight}`
                            }
                        },
                        // When loading HTML into the editor (for example, opening saved HTML), this reads the element’s style.lineHeight (if present) and uses it. If element has no lineHeight style, it returns the default.
                        parseHTML: element => {
                            return element.style.lineHeight || this.options.defaultLineHeight
                        }
                    }
                }
            }
        ]
    },
    // setLineHeight(lineHeight) — set the chosen value on nodes that are paragraphs or headings within the current selection.
    // unsetLineHeight() — set those nodes back to the default
    addCommands() {
        return {
            setLineHeight: (lineHeight: string) => ({ tr, state, dispatch }) => {
                const { selection } = state;
                tr.setSelection(selection);
                const { from, to } = selection;
                state.doc.nodesBetween(from, to, (node, pos) => {
                    if (this.options.types.includes(node.type.name)) {
                        tr.setNodeMarkup(pos, undefined, {
                            ...node.attrs,
                            lineHeight,
                        })
                    }
                })
                if (dispatch) dispatch(tr);
                return true;
            },
            unsetLineHeight: () => ({ tr, state, dispatch }) => {
                const { selection } = state;
                tr = tr.setSelection(selection);
                const { from, to } = selection;
                state.doc.nodesBetween(from, to, (node, pos) => {
                    if (this.options.types.includes(node.type.name)) {
                        tr = tr.setNodeMarkup(pos, undefined, {
                            ...node.attrs,
                            lineHeight: this.options.defaultLineHeight
                        })
                    }
                })
                if (dispatch) dispatch(tr);
                return true;
            }
        }
    }
})