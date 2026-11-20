"use client"
import { useEffect, useState } from "react"

import Image from "next/image";
import logo from '/public/carleton-logo.png'
import { Button } from "@/components/ui/button"

import { FaRegTrashAlt } from "react-icons/fa";

import { InfoIcon } from "lucide-react"

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"

import { supabase } from '@/lib/client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { AlertTriangleIcon } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

import { Field, FieldLabel } from "@/components/ui/field"
 
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

import { TimeTable } from "@/components/timetable/timetable"

const location = [
  { label: "Library Study Rooms", value: "library" },
  { label: "New Sun Joy Maclaren Adaptive Technology Centre", value: "maclaren" },
  { label: "Future Learning Lab", value: "future" },
  { label: "View All Locations", value: "all" },
]

const category = [
  { label: "Accessible Study Rooms", value: "accessible" },
  { label: "Show All", value: "showall" },
]

const amenities = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
]

const capacity = [
  { label: "All Spaces (not seats)", value: "all" },
  { label: "Single Study", value: "single" },
  { label: "Group Study", value: "group" },
]

export interface Room {
  id: string;
  roomNumber: string;
  capacity: number;
  floorGroup: string;
}

const rooms: Room[] = [
    { id: "1", roomNumber: "324A", capacity: 6, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "2", roomNumber: "324B", capacity: 6, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "3", roomNumber: "324C", capacity: 6, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "4", roomNumber: "324D", capacity: 6, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "5", roomNumber: "504", capacity: 6, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "6", roomNumber: "505", capacity: 6, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "7", roomNumber: "561", capacity: 4, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "8", roomNumber: "561", capacity: 4, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "9", roomNumber: "561", capacity: 4, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "10", roomNumber: "561", capacity: 4, floorGroup: "Silent Floor (Floor 3 or 5)" },
    { id: "11", roomNumber: "561", capacity: 4, floorGroup: "Silent Floor (Floor 3 or 5)" },
]

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function Home() {
    const [open, setOpen] = useState(false)
    const [date, setDate] = useState<Date | undefined>(undefined)
    const [roomList, setRoomList] = useState<Room[]>(rooms)

    useEffect(()=>{
        setDate(new Date())

        const fetchRooms = async () => {
            const { data, error } = await supabase
                .from("room")
                .select("*")

            if (error) {
                console.error("Could not pull room data from database:", error)
                return
            }

            if (data) {
                setRoomList(data)
            }
        }
        fetchRooms()
    }, [])

    const formattedDate = date
        ? `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
        : "Select a date"

    return (
        <div className="mx-10">
            <div className="flex items-center gap-4 my-1">
                <Image src={logo} className="w-30 h-auto" alt="Carleton University Logo"/>
                <p className="text-2xl">MacOdrum Library</p>
            </div>
            <div className="flex flex-wrap items-center my-3">
                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="font-bold text-xl whitespace-nowrap">Location</p>
                    <NativeSelect>
                        {location.map((item) => (
                            <NativeSelectOption key={item.value} value={item.value}>
                                {item.label}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="font-bold text-xl whitespace-nowrap">Category</p>
                    <NativeSelect>
                        {category.map((item) => (
                            <NativeSelectOption key={item.value} value={item.value}>
                                {item.label}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="font-bold text-xl whitespace-nowrap">Amenities</p>
                    <NativeSelect>
                        {amenities.map((item) => (
                            <NativeSelectOption key={item.value} value={item.value}>
                                {item.label}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="font-bold text-xl whitespace-nowrap">Capacity</p>
                    <NativeSelect>
                        {capacity.map((item) => (
                            <NativeSelectOption key={item.value} value={item.value}>
                                {item.label}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                </div>
            </div>
            <Alert>
                <InfoIcon />
                <AlertTitle>Booking information</AlertTitle>
                <AlertDescription>
                    All rooms have whiteboards on the wall. Rooms are not sound-proofed.

                    Select multiple adjacent squares to extend booking length to a maximum of 3 hours.
                </AlertDescription>
            </Alert>
            <Alert className="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
                <AlertTriangleIcon />
                <AlertTitle>Important Booking Confirmation Note</AlertTitle>
                <AlertDescription>
                    If you do not receive a confirmation email after booking, it has likely gone to a cunet.carleton.ca email address instead of a cmail.carleton.ca address. If you need to cancel your booking, either login to your cunet email or contact LibraryServices@cunet.carleton.ca and ask for your booking to be cancelled.
                </AlertDescription>
            </Alert>
            <p className="font-bold text-xl">{formattedDate}</p>
            <div className="flex">
                <Field className="w-44">
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger render={<Button variant="outline" id="date" className="justify-start font-normal">{date ? date.toLocaleDateString() : "Go To Date"}</Button>} />
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={date}
                            defaultMonth={date}
                            captionLayout="dropdown"
                            onSelect={(date) => {
                                setDate(date)
                                setOpen(false)
                            }}
                        />
                        </PopoverContent>
                    </Popover>
                </Field>
                <Button>Submit</Button>
                <Button className="bg-red-300 hover:bg-red-400" variant="outline"><FaRegTrashAlt/></Button>
            </div>
            <TimeTable rooms={rooms}/>
            <div className="flex items-center justify-center gap-6 font-medium">
                <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#1BBF00] inline-block" />
                    Available
                </div>
                <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#F5B800] inline-block" />
                    Your Booking
                </div>
                <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#C40000] inline-block" />
                    Unavailable/Padding
                </div>
            </div>
        </div>
    );
}
