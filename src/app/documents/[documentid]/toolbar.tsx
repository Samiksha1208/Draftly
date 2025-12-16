// Tells Next.js this file runs in the browser (not on the server).
// The toolbar uses browser features (clicks, DOM) and React hooks, so it must be a client component.
"use client"

// This file builds the toolbar (the row of buttons above the editor) — the UI that lets you format text (line height, bold, lists, images, etc.) by sending commands to the editor.

// cn is a small helper that safely joins CSS class strings
// use it to conditionally add classes (e.g., highlight a button when active).
import { cn } from "@/lib/utils";

// This grabs your shared Zustand store so the toolbar can access the shared editor instance
import { useEditorStore } from "@/store/use-editor-store";
import { AlignCenterIcon, AlignJustifyIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ChevronDownIcon, HighlighterIcon, ImageIcon, ItalicIcon, Link2Icon, ListCollapseIcon, ListIcon, ListOrderedIcon, ListTodoIcon, LucideIcon, MessageSquarePlusIcon, MinusIcon, PlusIcon, PrinterIcon, Redo2Icon, RemoveFormattingIcon, SearchIcon, SpellCheck2Icon, UnderlineIcon, Undo2Icon, UploadIcon } from "lucide-react";

// These are UI pieces (from your shadcn/radix components) used to build dropdown menus and separators between groups of buttons
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// Level is a TypeScript type for heading levels (H1, H2, ...)
import { type Level } from "@tiptap/extension-heading";
import { type ColorResult, SketchPicker } from "react-color"
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@radix-ui/react-dropdown-menu";

