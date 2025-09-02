import React, { useState, useRef, useEffect, useCallback } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import {AuthWindow} from './Auth';
import {RoomWindow} from './Room';


export default function App() {
    const [tempId, setTempId] = useState(null);
    const [jwt, setJwt] = useState(null);
    const [room, setRoom] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false); 
    const [name, setName] = useState("");   
    const ws = useRef(null);
    const [queue, setQueue] = useState(null); 

    

    useEffect(() => {
        if (!jwt)
          return;

       

        ws.current = new WebSocket('ws://mser.store:25565/endpoint');

        ws.current.onopen = () => {
      
           console.log("wait");
            const message = {
              jwt: jwt,
              name: name,
            };

            if (ws.current.readyState === WebSocket.OPEN) {
              ws.current.send(JSON.stringify(message));
            }
        };

        ws.current.onmessage = (event) => {
           
            let msg = JSON.parse(event.data);
            let type_action = msg['type_action'];
            switch (type_action){


                case "set_temp_id":
                    setTempId(msg.temp_id);

                    // Отправляем запрос о инициализации
                    ws.current.send(JSON.stringify({
                        message:{
                          type_action: "get_queue"
                        }
                    }));
                    break;

                case "init_queue":
                    setQueue(msg.state_queue);
                    break;

                case "update_queue":
                    console.log(msg.state_queue);
                    setQueue(msg.state_queue);
                    break;

   

            }

        };



      
        // return () => {
        //   if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        //     ws.current.close();
        //   }
        // };
      }, [jwt]);

    

      if (!jwt)
        return <>
              <AuthWindow setId={setTempId} setJwt={setJwt} setRoom={setRoom} setIsAdmin={setIsAdmin} name={name} setName={setName}/>
        
        </>;
      
      console.log(tempId);

      if (tempId)
        return<> <RoomWindow room={room} isAdmin={isAdmin} tempId={tempId} queue={queue} ws={ws}/>
        </>;


      return <>
        <h1>Если вы видите это сообщение, то вы не получили temp_id, пожалуйста, сообщите об этом наставнику.</h1>
      </>



}
















// function User({ username, isI, isNow }){

//     let text = username;
//     if (isI)
//       text += " <== ЭТО ВЫ";
//     if (isNow){
//         return <li style={{color: "green"}}> { text }</li>;
//     }
//     return <li> { text }</li>;
    

// }

// function Queue({ username, queue }){
//   let users = [];
//    if (queue.current_sub == null)
//       return <h4> Очередь пустая </h4>;
  

//    queue.queue.forEach(element => {
//         users.push( <User username={element} isI={username == element} isNow={element == queue.current_sub}/>)
//    });
//   return (
//     <ul>
//        {users}
//     </ul>
//   );
// }


// function JoinToQueue({ ws, username }){
//   return <button onClick={()=> {
//       const message = {
//               type: 'enter_queue',
//               data: {
//                 name: username
//               } 
//           };

//     ws.current.send(JSON.stringify(message));
//   }}>Встать в очередь</button>
// }


// function NextInQueue({ ws }){
//   return <button style={{ backgroundColor: "green"}} onClick={()=> {
//       const message = {
//               type: 'next',
//               data: null
//           };

//     ws.current.send(JSON.stringify(message));
//   }}>Next</button>
// }


// function LeaveFromQueue({ ws, username }){
//   return <button style={{ backgroundColor: "red"}} onClick={()=> {
//       const message = {
//               type: 'exit_queue',
//               data: {
//                 name: username
//               } 
//           };

//     ws.current.send(JSON.stringify(message));
//   }}>Выйти из очереди</button>
// }




// export default function App() {

//   const [queue, setQueue] = useState({
//     queue:[],
//     current_sub: null
//   });
//         const [temp_id, setTempId] = useState(null);

//         const [username, setUsername] = useState("");

//         const [onChange, setOnChange] = useState("");

//         const [canExit, setCanExit] = useState(false);

//   const ws = useRef(null);
//   useEffect(() => {

//       ws.current = new WebSocket('ws://mser.store:25565/endpoint');

//       ws.current.onmessage = (event) => { 

//           const msg = JSON.parse(event.data);
//           switch(msg.type){

//                     case "update_que":
//                       setQueue(msg.queue); // Обновляем очередь
//                       break;


//                     case "update_username":
//                       setUsername(msg.username);
//                       setCanExit(true);
//                       break;

//                     case "update_downgrade":
//                       setUsername("");
//                       setCanExit(false);
//                       break;

//           }
//       };

//       ws.current.onerror = (err) => {   
//         };

//       ws.current.onopen = () => {
//           if (!ws.current.readyState) return;
//           const message = {
//               type: 'init_que',
//               data: null 
//           };
//           ws.current.send(JSON.stringify(message));

//       }
//     return ()=> {
//       //Дописать логику удаления после разрыва соединения(хотя нет смысла)
//     };
//   }, []);



//   return(
//     <div>
//       <div>
//           {!canExit && <JoinToQueue username={onChange} ws={ws}/>  }
//           {canExit  && <LeaveFromQueue username={onChange} ws={ws}/>} 
//           <input type="text" value={onChange} onChange={ (e)=> {  setOnChange(e.target.value)} } placeholder='Введите тут ваш ник'></input>
//       </div>
//       <h3 style={{  }}> Очередь Blue </h3>
//         <Queue queue={queue} username={username} />
//         {queue.current_sub &&  queue.current_sub == username && <NextInQueue ws={ws} /> }
//     </div>) ;
// }
