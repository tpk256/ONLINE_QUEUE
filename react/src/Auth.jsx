import React, { useState, useRef, useEffect, useCallback, use } from 'react'

import './slider.css';
import './App.css';

function AuthAdminWindow(){

    return <div> 
               
        <label for="login">Логин: </label>
        <input type="text" name="login" id="login" required />
        <br></br> 
        <label for="password">Пароль </label>
        <input type="password" name="password" id="password" required /> 

    </div>;
}




function TumblerAuthState({ changeStateAuth, currentState }){
    return <>
            <h2>тип входа: { currentState? "Админ": "Пользователь"} </h2>
            <label className="switch">
                <input type="checkbox" onChange={ changeStateAuth } />
                <span className="slider">
                </span>
            </label>
            </>
    
    
};

function ChoiceRoom(){
    return <p>
                <label for="room">Выберите комнату:</label>
                <select id="room" name="room">
                    <option value="yellow">Желтая</option>
                    <option value="red">Красная</option>
                    <option value="blue">Синяя</option>
                    <option value="green">Зелёная</option>
                    <option value="brown">Коричневая</option>
                    <option value="orange">Оранжевая</option>
                </select>
            </p>;

}


function Login({ setId, setJwt, setRoom, setError, setIsAdmin,  isAdminAuth, name}){



    return <button onClick={()=>{
        let selectElement = document.getElementById('room');  
        let selectedValue = selectElement.options[selectElement.selectedIndex].value;

        let payload = {
            room: selectedValue,
        };
        if (isAdminAuth){
                payload["login"] = document.getElementById('login').value;
                payload["password"] = document.getElementById('password').value;
        }

        if (isAdminAuth && (!payload.login || !payload.password)){
            setError("Вы не ввели логин или пароль!");
            return;
        }

        if (!isAdminAuth && !name){
            setError("Вы не указали имя пользователя!");
            return; 
        }

        if (isAdminAuth){
                fetch(
                    "http://mser.store:25565/auth/admin/", {
                            method: 'POST',
                            
                            headers: {
                                'Content-Type': 'application/json;charset=utf-8'
                            },
                            body: JSON.stringify(payload)     

                }
                ).then(resp => {

                        return resp.json();
                    }).then(data => {
                        if (data.state == 403){
                            setError(data.message);
                            return;
                        }
                        console.log(data);
                        if (data.state == 200){
                            setJwt(data.jwt);
                            setIsAdmin(true);
                            setRoom(payload.room);
                            setError("");
                            
                            return;
                        }
                       console.log(data);
                        
                    })

        }

        else{
            fetch(
                "http://mser.store:25565/auth/user/",
                {
                        method: 'POST',
                       
                        headers: {
                            'Content-Type': 'application/json;charset=utf-8'
                        },
                        body: JSON.stringify(payload) 
                }
            
                ).then(resp => {

                    return resp.json();
                }).then(data => {
                        if (data.state == 403){
                            setError(data.message);
                            return;
                        }
                        console.log(data);
                        if (data.state == 200){
                            setJwt(data.jwt);
                            setIsAdmin(false);
                            setRoom(payload.room);
                            setError("");
                            
                            return;
                        }

                })
        }

                console.log(payload);
    }}>Войти в комнату</button>

}


function FieldName({ setName }){

    return <>
        <input placeholder='Введите ваше имя' onChange={ (e) => {setName(e.target.value)} }></input>
    </>

}



function Br(){
    return <br></br>;
}

export function AuthWindow({setId, setJwt, setRoom, setIsAdmin, name, setName}){
    const [isAdminAuth, setIsAdminAuth] = useState(false);
    const [error, setError] = useState("");


    return <>
        
            <TumblerAuthState changeStateAuth={ ()=> {
                if (isAdminAuth)
                    setError("");
                setIsAdminAuth(!isAdminAuth)
                
                }} currentState={isAdminAuth} />
            <div>
                {isAdminAuth && <AuthAdminWindow /> }
                
                {
                    error? <p className="red">{ error }</p>:""
                }
            </div>
        
        
        
        <ChoiceRoom />
        {!isAdminAuth && <FieldName setName={setName} /> }  
        {!isAdminAuth && <Br /> }  
        {!isAdminAuth && <Br /> }  
        
          
        <Login setId={setId} setJwt={setJwt} setRoom={setRoom} setError={setError} setIsAdmin={setIsAdmin} isAdminAuth={isAdminAuth} name={name} />
    
    </>

}