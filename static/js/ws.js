let ws = new WebSocket("ws://localhost:8000/endpoint");

document.getElementById('create-record').addEventListener('click', () => {
        ws.send(
                JSON.stringify(
                        {
                            form: SendForm(),
                        }
                    )
            );
});



function authFetch(url, options = {}) {

        const headers = {
            ...options.headers,
            Authorization: jwt ? `Bearer ${jwt}` : '',
            'Content-Type': 'application/json',
        };

        return fetch(url, {
            ...options,
            headers,
        });
}

function SendForm(){
    const date = document.getElementById('selected-date');

    const year = date.getAttribute('data-year');
    const month =  date.getAttribute('data-month');
    const day =  date.getAttribute('data-day');


    const time = document.getElementById('time').value;

    const coffe = document.getElementById('coffe').checked;
    const tea = document.getElementById('tea').checked;

    const comment = document.getElementsByTagName('textarea')[0].value;
    authFetch(
        "/create_record",
        {
            method: 'POST',
            body: JSON.stringify({
                    year: Number(year),
                    month: Number(month),
                    day: Number(day),
                    time: Number(time),
                    coffe: Boolean(coffe),
                    tea: Boolean(tea), 
                    comment: comment
                })
        }

    ).then(response => {
        if (response.status != 200){
            alert("Данная дата недоступна");
            throw "error status";
        }
        else
            return response.json();
    }).then(
        data => {
            alert("Вы успешно записаны на эту дату!");
            // TODO 
        }


    );
  

    // console.log(year);
    // console.log(month);
    // console.log(day);

    // console.log(time);

    // console.log(coffe);

    // console.log(tea);

    // console.log(comment);




}

ws.onopen = function(e) {
 
    ws.send(
        JSON.stringify(
                {
                    tg_auth_data: "some_data"
                }
            )
    );
};

ws.onmessage = e => {
        const msg = JSON.parse(e.data);
        console.log(msg);
        switch(msg.type)
        {

            case "jwt": {


                // устанавливаем наш токен
                jwt = msg.token; // Лучше каждый раз пересоздавать токен
                console.log( `Получил токен ${jwt}`);
                break;
            }

       

            case "update": {        
               // сервер просто вернет сам день весь, если всё ок
                
                console.log("Обновляю календарь");
                
                // Вносим изменения в нашу версию календаря

                for (let i = 0; i < data.count_week; i++)
                    for (let j = 0; j < data.weeks[i].length; j++){
                            const day = data.weeks[i][j];
                            if (day.state == 0 && day.num_day == Number(msg.day)){
                                let flag = 0;
                                day.times[Number(msg.time)] = 0;

                                for (let k = 0; k < day.times.length; k++){
                                    if (day.times[k])
                                        flag++;
                                }


                                const td_day = document.getElementById(`day-${i}${j}`);
                                if (flag == 0){
                                    
                                    day.state = 1;

                                    const service = document.getElementById('right-side');
                                    
                                   

                                    td_day.classList.remove('choice-free');
                                    td_day.classList.add('choice-busy');
                                    td_day.onclick = null;
                                     if (current_choice_id != td_day.id){
                                        return
                                    }
                                    
                                    current_choice_id = null;
                                


                                    td_day.classList.remove('choice-user');

                                    service.classList.remove('form-appearance')
                                    service.classList.add('form-off');
                                    setTimeout(()=> { 
                                        service.classList.remove('form-off'); 
                                        service.style.display='none';
                                        console.log("Типа анимация")
                                    
                                    }, 1000)
            

                                }
                                else{

                                    if (td_day.id != current_choice_id)
                                        return;
                                    const select_time = document.getElementById('time');
                                    fillCalendarTime(day, select_time);
                                }

                            }

                        }
                            
                        break;
                
            }

}};

 

ws.onclose = () => {
        setTimeout(location.reload, 4000)
        
        //  Самый простой вариант - перезагрузка страницы
    };

 ws.onerror = err => {
       setTimeout(location.reload, 4000)
    //  Самый простой вариант - перезагрузка страницы
        
};