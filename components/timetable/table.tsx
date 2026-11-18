"use client"

export interface Room {
  id: string;
  roomNumber: string;
  capacity: number;
  floorGroup: string;
}

interface TableData{
    rooms?: Room[];
}

export function Table({rooms = []}: TableData) {
    return(
        <>
            <div className="font-bold bg-white my-2 p-4">Space</div>
            {rooms.map((room) => (
                <div className="bg-white my-2 p-4" key={room.id}>
                    <p>{room.roomNumber}</p>
                </div>
            ))}
        </>
    )
}