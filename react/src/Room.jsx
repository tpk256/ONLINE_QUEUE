import React, { useState, useRef, useEffect, useCallback } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'





function Kick({ ws, tempId }){

    return <button onClick={()=>{
        ws.current.send(
                JSON.stringify({
                    message: {
                        type_action: "kick_sub_queue",
                        temp_id: tempId
                    }
                })

        );

    }}>
        kick
    </button>;

}


function SetActive({ ws, tempId }){

    return <button onClick={()=>{
        ws.current.send(
                JSON.stringify({
                    message: {
                        type_action: "set_active_sub_queue",
                        temp_id: tempId
                    }
                })

        );

    }}>
        SetActive
    </button>;

}


function MoveTo({ws, tempId, moveTo}){

        let m_char = "↓";

        if (moveTo < 0){
            m_char = "↑";
        }
        return <button onClick={()=>{
                ws.current.send(
                        JSON.stringify({
                            message: {
                                type_action: "change_order_queue",
                                temp_id: tempId,
                                move_to: moveTo
                            }
                        })

                );

            }}>
                {m_char}
            </button>;

}
function QueueRecord({ name, tempId, isActive, isMe, isAdmin, ws }){

    if (isActive)

        return <li className="isActive"> {name}#{tempId}  {isMe && " <--- ЭТО ВЫ"} 
            {isAdmin && <Kick ws={ws}  tempId={tempId} /> }
            {isAdmin && <MoveTo ws={ws}  tempId={tempId} moveTo={-1} />}
            {isAdmin && <MoveTo ws={ws}  tempId={tempId} moveTo={1} />} 
           
        </li>

    return  <li >{name}#{tempId}  {isMe && " <--- ЭТО ВЫ"} 
        {isAdmin && <Kick ws={ws}  tempId={tempId} /> }
        {isAdmin && <MoveTo ws={ws}  tempId={tempId} moveTo={-1} />}
        {isAdmin && <MoveTo ws={ws}  tempId={tempId} moveTo={1} />} 
        {isAdmin && <SetActive ws={ws}  tempId={tempId} />}
    
    
    </li>;
}


function ButtonNext({ ws, isActive }){

    if (isActive)
        return <button  onClick={ ()=> {
            ws.current.send(JSON.stringify(

                {
                    message: {
                        type_action: "next"
                    }
                }
            ))


        }}>
            Сдать жребий
        </button>;

    return  <button className='hide'>
            Сдать жребий
    </button>;
}

function Queue({ queue, isAdmin, tempId, ws}){
    let q_list = [];
    if (queue == null)
        return;
    console.log(queue);
    for (let i = 0; i < queue.queue.length; i++){
        let 
            name = queue.queue[i].name, 
            temp_id = queue.queue[i].temp_id,
            current_sub = queue.current_sub;

        q_list.push(<QueueRecord 
            name={name} 
            tempId={temp_id} 
            isActive={current_sub.temp_id == temp_id}
            isMe={temp_id == tempId}
            isAdmin={isAdmin}
            ws={ws}
        />)
            
    }
    <ButtonNext ws={ws} />
    if (q_list.length)
        return <div>
                <ul>
                    { q_list }
                </ul>
                <ButtonNext ws={ws} isActive={queue.current_sub.temp_id == tempId}/>
            </div>;

    return <p>Очередь пуста</p>;
        
 

}

function JoinToQueue({ ws }){
    return <button onClick={()=>{ ws.current.send(JSON.stringify({
        message: {
            type_action: "join_to_queue"
        }
    }))    }}> Войти в очередь </button>
}

function LeaveFromQueue({ ws }){
    return <button className="red"
        onClick={()=>{ ws.current.send(JSON.stringify({
            message: {
                type_action: "leave_from_queue"
            }
    }))    }}> Покинуть очередь</button>
}




export function RoomWindow({room, isAdmin, tempId, queue, ws }){

    // Проверить сейчас ли мы в очереди
    console.log(queue);
    if (queue == null) return;
    let inQueue = false;
    for (let i = 0; i < queue.queue.length; i++ ){
        if (queue.queue[i].temp_id == tempId){
            inQueue = true;
            break;
        }
    }
    

    return <> 
      
        {!isAdmin && "УЗ: TEMP_USER"}
        {isAdmin && "УЗ: ADMIN"}
        <p>Комната: {room}</p>
        
        { !isAdmin && inQueue && <LeaveFromQueue ws={ws} />}
        { !isAdmin && !inQueue && <JoinToQueue ws={ws} />}
        <Queue queue={queue} isAdmin={isAdmin} tempId={tempId} inQueue={inQueue} ws={ws} />
        
    
    
    
    </>
}