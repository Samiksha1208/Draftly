// Extension is the helper to create your own Tiptap extension
import { Extension } from "@tiptap/react";

// @tiptap/extension-text-style is imported because font-size is stored as a text style mark. That extension enables applying inline CSS-like attributes to text.
import "@tiptap/extension-text-style";

// Tiptap doesn’t include a built-in way to set font size for parts of text. This file adds that capability by creating a Tiptap extension called fontSizeExtension.
// After you load this extension into the editor, you get:
// a way to store font-size on inline text (like span style="font-size:16px")
// a command you can call from the toolbar: editor.chain().focus().setFontSize("18px").run()
// a command to remove the font-size formatting


// We are telling the editor:
// “Hey editor, I am adding two new commands:
// setFontSize()
// unsetFontSize()
// please support them.”
// This does not run anything.
// This only informs TypeScript that the commands exist, so editor won’t give errors.
declare module "@tiptap/core" {
    interface Commands<ReturnType> {
        fontSize: {
            setFontSize: (size: string) => ReturnType
            unsetFontSize: () => ReturnType
        }
    }
}

// We create a new extension named "fontSize".
export const fontSizeExtension = Extension.create({
    name: "fontSize",
    addOptions() {
        // which parts of text should this extension affect
        return {
            types: ["textStyle"],
        }
    },
    // Add the fontSize attribute
    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    fontSize: {
                        default: null, //Text has no font-size unless user sets one

                        // Read the font-size from HTML and store it in the editor
                        parseHTML: element => element.style.fontSize,

                        // When the editor exports to HTML, if fontSize exists
                        renderHTML: attributes => {
                            if (!attributes.fontSize) {
                                return {};
                            }
                            return {
                                style: `font-size: ${attributes.fontSize}`
                            }
                        }
                    }
                }
            }
        ]
    },
    addCommands() {
        return {
            setFontSize: (fontSize: string) => ({ chain }) => {
                return chain().setMark("textStyle", { fontSize }).run()
            },
            unsetFontSize: () => ({ chain }) => {
                return chain().setMark("textStyle", { fontStyle: null })
                    .removeEmptyTextStyle().run()
            }
        }
    }
})