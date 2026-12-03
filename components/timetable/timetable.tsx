"use client"

import { useState, useMemo, Fragment } from "react"

import { FaAngleDown } from "react-icons/fa";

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

interface Room {
    id: string;
    room_number: string;
    capacity: string;
    location: string;
    category: string;
    has_window: boolean;
    has_armrests: boolean;
    has_power: boolean;
    floor: Number;
    capacity_number: string;
}

// Need to add string as an option since supabase returns ISO date strings not as a Date object 
interface BookedRoom {
    id: string;
    created_at: Date | string;
    room_number: string;
    start_time: Date | string;
    end_time: Date | string;
}

interface SelectedBooking {
    room: Room;
    times: string[];
}

interface TableData{
    rooms?: Room[];
    bookedRooms?: BookedRoom[];
    userBookedRooms?: BookedRoom[];
    selectedDate?: Date;
    selection: SelectedBooking | null;
    onSelectSlot: (room: Room, time: string) => void;
    convertTimeStamp: (date: Date, time: string) => Date;
}

const available_time = ["7:00am", "8:00am", "9:00am", "10:00am", "11:00am", "12:00pm", "1:00pm", "2:00pm", "3:00pm", "4:00pm", "5:00pm", "6:00pm", "7:00pm", "8:00pm", "9:00pm", "10:00pm"]

export function TimeTable({rooms = [], bookedRooms = [], userBookedRooms = [], selectedDate, selection, onSelectSlot, convertTimeStamp}: TableData) {
    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})

    const toggleGroup = (category: string) => {
        setOpenGroups((prev) => ({
        ...prev,
        [category]: !(prev[category] ?? true),
        }))
    }

    // Group data into categories (Silent floor vs conversational floor)
    const groupedRooms = useMemo(() => {
        return Object.groupBy(
            rooms,
            (room) => room.category || "Other Spaces"
        );
    }, [rooms]);

    // Check if a specific 1-hour room slot overlaps with any existing booking
    const isSlotBooked = (roomNumber: string, time: string): boolean => {
        if(!selectedDate){
            return false;
        }

        const slotStart = convertTimeStamp(selectedDate, time).getTime();
        const slotEnd = slotStart + 60 * 60 * 1000; // 1 hour in ms

        return bookedRooms.some((booking) => {
            if (booking.room_number !== roomNumber){
                return false;
            }

            const bookingStart = new Date(booking.start_time).getTime();
            const bookingEnd = new Date(booking.end_time).getTime();

            return slotStart < bookingEnd && slotEnd > bookingStart;
        });
    };

    // Check if a specific 1-hour room slot overlaps with any existing booking
    const userCurrentlyBookedRoom = (roomNumber: string, time: string): boolean => {
        if(!selectedDate){
            return false;
        }

        const slotStart = convertTimeStamp(selectedDate, time).getTime();
        const slotEnd = slotStart + 60 * 60 * 1000; // 1 hour in ms

        return userBookedRooms.some((booking) => {
            if (booking.room_number !== roomNumber){
                return false;
            }

            const bookingStart = new Date(booking.start_time).getTime();
            const bookingEnd = new Date(booking.end_time).getTime();

            return slotStart < bookingEnd && slotEnd > bookingStart;
        });
    };

    return(
        <div className="my-4 h-120 overflow-auto rounded-md bg-white">
            <table className="w-full text-sm">
                <TableHeader className="sticky top-0 z-20 bg-slate-50">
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
                        Object.entries(groupedRooms).map(([category, floorRooms]) => {
                            const isGroupOpen = openGroups[category] ?? true

                            return(
                                <Fragment key={category}>
                                    <TableRow>
                                        <TableCell colSpan={available_time.length + 1} className="p-0">
                                        <button
                                            type="button"
                                            onClick={() => toggleGroup(category)}
                                            className="flex w-full items-center py-3 text-left font-bold"
                                        >
                                            <span className="sticky left-4 inline-flex items-center gap-2">
                                            <FaAngleDown
                                                className={`transition-transform duration-200 ${
                                                isGroupOpen ? "rotate-0" : "-rotate-90"
                                                }`}
                                            />
                                            {category}
                                            </span>
                                        </button>
                                        </TableCell>
                                    </TableRow>
                                    {isGroupOpen &&
                                        floorRooms?.map((room) => (
                                            <TableRow key={room.id}>
                                                <TableCell className="sticky left-0 z-10 border-r bg-white font-medium">
                                                    <div>{room.room_number}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        Capacity: {room.capacity_number}
                                                    </div>
                                                </TableCell>
                                            
                                                {available_time.map((time) => {
                                                    const isBooked = isSlotBooked(room.room_number, time);
                                                    const allUserCurrentlyBookedRoom = userCurrentlyBookedRoom(room.room_number, time)
                                                    const isSelected = !isBooked && selection?.room.id === room.id && selection.times.includes(time);

                                                    return (
                                                        <TableCell key={time} className="border-r p-1 last:border-r-0">
                                                            <button
                                                                type="button"
                                                                disabled={isBooked}
                                                                onClick={() => onSelectSlot(room, time)}
                                                                className={`h-10 w-full rounded transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                                                                    isBooked ? "bg-red-500 cursor-not-allowed" : allUserCurrentlyBookedRoom? "bg-purple-400 hover:bg-purple-500": isSelected? "bg-amber-400 hover:bg-amber-500" : "bg-green-300 hover:bg-green-500"
                                                                }`}
                                                            />
                                                        </TableCell>
                                                )})}
                                            </TableRow>
                                        ))
                                    }
                                </Fragment>
                            )
                        }))}
                </TableBody>
            </table>
        </div>
    )
}