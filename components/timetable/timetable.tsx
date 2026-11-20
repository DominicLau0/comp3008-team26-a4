"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

import { FaAngleDown } from "react-icons/fa";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export interface Room {
  id: string;
  roomNumber: string;
  capacity: number;
  floorGroup: string;
}

interface TableData{
    rooms?: Room[];
    selectedSlot: (room: Room, time: string) => void;
}

const available_time = ["7:00am", "8:00am", "9:00am", "10:00am", "11:00am", "12:00pm", "1:00pm", "2:00pm", "3:00pm", "4:00pm", "5:00pm", "6:00pm", "7:00pm", "8:00pm", "9:00pm", "10:00pm"]

export function TimeTable({rooms = [], onSelectSlot}: TableData) {
    const [isOpen, setIsOpen] = useState(true);

    const groupedRooms = useMemo(() => {
        return Object.groupBy(
            rooms,
            (room) => room.floorGroup || "Other Spaces"
        );
    }, [rooms]);

    return(
        <div className="h-120 overflow-auto rounded-md bg-white">
            <table>
                <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                        <TableHead className="sticky left-0 z-20 min-w-[200px] border-r bg-slate-50 font-bold">
                            Space
                        </TableHead>
                        {available_time.map((time) => (
                            <TableHead
                                key={time}
                                className="border-r text-center font-bold last:border-r-0"
                                >
                                {time}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rooms.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={available_time.length + 1}
                                className="h-24 text-center"
                            >
                            No rooms available.
                            </TableCell>
                        </TableRow>
                    ) : (
                        Object.entries(groupedRooms).map(([floorGroup, floorRooms]) => (
                            <>
                            <TableRow>
                                <TableCell colSpan={available_time.length + 1} className="p-0">
                                <button
                                    onClick={() => setIsOpen((prev) => !prev)}
                                    aria-expanded={isOpen}
                                    className="flex w-full items-center py-3 text-left font-bold"
                                >
                                    {/* Pinned left so the floor label stays visible during horizontal scroll */}
                                    <span className="sticky left-4 inline-flex items-center gap-2">
                                    <FaAngleDown
                                        className={`transition-transform duration-200 ${
                                        isOpen ? "rotate-0" : "-rotate-90"
                                        }`}
                                    />
                                    {floorGroup}
                                    <span className="text-xs font-normal text-muted-foreground">
                                        (rooms)
                                    </span>
                                    </span>
                                </button>
                                </TableCell>
                            </TableRow>
                            {isOpen &&
                                rooms.map((room) => (
                                    <TableRow>
                                      <TableCell className="sticky left-0 z-10 border-r bg-white font-medium">
                                        <div>{room.roomNumber}</div>
                                        <div className="text-xs text-muted-foreground">
                                          Capacity: {room.capacity}
                                        </div>
                                      </TableCell>
                                
                                      {available_time.map((time) => (
                                        <TableCell key={time} className="border-r p-1 last:border-r-0">
                                          <button
                                            type="button"
                                            onClick={() => onSelectSlot?.(room, time)}
                                            aria-label={`Book ${room.roomNumber} at ${time}`}
                                            className="h-10 w-full rounded bg-emerald-100 transition-colors hover:bg-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                          />
                                        </TableCell>
                                      ))}
                                    </TableRow>
                            ))}
                            </>
                        ))
                    )}
                </TableBody>
            </table>
        </div>
    )
}