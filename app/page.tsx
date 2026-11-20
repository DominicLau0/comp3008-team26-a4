"use client"
import { useEffect, useState } from "react"

import Image from "next/image";
import logo from '/public/carleton-logo.png'
import { Button } from "@/components/ui/button"

import { FaRegTrashAlt } from "react-icons/fa";

import { InfoIcon } from "lucide-react"

import { Label } from "@/components/ui/label"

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
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog"

import { AlertTriangleIcon } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

import { Field, FieldLabel, FieldGroup } from "@/components/ui/field"

import { Input } from "@/components/ui/input"
 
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
    { label: "Window", value: "window" },
    { label: "Armrest", value: "armrest" },
    { label: "Power Outlet", value: "poweroutlet" },
]

const capacity = [
    { label: "All Spaces (not seats)", value: "all" },
    { label: "Single Study", value: "single" },
    { label: "Group Study", value: "group" },
]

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

interface BookedRoom {
    id: string;
    created_at: Date;
    room_number: string;
    start_time: Date;
    end_time: Date;
} 

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function Home() {
    const [open, setOpen] = useState(false)
    const [date, setDate] = useState<Date | undefined>(undefined)

    const [roomList, setRoomList] = useState<Room[]>()
    const [bookedRoom, setBookedRoom] = useState<BookedRoom[]>()

    function onSelectSlot(room: Room, time: string){

    }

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

        const fetchBookedRooms = async () => {
            const { data, error } = await supabase
                .from("userBookedRoom")
                .select("*")

            if (error) {
                console.error("Could not pull booked room data from database:", error)
                return
            }

            if (data) {
                setBookedRoom(data)
            }
        }
        fetchRooms()
        fetchBookedRooms()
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
                <Dialog>
                    <form>
                        <DialogTrigger render={<Button>Submit</Button>} />
                        <DialogContent className="sm:max-w-sm">
                            <DialogHeader>
                                <DialogTitle>Confirm Booking</DialogTitle>
                                <DialogDescription>
                                    Library Study Rooms: Terms & Conditions

                                    <br></br>
                                    <br></br>
                                    By booking this room, I agree:

                                    <br></br>
                                    - To follow the Library Code of Conduct.
                                    <br></br>
                                    - That no more than the number of people indicated in the room capacity are in the room at any time
                                    <br></br>
                                    - To keep conversations or meetings at a modest volume, as study rooms are not soundproof.
                                    <br></br>
                                    - To clear the room when I leave, placing any garbage or recycling in the bins provided.
                                    <br></br>
                                    - Not to leave my personal belongings unattended.
                                    <br></br>
                                    - To cancel any bookings I don’t intend to use. 
                                    <br></br>
                                    <br></br>
                                    The Library is committed to creating and maintaining a safe, positive, and productive learning environment in which all persons treat each other with respect and courtesy. Anyone who refuses to comply with the Code of Conduct may be asked to leave the Library, and may in addition have some or all of their Library privileges revoked.
                                </DialogDescription>
                            </DialogHeader>
                        <FieldGroup>
                            <Field>
                                <Label htmlFor="name-1">Room</Label>
                                <Input id="name-1" name="name" defaultValue="Room Number" />
                            </Field>
                            <Field>
                                <Label htmlFor="username-1">From</Label>
                                <Input id="username-1" name="username" defaultValue="From Time" />
                            </Field>
                            <Field>
                                <Label htmlFor="username-1">To</Label>
                                <Input id="username-1" name="username" defaultValue="To Time" />
                            </Field>
                        </FieldGroup>
                        <DialogFooter>
                            <DialogClose render={<Button variant="outline">Cancel</Button>} />
                            <Button type="submit">Confirm Booking</Button>
                        </DialogFooter>
                        </DialogContent>
                    </form>
                </Dialog>
                <Button className="bg-red-300 hover:bg-red-400" variant="outline"><FaRegTrashAlt/></Button>
            </div>
            <TimeTable rooms={roomList} onSelectSlot={onSelectSlot}/>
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