// This chunk defines a small toolbar control that opens a dropdown of line-height options (Default, Single, 1.15, 1.5, Double) and applies the chosen line-height to the editor
// React function component
const LineHeightButton = () => {
    const { editor } = useEditorStore();

    // An array of options the dropdown will render. Each option has:
    // label: text shown to the user.
    // value: the actual string passed to the editor command (setLineHeight).
    const lineHeights = [
        {
            label: "Default",
            value: "normal",
        },
        {
            label: "Single",
            value: "1",
        },
        {
            label: "1.15",
            value: "1.15",
        },
        {
            label: "1.5",
            value: "1.5",
        },
        {
            label: "Double",
            value: "2",
        },
    ];

    return (
        // the overall dropdown component. It manages open/close state and accessibility.
        <DropdownMenu>
            {/* the clickable element that toggles the dropdown. asChild means the nested <button> acts as the trigger */}
            <DropdownMenuTrigger asChild>
                <button className="h-7 min-w-7 shrink-0 flex flex-col items-center justify-center rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm"
                >
                    <ListCollapseIcon className="size-4" />
                </button>
            </DropdownMenuTrigger>
            {/* the panel that appears when the dropdown is open. It contains the list of line-height options. */}
            <DropdownMenuContent className="p-1 flex flex-col gap-y-1">
                {lineHeights.map(({ label, value }) => (
                    <button
                        // React needs a stable key for lists
                        key={value}

                        // editor?. is a safe way to call only if editor exists.
                        // chain() allows grouping multiple editor commands
                        // focus() ensures the editor has focus (so the command applies).
                        // setLineHeight(value) is your custom extension’s command that applies line height.
                        // run() executes the chain.
                        onClick={() => editor?.chain().focus().setLineHeight(value).run()}

                        // cn conditionally appends the active background class if the current paragraph's lineHeight equals this option's value. That visually highlights the currently active choice
                        className={cn("flex items-center gap-x-2 px-2 py-1 rounded-sm hover:bg-neutral-200/80",
                            editor?.getAttributes("paragraph").lineHeight === value && "bg-neutral-200/80"
                        )}
                    >
                        <span className="text-sm">{label}</span>
                    </button>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}


// This toolbar widget allows the user to:
// Click – to decrease font size
// Click + to increase font size
// Click the number (e.g., “16”) to turn it into a text input
// Type a font size (e.g. “18”) and press Enter
// All of these actions update the editor text using your custom Tiptap font size extension
const FontSizeButton = () => {
    const { editor } = useEditorStore();

    // Find out the current font size
    // editor?.getAttributes("textStyle")
    // → asks the editor what text-style attributes are active where the cursor is.
    // .fontSize
    // → you previously added this using your custom extension.
    // If that font size exists, example: "18px"
    // → .replace("px", "") removes "px" so you only show 18 in the UI.
    // If no font size exists
    // → default "16" is used.
    const currentFontSize = editor?.getAttributes("textStyle").fontSize ? editor?.getAttributes("textStyle").fontSize.replace("px", "") : "16";

    // the number stored as current size
    const [fontSize, setFontSize] = useState(currentFontSize);

    // This stores what the user types in the input box
    const [inputValue, setInputValue] = useState(fontSize);

    // isEditing === true → show an input field
    const [isEditing, setIsEditing] = useState(false);

    const updateFontSize = (newSize: string) => {
        // Convert the string "18" into a number 18
        const size = parseInt(newSize);
        if (!isNaN(size) && size > 0) {
            editor?.chain().focus().setFontSize(`${size}px`).run();
            setFontSize(newSize);
            setInputValue(newSize);
            setIsEditing(false);
        }
    };

    // Runs every time user types a letter
    // Updates inputValue with the typed text
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
    };

    // If user leaves the input field without pressing Enter → treat as final value.
    const handleInputBlur = () => {
        updateFontSize(inputValue);
    };

    // If user presses Enter:
    // stop the default behavior (preventDefault)
    // call updateFontSize()
    // put cursor back into editor
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            updateFontSize(inputValue);
            editor?.commands.focus();
        }
    };

    // Adds 1 to the current size
    const increment = () => {
        const newSize = parseInt(fontSize) + 1;
        updateFontSize(newSize.toString());
    }

    const decrement = () => {
        const newSize = parseInt(fontSize) - 1;
        if (newSize > 0)
            updateFontSize(newSize.toString());
    }

    return (
        <div className="flex items-center gap-x-0.5">
            <button
                onClick={decrement}
                className="h-7 w-7 shrink-0 flex items-center justify-center rounded-sm hover:bg-neutral-200/80 ">
                <MinusIcon className="size-4" />
            </button>
            {isEditing ? (
                <input
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                    onKeyDown={handleKeyDown}
                    className="h-7 w-10 text-sm border border-neutral-400 text-center rounded-sm bg-transparent focus:outline-none focus:ring-0 "
                />
            ) : (
                <button
                    onClick={() => {
                        setIsEditing(true);
                        setFontSize(currentFontSize);
                    }}
                    className="h-7 w-10 text-sm border border-neutral-400 text-center rounded-sm bg-transparent cursor-text ">
                    {currentFontSize}
                </button>
            )}

            <button
                onClick={increment}
                className="h-7 w-7 shrink-0 flex items-center justify-center rounded-sm hover:bg-neutral-200/80 ">
                <PlusIcon className="size-4" />
            </button>
        </div>
    )
}

// This toolbar button opens a dropdown with two options:
// Bullet List → (• item)
// Ordered List → (1. item)
// When the user clicks one:
// It tells the editor to toggle that list type.
// If the cursor is already inside that type → it removes it.
// If not → it applies the list.
const ListButton = () => {
    const { editor } = useEditorStore();

    const lists = [
        {
            label: "Bullet List",
            icon: ListIcon,
            // This is a function that checks if the current cursor is inside a list
            isActive: () => editor?.isActive("bulletlist"),
            onClick: () => editor?.chain().focus().toggleBulletList().run(),
        },
        {
            label: "Ordered List",
            icon: ListOrderedIcon,
            isActive: () => editor?.isActive("orderedList"),
            onClick: () => editor?.chain().focus().toggleOrderedList().run(),
        },
    ];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="h-7 min-w-7 shrink-0 flex flex-col items-center justify-center rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm"
                >
                    <ListIcon className="size-4" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="p-1 flex flex-col gap-y-1">
                {lists.map(({ label, icon: Icon, onClick, isActive }) => (
                    <button
                        key={label}
                        onClick={onClick}
                        className={cn("flex items-center gap-x-2 px-2 py-1 rounded-sm hover:bg-neutral-200/80",
                            isActive() && "bg-neutral-200/80"
                        )}
                    >
                        <Icon className="size-4" />
                        <span className="text-sm">{label}</span>
                    </button>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

// In Google Docs, text can be:
// Left-aligned → text starts on left
// Center-aligned → center
// Right-aligned → pushed to right
// Justify → stretches so all lines have equal width
// Your button shows these options in a dropdown.
// This component lets the user click a dropdown and choose how the currently selected text should be aligned inside the Tiptap editor.
const AlignButton = () => {
    const { editor } = useEditorStore();

    const alignments = [
        {
            label: "Align Left",
            value: "left",
            icon: AlignLeftIcon
        },
        {
            label: "Align Center",
            value: "center",
            icon: AlignCenterIcon
        },
        {
            label: "Align Right",
            value: "right",
            icon: AlignRightIcon,
        },
        {
            label: "Align Justify",
            value: "justify",
            icon: AlignJustifyIcon,
        },
    ];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="h-7 min-w-7 shrink-0 flex flex-col items-center justify-center rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm"
                >
                    <AlignLeftIcon className="size-4" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="p-1 flex flex-col gap-y-1">
                {alignments.map(({ label, value, icon: Icon }) => (
                    <button
                        key={value}
                        onClick={() => editor?.chain().focus().setTextAlign(value).run()}
                        className={cn("flex items-center gap-x-2 px-2 py-1 rounded-sm hover:bg-neutral-200/80",
                            editor?.isActive({ textAlign: value }) && "bg-neutral-200/80"
                        )}
                    >
                        <Icon className="size-4" />
                        <span className="text-sm">{label}</span>
                    </button>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}


// This button lets the user:
// ✅ Upload an image from their computer
// ✅ Paste an image from a URL
// ⬇️ Insert the image into the Tiptap editor
const ImageButton = () => {
    const { editor } = useEditorStore();

    // Controls whether the "Paste Image URL" dialog is visible
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    // Stores the URL user types into the input box.
    const [imageUrl, setImageUrl] = useState("");

    const onChange = (src: string) => {
        editor?.chain().focus().setImage({ src }).run();
    };

    // Upload image from computer
    const onUpload = () => {
        // You create a hidden <input type="file"> using JS.
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";

        // User selects a file → event fires
        // You take the selected file (first one).
        // Convert it into a temporary URL with URL.createObjectURL(file).
        // Then insert it into editor using onChange(imageUrl).
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                const imageUrl = URL.createObjectURL(file);
                onChange(imageUrl);
            }
        }
        // This forces browser to open file picker
        input.click();
    };

    // When user pastes image URL manually
    const handleImageUrlSubmit = () => {
        if (imageUrl) {
            onChange(imageUrl);
            setImageUrl("");
            setIsDialogOpen(false);
        }
    }

    return (
        <>
            <DropdownMenu >
                <DropdownMenuTrigger asChild>
                    <button className="h-7 min-w-7 shrink-0 flex flex-col items-center justify-center rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm"
                    >
                        <ImageIcon className="size-4" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onClick={onUpload}>
                        <UploadIcon className="size-4 mr-2" />
                        Upload
                    </DropdownMenuItem>

                    <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>
                        <SearchIcon className="size-4 mr-2" />
                        Paste image url
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Insert Image URL</DialogTitle>
                    </DialogHeader>
                    <Input
                        placeholder="Insert Image URL"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                handleImageUrlSubmit();
                            }
                        }}
                    />
                    <DialogFooter>
                        <Button onClick={handleImageUrlSubmit}>
                            Insert
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )

}

// This button lets the user:
// Click the link icon in the toolbar
// Type or paste a URL
// Apply the link to selected text
// If cursor is already on an existing link, it pre-fills that link so you can edit it
const LinkButton = () => {
    const { editor } = useEditorStore();

    // value = the text user types into the URL box
    const [value, setValue] = useState("");

    const onChange = (href: string) => {
        editor?.chain().focus().extendMarkRange("link").setLink({ href }).run();
        setValue("");
    };

    return (
        <DropdownMenu onOpenChange={(open) => {
            if (open)
                setValue(editor?.getAttributes("link").href || "")
        }}>
            <DropdownMenuTrigger asChild>
                <button className="h-7 min-w-7 shrink-0 flex flex-col items-center justify-center rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm"
                >
                    <Link2Icon className="size-4" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="p-2.5 flex items-center gap-x-2">
                <Input
                    placeholder="https://example.com"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                />
                <Button
                    onClick={() => onChange(value)}>
                    Apply
                </Button>
            </DropdownMenuContent>
        </DropdownMenu>
    )

}


// Shows a small "A" in the toolbar with a colored underline.
// The underline shows the current text color at the cursor.
// Clicking the button opens a color picker (SketchPicker).
// Selecting a color applies text color to the selected text in the editor.
const TextColorButton = () => {
    const { editor } = useEditorStore();

    // This checks the active textStyle attributes (like color, font-family, etc.)
    const value = editor?.getAttributes("textStyle").color || "#000000";

    // SketchPicker gives us a ColorResult object
    // color.hex is the actual hex color (e.g., "#3297ef").
    const onChange = (color: ColorResult) => {
        editor?.chain().focus().setColor(color.hex).run();
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="h-7 min-w-7 shrink-0 flex flex-col items-center justify-center rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm"
                >
                    <span className="text-xs">A</span>
                    <div className="h-0.5 w-full" style={{ backgroundColor: value }} />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="p-2.5">
                <SketchPicker
                    color={value}
                    onChange={onChange}
                />
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

// Highlight color changes the background behind letters
// This toolbar button lets the user choose a background highlight color for selected text using a color picker
const HighlightColorButton = () => {
    const { editor } = useEditorStore();

    const value = editor?.getAttributes("highlight").color || "#FFFFFF";


    const onChange = (color: ColorResult) => {
        editor?.chain().focus().setHighlight({ color: color.hex }).run();
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="h-7 min-w-7 shrink-0 flex flex-col items-center justify-center rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm"
                >
                    <HighlighterIcon className="size-4" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="p-2.5">
                <SketchPicker
                    color={value}
                    onChange={onChange}
                />
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

const HeadingLevelButton = () => {
    const { editor } = useEditorStore();

    const headings = [
        { label: "Normal text", value: 0, fontSize: "16px" },
        { label: "Heading 1", value: 1, fontSize: "32px" },
        { label: "Heading 2", value: 2, fontSize: "24px" },
        { label: "Heading 3", value: 3, fontSize: "20px" },
        { label: "Heading 4", value: 4, fontSize: "18px" },
        { label: "Heading 5", value: 5, fontSize: "16px" },
    ];

    // We loop through heading levels 1 → 5.
    // editor.isActive("heading", { level }) checks:
    // “Is the cursor currently inside a heading of this level?”
    // If yes → return the matching heading label
    const getCurrentHeading = () => {
        for (let level = 1; level <= 5; level++) {
            if (editor?.isActive("heading", { level })) {
                return `Heading ${level}`;
            }
        }
        return "Normal text";
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="h-7 min-w-7 shrink-0 flex items-center justify-center rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm">
                    <span className="truncate">
                        {getCurrentHeading()}
                    </span>
                    <ChevronDownIcon className="ml-2 size-4 shrink-0" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="p-1 flex flex-col gap-y-1">
                {headings.map(({ label, value, fontSize }) => (
                    <button
                        onClick={() => {
                            if (value === 0) {
                                // This converts the heading back to a regular paragraph
                                editor?.chain().focus().setParagraph().run();
                            }
                            else {
                                // If current block is not that heading → change to that heading
                                // If current block is already that heading → convert back to paragraph
                                editor?.chain().focus().toggleHeading({ level: value as Level }).run();
                            }
                        }}
                        key={value}
                        style={{ fontSize }}
                        className={cn("flex items-center gap-xpx-2 py-1 rounded-sm hover:bg-neutral-280",
                            (value === 0 && !editor?.isActive("heading")) || editor?.isActive("heading", { level: value }) && "bg-neutral-200/80"
                        )}>
                        {label}
                    </button>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

// Changes the font for selected text.
// Updates toolbar to show the current font.
// Dropdown highlights the active font.
const FontFamilyButton = () => {
    const { editor } = useEditorStore();
    const fonts = [
        { label: "Arial", value: "Arial" },
        { label: "Times New Roman", value: "Times New Roman" },
        { label: "Courier New", value: "Courier New" },
        { label: "Georgia", value: "Georgia" },
        { label: "Verdana", value: "Verdana" },
    ];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="h-7 w-[120px] shrink-0 flex items-center justify-between rounded-sm hover:bg-neutral-200/80 px-1.5 overflow-hidden text-sm">
                    <span className="truncate">
                        {editor?.getAttributes("textStyle").fontFamily || "Arial"}
                    </span>
                    <ChevronDownIcon className="ml-2 size-4 shrink-0" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="p-1 flex flex-col gap-y-1">
                {
                    fonts.map(({ label, value }) => (
                        <button
                            onClick={() => editor?.chain().focus().setFontFamily(value).run()}
                            key={value}
                            className={cn("flex items-center gap-x-2 px-2 py-1 rounded-sm hover:bg-neutral-200/80",
                                editor?.getAttributes("textStyle").fontFamily === value && "bg-neutral-200/80"
                            )}
                            style={{ fontFamily: value }}
                        >
                            <span className="text-sm">{label}</span>
                        </button>
                    ))
                }
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

// onClick: function that runs when button is clicked
// isActive: whether the style is currently active (like bold)
// icon: the icon to show inside the button
interface ToolbarButtonProps {
    onClick?: () => void;
    isActive?: boolean;
    icon: LucideIcon;
};

const ToolbarButton = ({
    onClick,
    isActive,
    icon: Icon,
}: ToolbarButtonProps) => {
    return (
        <button
            // Runs the function passed into props (example: toggleBold).
            onClick={onClick}
            // If the style is active (like Bold), button is highlighted
            className={cn(
                "text-sm h-7 min-w-7 flex items-center justify-center rounded-sm hover:bg-neutral-200/80",
                isActive && "bg-neutral-200/80"
            )}
        >
            <Icon className="size-4" />
        </button>
    )
}
export const Toolbar = () => {
    const { editor } = useEditorStore();

    // Why nested arrays ?
    // To organize buttons:
    // First group → Undo, redo, print, spellcheck
    // Second group → Bold, italic, underline
    // Third group → Comment, todo list, remove formatting
    const sections: {
        label: string;
        icon: LucideIcon;
        onClick: () => void,
        isActive?: boolean;
    }[][] = [
            [
                {
                    label: "Undo",
                    icon: Undo2Icon,
                    onClick: () => editor?.chain().focus().undo().run(),
                },
                {
                    label: "Redo",
                    icon: Redo2Icon,
                    onClick: () => editor?.chain().focus().redo().run(),
                },
                {
                    label: "Print",
                    icon: PrinterIcon,
                    onClick: () => window.print(),
                },
                {
                    label: "Spell Check",
                    icon: SpellCheck2Icon,
                    onClick: () => {
                        const current = editor?.view.dom.getAttribute("spellcheck");
                        editor?.view.dom.setAttribute("spellcheck", current === "false" ? "true" : "false");
                    },
                },
            ],
            [
                {
                    label: "Bold",
                    icon: BoldIcon,
                    isActive: editor?.isActive("bold"),
                    onClick: () => editor?.chain().focus().toggleBold().run(),
                },
                {
                    label: "Italic",
                    icon: ItalicIcon,
                    isActive: editor?.isActive("italic"),
                    onClick: () => editor?.chain().focus().toggleItalic().run(),
                },
                {
                    label: "Underline",
                    icon: UnderlineIcon,
                    isActive: editor?.isActive("underline"),
                    onClick: () => editor?.chain().focus().toggleUnderline().run(),
                },
            ],
            [
                {
                    label: "Comment",
                    icon: MessageSquarePlusIcon,
                    isActive: editor?.isActive("liveblocksCommentMark"),
                    onClick: () => {
                        editor?.chain().focus().addPendingComment().run()
                    },
                },
                {
                    label: "List Todo",
                    icon: ListTodoIcon,
                    isActive: editor?.isActive("taskList"),
                    onClick: () => editor?.chain().focus().toggleTaskList().run(),
                },
                {
                    label: "Remove Formatting",
                    icon: RemoveFormattingIcon,
                    onClick: () => editor?.chain().focus().unsetAllMarks().run(),
                }
            ]
        ];
    return (
        <div className="bg-[#F1F4F9] px-2.5 py-0.5 rounded-[24px] min-h-[40px] flex items-center gap-x-0.5 overflow-x-auto">
            {sections[0].map((item) => (
                <ToolbarButton key={item.label} {...item} />
            ))}

            <Separator orientation="vertical" className="h-6 bg-neutral-300" />

            <FontFamilyButton />

            <Separator orientation="vertical" className="h-6 bg-neutral-300" />

            <HeadingLevelButton />

            <FontSizeButton />

            <Separator orientation="vertical" className="h-6 bg-neutral-300" />

            {sections[1].map((item) => (
                <ToolbarButton key={item.label} {...item} />
            ))}

            <TextColorButton />

            <HighlightColorButton />

            <Separator orientation="vertical" className="h-6 bg-neutral-300" />

            <LinkButton />

            <ImageButton />

            <AlignButton />

            <LineHeightButton />

            <ListButton />

            {sections[2].map((item) => (
                <ToolbarButton key={item.label} {...item} />
            ))}



        </div>
    );
}

export default Toolbar;