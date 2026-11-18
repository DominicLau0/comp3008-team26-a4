"use client"
import { useEffect, useState } from "react"

import Image from "next/image";
import logo from '/public/carleton-logo.png'
import { Button } from "@/components/ui/button"

import { FaRegTrashAlt } from "react-icons/fa";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { Field, FieldLabel } from "@/components/ui/field"
 
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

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
  { label: "Select a fruit", value: null },
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
]

const capacity = [
  { label: "All Spaces (not seats)", value: null },
  { label: "Single Study", value: "single" },
  { label: "Group Study", value: "group" },
]

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function Home() {
    const [open, setOpen] = useState(false)
    const [date, setDate] = useState<Date | undefined>(undefined)

    useEffect(()=>{
        setDate(new Date())
    }, [])

    const formattedDate = date
        ? `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()} ${date.getFullYear()}`
        : "Select a date"

    return (
        <>
            <div className="flex items-center gap-4 p-4">
                <Image src={logo} className="w-40 h-auto" alt="Carleton University Logo"/>
                <p className="text-2xl">MacOdrum Library</p>
            </div>
            <div className="flex flex-wrap items-center py-3 px-4 gap-y-3">
                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="text-xl whitespace-nowrap">Location</p>
                    <Select items={location}>
                        <SelectTrigger className="w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Location</SelectLabel>
                                {location.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="text-xl whitespace-nowrap">Category</p>
                    <Select items={category}>
                        <SelectTrigger className="w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Category</SelectLabel>
                                {category.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="text-xl whitespace-nowrap">Amenities</p>
                    <Select items={amenities}>
                        <SelectTrigger className="w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Amenities</SelectLabel>
                                {amenities.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex-1 flex items-center justify-center gap-3">
                    <p className="text-xl whitespace-nowrap">Capacity</p>
                    <Select items={capacity}>
                        <SelectTrigger className="w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Capacity</SelectLabel>
                                {capacity.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <p className="font-bold text-xl">{formattedDate}</p>
            <div className="flex bg-red-500">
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
        </>
    );
}
