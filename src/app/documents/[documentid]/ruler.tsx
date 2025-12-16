// The Ruler component draws a horizontal “ruler” above the document
// It shows tick marks and two draggable markers (left and right). Dragging those markers updates leftMargin and rightMargin in Liveblocks storage, which keeps margins synced in real time across collaborators

import { useRef, useState } from "react";
import { FaCaretDown } from "react-icons/fa";

// Liveblocks hooks
// useStorage reads shared (real-time) storage values
// useMutation creates a function that can modify Liveblocks storage
import { useStorage, useMutation } from '@liveblocks/react'

// used to draw tick marks across the ruler. 83 markers means ticks at 83 positions (used to draw the small ruler lines).
const markers = Array.from({length:83}, (_,i)=> i)

export const Ruler = () =>{

    // leftMargin and rightMargin read shared values from Liveblocks storage. If not present, default to 56 pixels
    const leftMargin = useStorage((root)=> root.leftMargin) ?? 56;
    const setLeftMargin = useMutation(({storage},position:number)=>{
        storage.set("leftMargin",position);
    },[])

    const rightMargin = useStorage((root)=> root.rightMargin) ?? 56;
    const setRightMargin = useMutation(({storage},position:number)=>{
        storage.set("rightMargin",position);
    },[])

    const [isDraggingLeft, setIsDraggingLeft]=useState(false);
    const [isDraggingRight, setIsDraggingRight]=useState(false);

    // rulerRef stores a reference to the DOM element that contains the ruler so we can get its position/size.
    const rulerRef = useRef<HTMLDivElement>(null);

    // When the user clicks a marker, we set the corresponding isDragging to true. That signals dragging has started.
    const handleLeftMouseDown = ()=>{
        setIsDraggingLeft(true);
    };

    const handleRightMouseDown = ()=>{
        setIsDraggingRight(true);
    };
    
    const handleMouseMove = (e: React.MouseEvent) =>{
        // Only do anything when a drag is in progress and the ruler DOM is present
        if((isDraggingLeft || isDraggingRight) && rulerRef.current)
        {
            // Finds the inner container element that aligns exactly with the 816px wide ruler area
            const container = rulerRef.current?.querySelector("#ruler-container");
            if(container){
                // Gets the container’s position on screen (top/left), needed to calculate mouse position relative to the ruler.
                const containerRect = container.getBoundingClientRect();
                // clientX is the mouse’s x coordinate in the browser window. Subtract container’s left to get cursor position measured from the left edge of the ruler
                const relativeX = e.clientX - containerRect.left;
                // Clamp the relative x between 0 and 816 so we don’t go outside the ruler
                const rawposition = Math.max(0,Math.min(816,relativeX));

                if(isDraggingLeft){
                    // This enforces a minimum width between left and right: left cannot go so far right that remaining space for content is < 100 px
                    const maxLeftPosition = 816 - rightMargin - 100;
                    // So if cursor moves past maxLeftPosition, left is limited to maxLeftPosition.
                    const newLeftPosition = Math.min(rawposition,maxLeftPosition);
                    setLeftMargin(newLeftPosition);
                }
                else if(isDraggingRight){
                    const maxRightPosition = 816 - (leftMargin + 100);
                    const newRightPosition = Math.max(816-rawposition,0);
                    const constrainedRightPosition = Math.min(newRightPosition,maxRightPosition);
                    setRightMargin(constrainedRightPosition);
                }
        
            }
        }
    }
    // On mouse release or leaving the ruler, stop dragging.
    const handleMouseUp = ()=>{
        setIsDraggingLeft(false);
        setIsDraggingRight(false);
    }

    const handleLeftDoubleClick=()=>{
        setLeftMargin(56);
    }

    const handleRightDoubleClick=()=>{
        setRightMargin(56);
    }

    return (
        <div 
        ref={rulerRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-[816px] mx-auto h-6 border-b border-gray-300 flex items-end relative select-none print:hidden">
            <div 
            id="ruler-container"
            className="w-full h-full relative"
            >
                <Marker
                position={leftMargin}
                isLeft={true}
                isDragging={isDraggingLeft}
                onMouseDown={handleLeftMouseDown}
                onDoubleClick={handleLeftDoubleClick}
                />
                <Marker
                position={rightMargin}
                isLeft={false}
                isDragging={isDraggingRight}
                onMouseDown={handleRightMouseDown}
                onDoubleClick={handleRightDoubleClick}
                />
                <div className="absolute inset-x-0 bottom-0 h-full">
                    <div className="relative h-full w-[816px]">
                        {markers.map((marker)=>{
                            const position = (marker * 816) /82;

                            return(
                                <div
                                key={marker}
                                className="absolute bottom-0"
                                style={{left: `${position}px`}}
                                >
                                    {marker % 10 === 0 && (
                                        <>
                                            <div className="absolute bottom-0 w-[1px] h-2 bg-neutral-500"/>
                                            <span className="absolute bottom-2 text-[10px] text-neutral-500 transform -translate-x-1/2">
                                                {marker/10 + 1}
                                            </span>
                                        </>
                                    )}
                                    {marker % 5===0 && marker %10 !==0 && (
                                        <div className="absolute bottom-0 w-[1px] h-1.5 bg-neutral-500"/>
                                    )}
                                    {marker % 5!==0 && (
                                        <div className="absolute bottom-0 w-[1px] h-1 bg-neutral-500"/>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

interface MarkerPops{
    position: number;
    isLeft: boolean;
    isDragging: boolean;
    onMouseDown: () => void;
    onDoubleClick: ()=>void;
};

const Marker = ({position,isLeft,isDragging,onMouseDown,onDoubleClick}: MarkerPops)=>{
    return(
   <div 
   className="absolute top-0 w-4 h-full cursor-ew-resize z-[5] group -ml-2"
   style={{[isLeft? "left":"right"]: `${position}px`}}
   onMouseDown={onMouseDown}
   onDoubleClick={onDoubleClick}
   >
    <FaCaretDown className="absolute left-1/2 top-0 h-full fill-blue-500 transform-x-1/2"/>
  <div className="absolute left-1/2 top-4 transform -translate-x-1/2"
  style={{
    height: "100vh",
    width: "1px",
    transform: "scaleX(0.5)",
    backgroundColor:"#3b72f6" ,
    display: isDragging ? "block":"none"
  }}
  />
   </div>
    )
};