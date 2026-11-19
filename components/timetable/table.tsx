"use client"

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

export interface Room {
  id: string;
  roomNumber: string;
  capacity: number;
  floorGroup: string;
}

interface TableData{
    rooms?: Room[];
}

const available_time = ["7:00am", "8:00am", "9:00am", "10:00am", "11:00am", "12:00pm", "1:00pm", "2:00pm", "3:00pm", "4:00pm", "5:00pm", "6:00pm", "7:00pm", "8:00pm", "9:00pm", "10:00pm"]

export function Table({rooms = []}: TableData) {
    return(
        <>
            <div className="flex font-bold bg-white rounded-md my-2 p-4">
                <div className="font-bold bg-white rounded-md my-2 p-4">Space</div>
                    {available_time.map((time) => (
                    <div key={time}>
                        <p>{time}</p>
                    </div>
                ))}
            </div>
            <ScrollArea className="h-120 bg-white rounded-md border">
                <Card className="bg-gray-300 mx-auto">
                    <CardContent>
                        <Collapsible defaultOpen className="rounded-md data-open:bg-muted">
                            <CollapsibleTrigger render={
                                <Button variant="ghost" className="w-full font-bold">Silent Floor (Floor 3 or 5)
                                    <FaAngleDown className="ml-auto group-data-panel-open/button:rotate-180" />
                                </Button>
                            } />
                            <CollapsibleContent className="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm">
                                {rooms.map((room) => (
                                    <div className="w-full bg-white rounded-md p-4" key={room.id}>
                                        <p>{room.roomNumber + " (Capacity: " + room.capacity + ")"}</p>
                                    </div>
                                ))}
                            </CollapsibleContent>
                        </Collapsible>
                    </CardContent>
                </Card>
                <Card className="bg-gray-300 mx-auto">
                    <CardContent>
                        <Collapsible defaultOpen className="rounded-md data-open:bg-muted">
                            <CollapsibleTrigger render={
                                <Button variant="ghost" className="w-full font-bold">Conversational Floor (Floor 2 or 4)
                                    <FaAngleDown className="ml-auto group-data-panel-open/button:rotate-180" />
                                </Button>
                            } />
                            <CollapsibleContent className="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm">
                                {rooms.map((room) => (
                                    <div className="bg-white rounded-md p-4" key={room.id}>
                                        <p>{room.roomNumber + " (Capacity: " + room.capacity + ")"}</p>
                                    </div>
                                ))}
                            </CollapsibleContent>
                        </Collapsible>
                    </CardContent>
                </Card>
            </ScrollArea>
        </>
    )
}