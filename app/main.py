import asyncio
from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel


from objects import Subscriber, Room
from jwt_util import get_payload_from_access_token, create_access_token



app = FastAPI()
app.mount("/static", StaticFiles(directory="../static"), name="static")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://mser.store:5255", "http://localhost:5255", "http://localhost:80", "*"],  # адрес фронта
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



room_names = [
    "yellow",
    "red",
    "blue",
    "green",
    "brown",
    "orange"
]


rooms = {
    name: Room(name) for name in room_names
}

class FormAuthAdmin(BaseModel):
    login: str
    password: str
    room: str

class FormAuthUser(BaseModel):
    room: str


admins = {
    "kris": "12345",
    "nk": "12345",
    "nurana": "nurana2000"
}

@app.post("/auth/user/", response_class=JSONResponse)
async def auth_user(form: FormAuthUser):

    if not form.room in room_names:
        return {
            "state": 403,
            "message": "wrong room name"
        }
    data = {
        "is_admin": False,
        "room": form.room
    }
    print(data)
    return {
        'state': 200,
        'jwt': create_access_token(data)
    }

@app.post("/auth/admin/", response_class=JSONResponse)
async def auth_admin(form: FormAuthAdmin):

    if not (form.login in admins and admins[form.login] == form.password and form.room in room_names):
        return {
            "state": 403,
            "message": "wrong password or login or room"
        }
    data = {
        "is_admin": True,
        "room": form.room
    }

    return {
        'state': 200,
        'jwt': create_access_token(data)
    }


@app.websocket("/endpoint")
async def websocket_endpoint(websocket: WebSocket):
    sub = None
    room = None
    try:
        await websocket.accept()
        init_data = await websocket.receive_json()

        jwt_data = get_payload_from_access_token(init_data.get("jwt"))
        if not jwt_data:
            raise ValueError("jwt token is invalid")

        print(init_data)
        sub = Subscriber(websocket, init_data, jwt_data)

        room = rooms.get(jwt_data.get('room'))

        await sub.send_message(
            {
                "type_action": "set_temp_id",
                "temp_id": sub.temp_id
            }

        )

        await room.add_sub(sub)


        while True:
            data = await websocket.receive_json()
            msg = data.get('message', None)
            if not isinstance(msg, dict):
                continue
            if sub.is_admin:
                await room.dispatch_message_by_admin(msg, sub)
            else:
                await room.dispatch_message_by_user(msg, sub)


    except WebSocketDisconnect:
        if room and sub:
            await room.leave_from_room(sub)
        elif sub:
            await sub.connection.close()
    finally:
        await websocket.close()





@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
   return HTMLResponse


