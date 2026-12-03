"use client"
import { useEffect, useMemo, useState } from "react"

import Image from "next/image";
import logo from '/public/carleton-logo.png'
import { Button } from "@/components/ui/button"

import { FaRegTrashAlt } from "react-icons/fa";

import { InfoIcon, CalendarDays } from "lucide-react"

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
    //{ label: "New Sun Joy Maclaren Adaptive Technology Centre", value: "maclaren" },
    //{ label: "Future Learning Lab", value: "future" },
    //{ label: "View All Locations", value: "all" },
]

const category = [
    { label: "Show All", value: "showall" },
    { label: "Silent Floor (Floor 3 or 5)", value: "silent" },
    { label: "Conversational Floor (Floor 2 or 4)", value: "conversational" },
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

const available_time = ["7:00am", "8:00am", "9:00am", "10:00am", "11:00am", "12:00pm",
                        "1:00pm", "2:00pm", "3:00pm", "4:00pm", "5:00pm",
                        "6:00pm","7:00pm", "8:00pm", "9:00pm", "10:00pm"]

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
    created_at: Date | string;
    room_number: string;
    start_time: Date | string;
    end_time: Date | string;
}

interface SelectedBooking {
    room: Room;
    times: string[];
}

const MAX_HOURS = 3;

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function Home() {
    const [open, setOpen] = useState(false)
    const [date, setDate] = useState<Date | undefined>(undefined)

    const [roomList, setRoomList] = useState<Room[]>()
    const [bookedRooms, setBookedRooms] = useState<BookedRoom[]>()
    const [userBookedRooms, setUserBookedRooms] = useState<BookedRoom[]>()

    const [selection, setSelection] = useState<SelectedBooking | null>(null);

    const fromTime = selection ? selection.times[0] : "";

    const [dialogOpen, setDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [selectedLocation, setSelectedLocation] = useState("library")
    const [selectedCategory, setSelectedCategory] = useState("showall")
    const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
    const [selectedCapacity, setSelectedCapacity] = useState("all")

    const [bookingMessage, setBookingMessage] = useState<string | null>(null);

    // Compute the from and to time
    const toTime = (() => {
        if (!selection){
            return "";
        }

        // Get the time of the last slot
        const lastSlot = selection.times[selection.times.length - 1];

        // Get the index of the last time slot
        const lastIndex = available_time.indexOf(lastSlot);

        // Return the next time
        return lastIndex < available_time.length - 1
            ? available_time[lastIndex + 1]
            : "11:00pm";
    })();

    //Filter room based on criteria
    const filteredRooms = useMemo(() => {
        if(!roomList){
            return [];
        }

        return roomList.filter((room) => {
            const matchesLocation = selectedLocation === "all" || room.location?.toLowerCase().includes(selectedLocation.toLowerCase());

            const matchesCategory = selectedCategory === "showall" || room.category?.toLowerCase().includes(selectedCategory.toLowerCase());

            const matchesAmenities = selectedAmenities.every((amenity) => {
                if (amenity === "window"){
                    return room.has_window;
                }
                if (amenity === "armrest"){
                    return room.has_armrests;
                }
                if (amenity === "poweroutlet"){
                    return room.has_power;
                }

                return true;
            });
            const matchesCapacity = selectedCapacity === "all" || room.capacity?.toLowerCase().includes(selectedCapacity.toLowerCase());

            return matchesLocation && matchesCategory && matchesAmenities && matchesCapacity;
        });
    }, [roomList, selectedLocation, selectedCategory, selectedAmenities, selectedCapacity]);

    // We trigger this function every time the user selects a slot
    // We cover 4 different scenarios
    function onSelectSlot(room: Room, time: string) {
        setSelection((prev) => {
            // Only display the currently selected slot if:
            // - It's user's first click
            // OR
            // - switched to a different room
            if (!prev || prev.room.id !== room.id) {
                return { room, times: [time] };
            }

            // If the user clicks on an already selected time slot, we unselect it
            // If the user unselect the middle slot of a 3 hour block, trim everything from that slot onward. (Basically preventing split bookings)
            if (prev.times.includes(time)) {
                const position = prev.times.indexOf(time);

                // Removing the first element if clicked it, otherwise trim the tails
                const remaining = position === 0 ? prev.times.slice(1) : prev.times.slice(0, position);

                // Basically if only one slot was selected, we return [] so we instead return null
                return remaining.length > 0 ? { room, times: remaining } : null;
            }

            // Clicking an adjacent slot in the same room.
            // We basically first verify that it's adjacent
            // Then we basically check for 3 hour limit
            const clickedIdx = available_time.indexOf(time);
            const selectedIndices = prev.times.map((t) => available_time.indexOf(t)); // basically we calculate each time stamp into indices

            // Find min and max of indices in the array
            const minIdx = available_time.indexOf(prev.times[0]);
            const maxIdx = available_time.indexOf(prev.times[prev.times.length - 1]);

            if (prev.times.length < MAX_HOURS) {
                // If clicked directly to the left, we put it at the front
                if (clickedIdx === minIdx - 1) {
                    return { room, times: [time, ...prev.times] };
                }
                // If clicked directly to the right, we put it at the end
                if (clickedIdx === maxIdx + 1) {
                    return { room, times: [...prev.times, time] };
                }
            }

            // If user clicks on non-adjacent slots or already at max duration, then start fresh at clicked slot
            return { room, times: [time] };
        });
    }

    async function submitTime(e: React.FormEvent) {
        e.preventDefault();

        if (!selection || !date) {
            return;
        }

        setIsSubmitting(true);
        setBookingMessage(null);

        const bookedRoom = selection.room.room_number;
        const bookedFrom = fromTime;
        const bookedTo = toTime;
        const bookedDate = formattedDate;

        try {
            const startTime = convertTimeStamp(date, fromTime).toISOString();
            const endTime = convertTimeStamp(date, toTime).toISOString();

            const { data, error } = await supabase
                .from("userBookedRoom")
                .insert({
                    room_number: bookedRoom,
                    start_time: startTime,
                    end_time: endTime,
                })
                .select()
                .single();

            if (error || !data) {
                console.error("Failed to book room:", error);
                return;
            }

            // Update the user's bookings
            setUserBookedRooms((prev) => [...(prev ?? []), data]);

            // Close the confirmation popup
            setDialogOpen(false);

            // Display success message
            setBookingMessage(
                `Room ${bookedRoom} has been successfully booked for ${bookedDate}, ${bookedFrom} - ${bookedTo}.`
            );

            // Clear the current selection
            setSelection(null);

        } catch (error) {
            console.error("Booking failed:", error);
        } finally {
            setIsSubmitting(false);
        }
    }

    // Convert time (12:00am or 4:00pm to ISO date)
    function convertTimeStamp(date: Date, time: string): Date {
        // Extract the period (am vs pm)
        const period = time.slice(-2).toLowerCase();

        // Extract the hour and minute
        const [hourString, minuteString] = time.slice(0, -2).split(":");

        // Convert string to int
        let hour = parseInt(hourString, 10);
        const minute = parseInt(minuteString, 10);

        // Convert to 24 hour format
        if (period === "pm" && hour !== 12){
            hour += 12;
        }
        if (period === "am" && hour === 12){
            hour = 0;
        }

        // Set hour and minute to date
        const result = new Date(date);
        result.setHours(hour, minute, 0, 0);

        return result;
    }

    useEffect(()=>{
        setDate(new Date())

        // Fetch all the rooms from supabase to this application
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
                setSelection(null);
            }
        }

        // Fetch all the booked rooms from supabase
        const fetchBookedRooms = async () => {
            const { data, error } = await supabase
                .from("userBookedRoom")
                .select("*")

            if (error) {
                console.error("Could not pull booked room data from database:", error)
                return
            }

            if (data) {
                setBookedRooms(data)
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
                <Image src={logo} className="w-25 h-auto" alt="Carleton University Logo"/>
                <p className="text-2xl">MacOdrum Library</p>
            </div>
            <div className="flex flex-wrap items-center my-3">
                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="font-bold text-xl whitespace-nowrap">Location</p>
                    <NativeSelect value={selectedLocation}
                        onChange={(e) => {
                            setSelectedLocation(e.target.value);
                            setSelection(null);
                        }}>
                        {location.map((item) => (
                            <NativeSelectOption key={item.value} value={item.value}>
                                {item.label}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="font-bold text-xl whitespace-nowrap">Category</p>
                    <NativeSelect onChange={(e) => {
                        setSelectedCategory(e.target.value);
                        setSelection(null);
                    }}>
                        {category.map((item) => (
                            <NativeSelectOption key={item.value} value={item.value}>
                                {item.label}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="font-bold text-xl whitespace-nowrap">
                        Amenities
                    </p>

                    <Popover>
                        <PopoverTrigger
                            render={
                                <Button variant="outline" className="w-full justify-between font-normal">
                                    {selectedAmenities.length === 0 ? "All Amenities" : `${selectedAmenities.length} Selected`}
                                </Button>
                            }
                        />

                        <PopoverContent align="start" className="w-56 p-3">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold text-sm">
                                        Select Amenities
                                    </p>

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setSelectedAmenities([]);
                                            setSelection(null);
                                        }}
                                    >
                                        Clear
                                    </Button>
                                </div>

                                {amenities.map((item) => (
                                    <label
                                        key={item.value}
                                        className="flex items-center gap-2 text-sm cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedAmenities.includes(item.value)}
                                            onChange={(e) => {
                                                const checked = e.target.checked;

                                                setSelectedAmenities((prev) =>
                                                    checked
                                                        ? [...prev, item.value]
                                                        : prev.filter(
                                                            (value) => value !== item.value
                                                        )
                                                );

                                                setSelection(null);
                                            }}
                                            className="h-4 w-4 accent-primary"
                                        />

                                        {item.label}
                                    </label>
                                ))}

                            </div>
                        </PopoverContent>
                    </Popover>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="font-bold text-xl whitespace-nowrap">Capacity</p>
                    <NativeSelect value={selectedCapacity}
                        onChange={(e) => {
                            setSelectedCapacity(e.target.value);
                            setSelection(null);
                        }}>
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
            <div className="flex w-full items-center gap-2">
                <Field className="w-auto">
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger render={<Button id="date" className="justify-start font-normal"><CalendarDays/>Select Date</Button>} />
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={date}
                            defaultMonth={date}
                            captionLayout="dropdown"
                            onSelect={(date) => {
                                setDate(date)
                                setSelection(null)
                                setOpen(false)
                            }}
                        />
                        </PopoverContent>
                    </Popover>
                </Field>
                <div className="ml-auto flex items-center gap-2">
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger render={<Button disabled={!selection}>Submit Booking</Button>} />
                        <DialogContent className="sm:max-w-sm">
                            <form onSubmit={submitTime}>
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
                                        <br></br>
                                        <br></br>
                                    </DialogDescription>
                                </DialogHeader>
                                <FieldGroup>
                                    <Field>
                                        <Label htmlFor="name-1">Room</Label>
                                        <Input id="name-1" name="name" value={selection?.room.room_number ?? ""} disabled/>
                                    </Field>
                                    <Field>
                                        <Label htmlFor="username-1">From</Label>
                                        <Input id="username-1" name="username" value={fromTime} disabled/>
                                    </Field>
                                    <Field>
                                        <Label htmlFor="username-1">To</Label>
                                        <Input id="username-1" name="username" value={toTime} disabled/>
                                    </Field>
                                </FieldGroup>
                                <DialogFooter>
                                    <DialogClose render={<Button variant="outline">Cancel</Button>} />
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? "Booking..." : "Confirm Booking"}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                    <Button className="bg-red-300 hover:bg-red-400" onClick={() => setSelection(null)} variant="outline"><FaRegTrashAlt/>Clear Selected Booking</Button>
                </div>
            </div>
            {bookingMessage && (
                <Alert className="my-3 border-green-200 bg-green-50 text-green-900">
                    <AlertTitle>Booking Confirmed!</AlertTitle>
                    <AlertDescription>
                        {bookingMessage}
                    </AlertDescription>
                </Alert>
            )}
            <TimeTable
                rooms={filteredRooms}
                bookedRooms={bookedRooms}
                userBookedRooms={userBookedRooms}
                selectedDate={date}
                selection={selection}
                onSelectSlot={onSelectSlot}
                convertTimeStamp={convertTimeStamp}
            />
            <div className="flex items-center justify-center gap-6 font-medium">
                <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-green-500 inline-block" />
                        Available
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-amber-500 inline-block" />
                        Selected Booking
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-red-500 inline-block" />
                        Unavailable
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-purple-500 inline-block" />
                        Your Booked Room
                </div>
            </div>
            {selection && date && (
                <p className="my-4 text-center text-lg font-medium">
                    Room {selection.room.room_number}: {fromTime}-{toTime} {formattedDate}
                </p>
            )}
        </div>
    );
}
