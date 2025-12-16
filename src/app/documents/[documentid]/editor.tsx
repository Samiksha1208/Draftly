'use client'

// useEditor = creates the editor
// EditorContent: the actual editable area
import { useEditor, EditorContent } from '@tiptap/react'

// This imports the basic features of an editor:
// bold
// italic
// lists
// headings
// undo/redo
import StarterKit from '@tiptap/starter-kit'

// This adds checkboxes.
import TaskItem from '@tiptap/extension-task-item'
import TaskList from '@tiptap/extension-task-list'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from "@tiptap/extension-table-header";
import { TableRow } from "@tiptap/extension-table-row";
import { Table } from "@tiptap/extension-table";

// This adds image ability.
import Image from '@tiptap/extension-image'
import { ImageResize } from "tiptap-extension-resize-image";

// This lets you globally store the editor instance.
// Because your toolbar needs it.
// Imports your Zustand global store hook.
import { useEditorStore } from "@/store/use-editor-store";

import { Underline } from "@tiptap/extension-underline";
import FontFamily from "@tiptap/extension-font-family"
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Link } from "@tiptap/extension-link";

// This lets you align text left/center/right.
import { TextAlign } from "@tiptap/extension-text-align";

// Adds the horizontal ruler above the page.
import { Ruler } from "./ruler";

// This connects Tiptap → Liveblocks
// So multiple people can type together.
import { useLiveblocksExtension } from "@liveblocks/react-tiptap";

// Custom extensions
// These are extensions you wrote manually because Tiptap doesn’t provide them.
import { fontSizeExtension } from "@/extensions/font-size"
import { LineHeightExtension } from '@/extensions/line-height'

// This shows comments on the right side.
import { Threads } from './threads'

// This is how we read shared margins (left & right margin positions).
import { useStorage } from '@liveblocks/react'

// useState = store values
// useEffect = run code when something changes
// useEditor = create a Tiptap editor
// useStorage = read Liveblocks storage values
// useEditorStore = get/set the editor instance using Zustand

interface EditorProps {
    // The name of the prop (the input parameter).
    // ? This means the prop is optional.
    // value can be string or undefined(nothing passed)
    // This allows us to open a document with existing text.
    // When a user opens a document that already has content saved in Liveblocks or Convex, initialContent contains that text.
    // If creating a new document:
    // initialContent will be undefined.
    initialContent?: string | undefined;
}

export const Editor = ({ initialContent }: EditorProps) => {

    // reads a value stored in Liveblocks real-time storage
    // (root) => root.leftMargin → we want to read the leftMargin key
    // Liveblocks storage is like a shared cloud storage that updates live for everyone
    const leftMargin = useStorage((root) => root.leftMargin)
    const rightMargin = useStorage((root) => root.rightMargin)

    // You are calling your Zustand store.
    // Inside the store, you have a function called setEditor.
    // We extract that function from the store.
    // It saves the editor instance to global storage.
    // Because other components (toolbar buttons) need to use the same editor.
    const { setEditor } = useEditorStore();

    // Creates a Liveblocks extension for Tiptap
    // This extension enables real-time collaboration inside the editor
    // Concept
    // This adds features like:
    // multiple people typing at the same time
    // syncing text
    // conflict handling
    // offline editing
    // cursor presence
    const liveblocks = useLiveblocksExtension(
        {
            initialContent, //This passes the starting content to Liveblocks
            offlineSupport_experimental: true, //This enables offline mode (if the user disconnects from the internet temporarily).
        }
    );

    // This is where the ACTUAL TIPTAP EDITOR is created:
    const editor = useEditor({
        // Think of editorProps as settings for how the editor looks and behaves at the DOM level
        editorProps: {
            // This sets HTML attributes on the real DOM element the editor creates.
            attributes: {
                style: `padding-left:${leftMargin ?? 56}px; padding right:${rightMargin ?? 56}px;`,
                class: "focus:outline-none print:border-0 bg-white border border-[#C7C7C7] flex flex-col min-h-[1054px] w-[816px] pt-10 pr-14 pb-10 cursor-text"
            }
        },
        // When the editor is first created - put the editor instance inside the global store
        onCreate({ editor }) {
            setEditor(editor);
        },
        // When editor is removed (page closed), clear it from global store.
        onDestroy() {
            setEditor(null);
        },
        // This runs whenever user types or editor changes.
        onUpdate({ editor }) {
            setEditor(editor);
        },

        // Because the editor changes in many ways:
        // typing
        // selecting text
        // undoing
        // focusing
        // applying formatting
        // making tables
        // Toolbar must always see the latest editor state.
        // So all events update the store
        onSelectionUpdate({ editor }) {
        setEditor(editor);
    },
        onTransaction({ editor }) {
        setEditor(editor);
    },
        onFocus({ editor }) {
        setEditor(editor);
    },
        onBlur({ editor }) {
        setEditor(editor);
    },
        onContentError({ editor }) {
        setEditor(editor);
    },
        extensions: [
        // Connects the Tiptap editor to Liveblocks so many people can edit the same document at the same time.
        liveblocks,
        // Liveblocks has its own collaborative undo/redo system. If you leave StarterKit's history on, undo/redo can behave incorrectly for multiple users
        StarterKit.configure({
            history: false
        }),
        // Add checkbox-style task lists (todo items). TaskItem is the single item, TaskList is the container
        TaskItem.configure({
            nested: true,
        }),
        TaskList,
        // Together they add table support: creating tables, adding rows/columns, editing cells, headers
        TableCell,
        TableHeader,
        TableRow,
        Table,
        // Image lets you insert images into the document. ImageResize adds drag/handles or resize controls so the image can be resized inside the editor
        Image,
        ImageResize,
        Underline,
        FontFamily,
        TextStyle,
        Color,
        Highlight.configure({
            multicolor: true,
        }),
        // Adds links (anchor tags) to selected text
        Link.configure({
            // clicking a link inside the editor will not navigate away. This is important while editing; you want to stay in the editor, not open the link. Toolbar can offer an “Open” action separately.
            openOnClick: false,
            // automatically convert typed URLs
            autolink: true,
            defaultProtocol: "https",
        }),
        // Enables text alignment commands (left/center/right/justify) for the specified node types.
        TextAlign.configure({
            types: ["heading", "paragraph"]
        }),
        // Adds a command and attribute for font size
        // Tiptap doesn’t provide a built-in font-size mark; you made one to control font sizes.
        fontSizeExtension,
        // Adds commands to set and unset line-height on block nodes
        LineHeightExtension.configure({
            types: ["heading", "paragraph"],
            defaultLineHeight: "normal"
        }),
    ],
    // Starts editor content as an empty document
        content: '',
        // Tiptap not to immediately render content. Useful when you need asynchronous setup (like waiting for Liveblocks to finish initializing) to avoid flicker or mismatches.
        immediatelyRender: false,
    })
return (
    <div className='size-full overflow-x-auto bg-[F9FBFD] px-4 print:p-0 print:bg-white print:overflow-visible'>
        <Ruler />
        <div className='min-w-max flex justify-center w-[816px] py-4 print:py-0 mx-auto print:min-w-0 '>
            {/* renders the actual editable document area for the user to type in. */}
            <EditorContent editor={editor} />
            {/* renders comments/threads UI (likely on the right side). It receives the editor instance to attach comment actions to selected text. */}
            <Threads editor={editor} />
        </div>
    </div>
);
}

