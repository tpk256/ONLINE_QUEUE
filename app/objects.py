from fastapi import WebSocket
from typing import Optional

from jwt_util import get_payload_from_access_token


class Subscriber:

    connection: WebSocket
    name: str | None = None
    temp_id: int
    is_admin: bool

    def __init__(
            self,
            conn: WebSocket,
            data: dict,
            jwt_data: dict
    ):


        self.connection = conn
        self.is_admin = jwt_data.get("is_admin")
        self.name = data.get("name")
        self.temp_id = id(self)

    async def send_message(self, data: dict):
        await self.connection.send_json(data)






class Queue:
    def __init__(self):
        self.que: list[Subscriber] = []
        self.current_sub: Optional[Subscriber] = None

    def add_sub(self, sub: Subscriber):
        self.que.append(sub)
        if self.current_sub is None:
            self.current_sub = sub


    def remove_sub(self, sub: Subscriber) -> bool:
        if sub not in self.que:
            return False

        if self.current_sub == sub:
            if len(self.que) == 1:

                self.current_sub = None
            else:
                self.current_sub = self.que[ (self.que.index(sub) + 1) % len(self.que)]

        self.que.remove(sub)
        return True

    def next_sub(self):
        if self.que:
            self.current_sub = self.que[ (self.que.index(self.current_sub) + 1) % len(self.que)]

    def find_sub_by_temp_id(self, temp_id: int):

        for sub in self.que:
            if sub.temp_id == temp_id:
                return sub
        return None

    @property
    def active_sub(self):
        return self.current_sub

    @active_sub.setter
    def active_sub(self, sub: Subscriber):
        if sub not in self.que:
            return

        self.current_sub = sub



    def get_queue(self) -> dict:

        data_que = {
            # "type_action": "update_queue",
            "queue": [],
            "current_sub": dict()
        }

        for sub in self.que:
            data_que['queue'].append(
                {
                  "name": sub.name,
                  "temp_id": sub.temp_id,
                }

            )


        if self.current_sub:
            data_que['current_sub'].update(
                {
                  "name": self.current_sub.name,
                  "temp_id": self.current_sub.temp_id,
                }
            )


        return data_que


class Room:
    def __init__(self, name):
        self.name = name
        self.queue: Queue = Queue()
        self.subscribers: list[Subscriber] = []


    async def add_sub(self, sub: Subscriber):
        self.subscribers.append(sub)

    async def kick_sub_from_queue(self, temp_id: int):
        temp_sub = self.queue.find_sub_by_temp_id(temp_id)
        if not temp_sub:
            return

        if self.queue.remove_sub(temp_sub): # Если чел был в очереди то нужно всех уведомить
            await self._updated_queue()

    async def set_active_sub_queue(self, temp_id: int):
        temp_sub = self.queue.find_sub_by_temp_id(temp_id)
        if not temp_sub:
            return

        if self.queue.active_sub is temp_sub:
            return

        self.queue.active_sub = temp_sub
        await self._updated_queue()

    async def change_order_queue(self, temp_id: int, move_to: int):

        sub = self.queue.find_sub_by_temp_id(temp_id)
        if not sub:
            return

        index_sub = self.queue.que.index(sub)
        if move_to == -1 and index_sub > 0:
            self.queue.que[index_sub], self.queue.que[index_sub - 1] = \
                self.queue.que[index_sub - 1], self.queue.que[index_sub]

        elif move_to == 1 and index_sub < len(self.queue.que) - 1:
            self.queue.que[index_sub], self.queue.que[index_sub + 1] = \
                self.queue.que[index_sub + 1], self.queue.que[index_sub]
        else:
            return

        await self._updated_queue()


    async def dispatch_message_by_admin(self, msg: dict, sub: Subscriber=None):
        type_action = msg.get("type_action", None)
        if not type_action:
            return
        temp_id: int | None = msg.get("temp_id", None)

        match type_action:

            case "get_queue":  # получаем состояние очереди
                data_queue = {
                    "state_queue": self.queue.get_queue()
                }

                data_queue.update({"type_action": "init_queue"})

                await sub.send_message(
                    data_queue
                )
            case "kick_sub_queue":  # кикаем из очереди
                await self.kick_sub_from_queue(temp_id)

            case "set_active_sub_queue":  # выбираем кто щас активный
                await self.set_active_sub_queue(temp_id)
            case "change_order_queue":  # меняем порядок в очереди
                # сделаем по простому а именно просто передадим нужный порядок
                move_to = msg.get("move_to")
                await self.change_order_queue(temp_id, move_to)

            case "next":  # передаем активность следующему юзеру
                self.queue.next_sub()
                await self._updated_queue()

    async def notify_all(self, msg: dict):
        for sub in self.subscribers:
            await sub.send_message(msg)

    async def _updated_queue(self):
        msg: dict = {"state_queue": self.queue.get_queue()}
        msg.update(
            {"type_action": "update_queue"}
        )
        await self.notify_all(msg)

    async def dispatch_message_by_user(self, msg: dict, sub: Subscriber=None):
        type_action = msg.get("type_action", None)
        if not type_action:
            return

        match type_action:
            case "get_queue": # получаем состояние очереди
                data_queue = {
                    "state_queue": self.queue.get_queue()
                }

                data_queue.update({"type_action": "init_queue"})

                await sub.send_message(
                    data_queue
                )


            case "join_to_queue":
                # 1)присоединяемся к очереди
                # 2)Уведомляем всех ПОДПИСЧИКОВ КОМНАТЫ что подключился новый чел в очередь
                self.queue.add_sub(sub)
                await self._updated_queue()



            case "leave_from_queue":
                # покидаем очередь
                # 1)Отключаем от очереди
                # 2)Уведомляем всех ПОДПИСЧИКОВ КОМНАТЫ что чел отключился
                self.queue.remove_sub(sub)
                await self._updated_queue()


            case "next": # передаем активность следующему юзеру
                if sub is self.queue.active_sub:    #  Важный момент что действие некст доступно активному юзеру
                    self.queue.next_sub()
                    await self._updated_queue()


    async def leave_from_room(self, sub: Subscriber):
        self.queue.remove_sub(sub)
        self.subscribers.remove(sub)

        await self._updated_queue()

        await sub.connection.close()






